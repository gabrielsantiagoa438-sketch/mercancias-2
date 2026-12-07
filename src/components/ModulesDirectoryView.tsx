import { BookOpen, CheckCircle2, Clock, Gamepad2, Lock, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CourseProgressState } from '../hooks/useCourseProgress';
import type { AppRoute, CourseDataRoot } from '../types/course';

interface ModulesDirectoryViewProps {
  course: CourseDataRoot;
  progress: CourseProgressState;
  isModuleApproved: (moduleId: number) => boolean;
  isModuleUnlocked: (moduleId: number) => boolean;
  onNavigate: (route: AppRoute) => void;
}

export function ModulesDirectoryView({
  course,
  progress,
  isModuleApproved,
  isModuleUnlocked,
  onNavigate,
}: ModulesDirectoryViewProps) {
  const [query, setQuery] = useState('');

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return course.modules;
    return course.modules
      .map((mod) => {
        const modMatch =
          mod.title.toLowerCase().includes(q) ||
          mod.short.toLowerCase().includes(q) ||
          mod.menuLabel.toLowerCase().includes(q);
        const matchedLessons = mod.lessons.filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            l.navLabel.toLowerCase().includes(q) ||
            l.lead.toLowerCase().includes(q)
        );
        if (modMatch) return mod;
        if (matchedLessons.length > 0) return { ...mod, lessons: matchedLessons };
        return null;
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);
  }, [course.modules, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
            Estructura curricular · {course.hours}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Plan de estudios completo
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            10 módulos formativos, 47 lecciones detalladas y 10 evaluaciones gamificadas.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar lección, clase ONU o norma..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2D5C] focus:outline-none dark:border-slate-700 dark:bg-[#0F1624] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-orange-500"
          />
        </div>
      </div>

      {filteredModules.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0F1624]">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Sin coincidencias para "{query}"
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Intenta buscar por número de clase (ej. Explosivos, Gases, SGA, Emergencias).
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {filteredModules.map((mod, mIdx) => {
            const unlocked = isModuleUnlocked(mod.id);
            const approved = isModuleApproved(mod.id);
            const score = progress.moduleScores[mod.id];
            const themes = [
              {
                topBar: 'bg-[#1D4ED8]',
                border: 'border-blue-200/90',
                header: 'border-blue-200/80 bg-[#EEF5FF]',
                kicker: 'text-[#1D4ED8]',
                btn: 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]',
              },
              {
                topBar: 'bg-[#047857]',
                border: 'border-emerald-200/90',
                header: 'border-emerald-200/80 bg-[#ECFDF5]',
                kicker: 'text-[#047857]',
                btn: 'bg-[#047857] text-white hover:bg-[#065F46]',
              },
              {
                topBar: 'bg-[#EA580C]',
                border: 'border-orange-200/90',
                header: 'border-orange-200/80 bg-[#FFF5EB]',
                kicker: 'text-[#C2410C]',
                btn: 'bg-[#EA580C] text-white hover:bg-[#C2410C]',
              },
              {
                topBar: 'bg-[#D97706]',
                border: 'border-amber-200/90',
                header: 'border-amber-200/80 bg-[#FFFBEB]',
                kicker: 'text-[#B45309]',
                btn: 'bg-[#D97706] text-white hover:bg-[#B45309]',
              },
            ] as const;
            const theme = themes[mIdx % themes.length];

            return (
              <section
                key={mod.id}
                data-narrate
                data-narrate-text={`Módulo ${mod.id}: ${mod.title}. ${mod.short}. Contiene ${mod.lessons.length} lecciones.`}
                className={`overflow-hidden rounded-2xl border bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none ${theme.border}`}
              >
                <div className={`h-1.5 w-full dark:hidden ${theme.topBar}`} />
                <div className={`flex flex-col justify-between gap-4 border-b p-5 dark:border-slate-800 dark:bg-[#151E30]/70 sm:flex-row sm:items-center sm:p-6 ${theme.header}`}>
                  <div className="flex items-start gap-4">
                    {mod.imagePath && (
                      <img
                        src={mod.imagePath}
                        alt={mod.title}
                        referrerPolicy="no-referrer"
                        className="hidden h-16 w-24 shrink-0 rounded-lg object-cover ring-1 ring-white/80 shadow-sm dark:ring-white/10 dark:shadow-none sm:block"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <span className={`font-bold dark:text-orange-400 ${theme.kicker}`}>
                          Módulo {String(mod.id).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{mod.lessons.length} lecciones</span>
                        {score !== undefined && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`font-semibold tabular-nums ${
                                approved
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {approved ? 'Aprobado' : 'Pendiente'} ({score}%)
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-1 font-display text-lg font-bold text-[#0B1F3F] dark:text-slate-50">
                        {mod.title}
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-400">{mod.short}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onNavigate({ view: 'module-eval', moduleId: mod.id })}
                    className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                      unlocked
                        ? `${theme.btn} dark:bg-orange-600 dark:hover:bg-orange-500`
                        : 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Gamepad2 className="h-4 w-4" />
                        <span>Evaluación del módulo</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        <span>Bloqueado</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {mod.lessons.map((lesson) => {
                    const done = progress.completedLessons.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onNavigate({ view: 'lesson', lessonId: lesson.id })}
                        className={`flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors sm:px-6 ${
                          unlocked
                            ? 'hover:bg-slate-50 dark:hover:bg-[#151E30]/60'
                            : 'cursor-not-allowed opacity-60'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <BookOpen className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {lesson.navLabel} — {lesson.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                              Lección {lesson.id}/47 · {lesson.cards.length} tarjetas
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{lesson.duration}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
