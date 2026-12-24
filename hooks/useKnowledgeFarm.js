import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { useDeviceAccountData } from '../contexts/DeviceAccountDataContext';
import { api } from '../utils/api';
import {
  applyFarmGrowth,
  buildOnPlot,
  claimFarmChest,
  completeFarmLesson,
  createEmptyFarmState,
  harvestPlot,
  loseFarmHeart,
  mergeFarmStates,
  plantOnPlot,
} from '../utils/knowledgeFarm.mjs';
import { claimQuest, recordQuestEvent } from '../utils/knowledgeQuests.mjs';

export default function useKnowledgeFarm() {
  const {
    knowledgeFarmState,
    saveKnowledgeFarmState,
    ownerUserId,
  } = useDeviceAccountData();
  const [now, setNow] = useState(() => new Date());
  const [syncState, setSyncState] = useState('local');

  const farm = useMemo(
    () => applyFarmGrowth(knowledgeFarmState || createEmptyFarmState(now), now),
    [knowledgeFarmState, now],
  );

  const persist = useCallback(async (next) => {
    await saveKnowledgeFarmState(next);
    if (!process.env.EXPO_PUBLIC_BACKEND_URL) {
      setSyncState('offline');
      return next;
    }
    try {
      const remote = await api.farm.save(next, { expectedAuthUserId: ownerUserId });
      if (remote?.farm) {
        const merged = mergeFarmStates(next, remote.farm);
        await saveKnowledgeFarmState(merged);
        setSyncState('synced');
        return merged;
      }
      setSyncState('offline');
    } catch {
      setSyncState('offline');
    }
    return next;
  }, [ownerUserId, saveKnowledgeFarmState]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 5_000);
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') setNow(new Date());
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      if (!process.env.EXPO_PUBLIC_BACKEND_URL || !ownerUserId) {
        setSyncState(process.env.EXPO_PUBLIC_BACKEND_URL ? 'local' : 'offline');
        return;
      }
      try {
        const remote = await api.farm.get({ expectedAuthUserId: ownerUserId });
        if (cancelled || !remote?.farm) return;
        const merged = mergeFarmStates(knowledgeFarmState || createEmptyFarmState(), remote.farm);
        await saveKnowledgeFarmState(merged);
        if (!cancelled) setSyncState('synced');
      } catch {
        if (!cancelled) setSyncState('offline');
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, [ownerUserId]);

  const runAction = useCallback(async (result) => {
    if (result.ok) await persist(result.state);
    return result;
  }, [persist]);

  return {
    farm,
    syncState,
    plant: (plotId) => runAction(plantOnPlot(farm, plotId)),
    build: (plotId) => runAction(buildOnPlot(farm, plotId)),
    harvest: (plotId) => runAction(harvestPlot(farm, plotId)),
    completeLesson: (lessonId) => runAction(completeFarmLesson(farm, lessonId)),
    loseHeart: () => persist(loseFarmHeart(farm)),
    claimChest: (chestId) => runAction(claimFarmChest(farm, chestId)),
    checkIn: () => persist(recordQuestEvent(farm, 'checkin')),
    claimQuest: (questId) => runAction(claimQuest(farm, questId)),
    refreshGrowth: () => setNow(new Date()),
  };
}
