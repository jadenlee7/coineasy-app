import { Router } from 'express';
import { prisma } from '../lib/db.js';
import {
  buildInkRelayerIntent,
  isInkGaslessEnabled,
  publicInkStatus,
  resolveInkRelayerConfig,
} from '../lib/ink-gasless.js';
import { requireAuth } from '../middleware/auth.js';

export const inkRouter = Router();

inkRouter.get('/status', (_req, res) => {
  return res.json(publicInkStatus(resolveInkRelayerConfig()));
});

inkRouter.post('/check-in', requireAuth, async (req, res) => {
  if (!isInkGaslessEnabled()) return res.status(404).json({ error: 'not_found' });
  const user = await prisma.user.findUnique({ where: { privyDid: req.user.privyDid } });
  if (!user) return res.status(404).json({ error: 'not_found' });

  const result = buildInkRelayerIntent({
    kind: 'check-in',
    userId: user.id,
    userAddress: user.verifiedAddress || user.walletAddress,
    dateKey: typeof req.body?.dateKey === 'string' ? req.body.dateKey : new Date().toISOString().slice(0, 10),
  });

  await prisma.inkGaslessIntent.create({
    data: {
      userId: user.id,
      kind: 'CHECK_IN',
      status: result.reason,
      payload: result.intent,
    },
  });

  return res.json(result);
});

inkRouter.post('/badges', requireAuth, async (req, res) => {
  if (!isInkGaslessEnabled()) return res.status(404).json({ error: 'not_found' });
  const user = await prisma.user.findUnique({ where: { privyDid: req.user.privyDid } });
  if (!user) return res.status(404).json({ error: 'not_found' });
  const badgeId = typeof req.body?.badgeId === 'string' ? req.body.badgeId.trim() : '';
  if (!badgeId) return res.status(400).json({ error: 'badge_id_required' });

  const result = buildInkRelayerIntent({
    kind: 'soulbound-badge',
    userId: user.id,
    userAddress: user.verifiedAddress || user.walletAddress,
    badgeId,
  });

  await prisma.inkGaslessIntent.create({
    data: {
      userId: user.id,
      kind: 'SOULBOUND_BADGE',
      status: result.reason,
      payload: result.intent,
    },
  });

  return res.json(result);
});
