import { Router } from 'express';
import { prisma } from '../lib/db.js';
import {
  createEmptyFarmState,
  KNOWLEDGE_REWARD_POLICY,
  mergeFarmStates,
  normalizeFarmState,
} from '../lib/knowledge-farm.js';
import { requireAuth } from '../middleware/auth.js';

export const farmRouter = Router();

async function currentUser(req) {
  return prisma.user.findUnique({ where: { privyDid: req.user.privyDid } });
}

farmRouter.get('/', requireAuth, async (req, res) => {
  const user = await currentUser(req);
  if (!user) return res.status(404).json({ error: 'not_found' });
  const row = await prisma.knowledgeFarmState.findUnique({ where: { userId: user.id } });
  return res.json({
    farm: row ? normalizeFarmState(row.state) : createEmptyFarmState(),
    rewards: KNOWLEDGE_REWARD_POLICY,
    syncedAt: row?.updatedAt?.toISOString() || null,
  });
});

farmRouter.put('/', requireAuth, async (req, res) => {
  const user = await currentUser(req);
  if (!user) return res.status(404).json({ error: 'not_found' });
  const incoming = normalizeFarmState(req.body?.farm || req.body);
  const existing = await prisma.knowledgeFarmState.findUnique({ where: { userId: user.id } });
  const merged = existing
    ? mergeFarmStates(incoming, existing.state)
    : incoming;
  const saved = await prisma.knowledgeFarmState.upsert({
    where: { userId: user.id },
    create: { userId: user.id, state: merged },
    update: { state: merged },
  });
  return res.json({
    farm: normalizeFarmState(saved.state),
    rewards: KNOWLEDGE_REWARD_POLICY,
    syncedAt: saved.updatedAt.toISOString(),
  });
});
