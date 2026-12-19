import { DAILY_RUN_CURRICULUM } from '../data/dailyRunCurriculum.mjs';

export const UNIVERSITY_PATH_VERSION = 1;

const CHEST_AFTER = Object.freeze({
  3: 'chest-day-3',
  7: 'chest-day-7',
});

export function buildUniversityPath(completedLessonIds = [], claimedChestIds = []) {
  const completed = new Set(completedLessonIds);
  const claimed = new Set(claimedChestIds);
  const nodes = [];
  let foundActive = false;

  DAILY_RUN_CURRICULUM.forEach((lesson, index) => {
    const done = completed.has(lesson.id);
    let status = 'locked';
    if (done) status = 'completed';
    else if (!foundActive) {
      status = 'active';
      foundActive = true;
    }
    nodes.push(Object.freeze({
      id: lesson.id,
      type: 'lesson',
      day: lesson.day,
      title: lesson.title,
      emoji: lesson.emoji,
      xp: lesson.xp,
      seeds: 2,
      status,
      lesson,
    }));

    const chestId = CHEST_AFTER[lesson.day];
    if (chestId) {
      const unlocked = completed.size >= lesson.day;
      nodes.push(Object.freeze({
        id: chestId,
        type: 'chest',
        day: lesson.day,
        title: lesson.day === 7 ? '졸업 보물상자' : '중간 보물상자',
        emoji: '🎁',
        xp: 0,
        seeds: 3,
        status: claimed.has(chestId) ? 'completed' : unlocked ? 'active' : 'locked',
      }));
    }

    if (index === DAILY_RUN_CURRICULUM.length - 1 && !foundActive && completed.size === DAILY_RUN_CURRICULUM.length) {
      foundActive = true;
    }
  });

  return Object.freeze(nodes);
}

export function nextUniversityLesson(completedLessonIds = []) {
  return DAILY_RUN_CURRICULUM.find((lesson) => !completedLessonIds.includes(lesson.id)) || null;
}
