import { useCallback, useEffect, useState } from 'react';

const STORAGE_PREFIX = 'curso-mercancias-peligrosas';
export const CLASS_PASS_PERCENT = 60;
export const FINAL_PASS_SCORE = 22;
export const TOTAL_MODULES = 10;
export const TOTAL_LESSONS = 47;

export interface CourseProgressState {
  moduleScores: Record<number, number>;
  completedLessons: number[];
  finalScore: number | null;
  lastLessonId: number;
  freeExploreMode: boolean;
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage quota errors
  }
}

function loadInitialProgress(): CourseProgressState {
  const moduleScores: Record<number, number> = {};
  for (let m = 1; m <= TOTAL_MODULES; m++) {
    const raw = safeGet(`${STORAGE_PREFIX}-${m}-score`);
    if (raw !== null && raw !== '') {
      const n = Number(raw);
      if (Number.isFinite(n)) moduleScores[m] = Math.min(100, Math.max(0, n));
    }
  }

  let completedLessons: number[] = [];
  const rawCompleted = safeGet(`${STORAGE_PREFIX}-completed-lessons`);
  if (rawCompleted) {
    try {
      const parsed = JSON.parse(rawCompleted);
      if (Array.isArray(parsed)) {
        completedLessons = parsed.filter((id): id is number => typeof id === 'number');
      }
    } catch {
      completedLessons = [];
    }
  }

  const rawFinal = safeGet(`${STORAGE_PREFIX}-final-score`);
  const finalScore =
    rawFinal !== null && rawFinal !== '' && Number.isFinite(Number(rawFinal))
      ? Number(rawFinal)
      : null;

  const rawLast = safeGet(`${STORAGE_PREFIX}-last-lesson`);
  const lastLessonId =
    rawLast && Number.isFinite(Number(rawLast)) && Number(rawLast) >= 1 && Number(rawLast) <= TOTAL_LESSONS
      ? Number(rawLast)
      : 1;

  const freeExploreMode = safeGet(`${STORAGE_PREFIX}-free-explore`) === '1';

  return {
    moduleScores,
    completedLessons,
    finalScore,
    lastLessonId,
    freeExploreMode,
  };
}

export function useCourseProgress() {
  const [progress, setProgress] = useState<CourseProgressState>(loadInitialProgress);

  useEffect(() => {
    for (let m = 1; m <= TOTAL_MODULES; m++) {
      if (progress.moduleScores[m] !== undefined) {
        safeSet(`${STORAGE_PREFIX}-${m}-score`, String(progress.moduleScores[m]));
      }
    }
    safeSet(`${STORAGE_PREFIX}-completed-lessons`, JSON.stringify(progress.completedLessons));
    if (progress.finalScore !== null) {
      safeSet(`${STORAGE_PREFIX}-final-score`, String(progress.finalScore));
    }
    safeSet(`${STORAGE_PREFIX}-last-lesson`, String(progress.lastLessonId));
    safeSet(`${STORAGE_PREFIX}-free-explore`, progress.freeExploreMode ? '1' : '0');
  }, [progress]);

  const recordModuleScore = useCallback((moduleId: number, percent: number) => {
    const clamped = Math.round(Math.min(100, Math.max(0, percent)));
    setProgress((prev) => ({
      ...prev,
      moduleScores: {
        ...prev.moduleScores,
        [moduleId]: Math.max(prev.moduleScores[moduleId] ?? 0, clamped),
      },
    }));
  }, []);

  const recordFinalScore = useCallback((points: number) => {
    setProgress((prev) => ({
      ...prev,
      finalScore: Math.max(prev.finalScore ?? 0, points),
    }));
  }, []);

  const toggleLessonComplete = useCallback((lessonId: number, forceComplete?: boolean) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const shouldAdd = forceComplete !== undefined ? forceComplete : !exists;
      if (shouldAdd && exists) return prev;
      if (!shouldAdd && !exists) return prev;
      return {
        ...prev,
        completedLessons: shouldAdd
          ? [...prev.completedLessons, lessonId]
          : prev.completedLessons.filter((id) => id !== lessonId),
      };
    });
  }, []);

  const setLastLesson = useCallback((lessonId: number) => {
    setProgress((prev) =>
      prev.lastLessonId === lessonId ? prev : { ...prev, lastLessonId: lessonId }
    );
  }, []);

  const toggleFreeExplore = useCallback(() => {
    setProgress((prev) => ({ ...prev, freeExploreMode: !prev.freeExploreMode }));
  }, []);

  const resetAllProgress = useCallback(() => {
    try {
      for (let m = 1; m <= TOTAL_MODULES; m++) {
        window.localStorage.removeItem(`${STORAGE_PREFIX}-${m}-score`);
        window.localStorage.removeItem(`${STORAGE_PREFIX}-${m}-session`);
      }
      window.localStorage.removeItem(`${STORAGE_PREFIX}-completed-lessons`);
      window.localStorage.removeItem(`${STORAGE_PREFIX}-final-score`);
      window.localStorage.removeItem(`${STORAGE_PREFIX}-final-session`);
      window.localStorage.removeItem(`${STORAGE_PREFIX}-last-lesson`);
    } catch {
      // ignore
    }
    setProgress({
      moduleScores: {},
      completedLessons: [],
      finalScore: null,
      lastLessonId: 1,
      freeExploreMode: progress.freeExploreMode,
    });
  }, [progress.freeExploreMode]);

  const isModuleApproved = useCallback(
    (moduleId: number) => (progress.moduleScores[moduleId] ?? 0) >= CLASS_PASS_PERCENT,
    [progress.moduleScores]
  );

  const isModuleUnlocked = useCallback(
    (moduleId: number) => {
      if (progress.freeExploreMode || moduleId <= 1) return true;
      return (progress.moduleScores[moduleId - 1] ?? 0) >= CLASS_PASS_PERCENT;
    },
    [progress.freeExploreMode, progress.moduleScores]
  );

  const approvedModulesCount = Array.from({ length: TOTAL_MODULES }, (_, i) => i + 1).filter(
    (m) => (progress.moduleScores[m] ?? 0) >= CLASS_PASS_PERCENT
  ).length;

  const isFinalUnlocked = progress.freeExploreMode || approvedModulesCount === TOTAL_MODULES;
  const isFinalApproved = (progress.finalScore ?? 0) >= FINAL_PASS_SCORE;

  return {
    progress,
    recordModuleScore,
    recordFinalScore,
    toggleLessonComplete,
    setLastLesson,
    toggleFreeExplore,
    resetAllProgress,
    isModuleApproved,
    isModuleUnlocked,
    approvedModulesCount,
    isFinalUnlocked,
    isFinalApproved,
  };
}
