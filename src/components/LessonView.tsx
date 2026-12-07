import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gamepad2,
  HelpCircle,
  List,
  Lock,
  Maximize2,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CourseProgressState } from '../hooks/useCourseProgress';
import { TOTAL_LESSONS } from '../hooks/useCourseProgress';
import type {
  AppRoute,
  CourseDataRoot,
  CourseLesson,
  CourseModule,
  ModuleActivityData,
} from '../types/course';
import { LessonPracticeSection } from './LessonPracticeSection';

interface LessonViewProps {
  course: CourseDataRoot;
  lessonId: number;
  activitiesByModule: Record<string, ModuleActivityData>;
  progress: CourseProgressState;
  isModuleUnlocked: (moduleId: number) => boolean;
  onToggleLessonComplete: (lessonId: number, forceComplete?: boolean) => void;
  onSetLastLesson: (lessonId: number) => void;
  onSpeakText: (text: string, label: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function LessonView({
  course,
  lessonId,
  activitiesByModule,
  progress,
  isModuleUnlocked,
  onToggleLessonComplete,
  onSetLastLesson,
  onSpeakText,
  onNavigate,
}: LessonViewProps) {
  const [viewMode, setViewMode] = useState<'scroll' | 'cards'>('scroll');
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption: string } | null>(null);
  const [showStudyHelp, setShowStudyHelp] = useState(false);

  const { moduleData, lesson } = useMemo((): {
    moduleData: CourseModule;
    lesson: CourseLesson;
  } => {
    for (const m of course.modules) {
      const found = m.lessons.find((l) => l.id === lessonId);
      if (found) return { moduleData: m, lesson: found };
    }
    return {
      moduleData: course.modules[0],
      lesson: course.modules[0].lessons[0],
    };
  }, [course.modules, lessonId]);

  const unlocked = isModuleUnlocked(moduleData.id);
  const isCompleted = progress.completedLessons.includes(lesson.id);
  const activity = activitiesByModule[String(moduleData.id)];

  useEffect(() => {
    onSetLastLesson(lesson.id);
    setActiveCardIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lesson.id, onSetLastLesson]);

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0F1624]">
          <Lock className="mx-auto h-10 w-10 text-slate-400" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
            Módulo {moduleData.id} bloqueado
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Debes aprobar la evaluación del Módulo {moduleData.id - 1} con al menos 60% para
            desbloquear estas lecciones, o activar el modo de exploración libre desde el inicio.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'module-eval', moduleId: moduleData.id - 1 })}
              className="rounded-xl bg-[#0F2D5C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
            >
              Ir a evaluación del Módulo {moduleData.id - 1}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Volver al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const prevLessonId = lesson.id > 1 ? lesson.id - 1 : null;
  const nextLessonId = lesson.id < TOTAL_LESSONS ? lesson.id + 1 : null;
  const isLastLessonOfModule =
    moduleData.lessons[moduleData.lessons.length - 1]?.id === lesson.id;

  const cardsToShow =
    viewMode === 'cards' ? [lesson.cards[activeCardIndex]].filter(Boolean) : lesson.cards;

  const handleListenWholeLesson = () => {
    const fullText = `${lesson.title}. ${lesson.cards
      .map((c) => `${c.title}. ${c.plainText}`)
      .join(' ')}`;
    onSpeakText(fullText, `Lección ${lesson.id}: ${lesson.title}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Sticky Sidebar: Module Curriculum */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="sticky top-20 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-blue-200/90 bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#1D4ED8] via-[#0F2D5C] to-[#EA580C] dark:hidden" />
              <div className="p-4">
              <div className="flex items-center justify-between gap-2 border-b border-blue-100 pb-3 dark:border-slate-800">
                <div>
                  <p className="text-xs font-bold text-[#1D4ED8] dark:text-orange-400">
                    Módulo {String(moduleData.id).padStart(2, '0')}
                  </p>
                  <h2 className="mt-0.5 font-display text-sm font-bold text-[#0B1F3F] dark:text-slate-50">
                    {moduleData.menuLabel}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'modules' })}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#0F2D5C] hover:bg-blue-100 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Todos
                </button>
              </div>

              <nav aria-label="Lecciones del módulo" className="mt-3 flex flex-col gap-1">
                {moduleData.lessons.map((item) => {
                  const isCurrent = item.id === lesson.id;
                  const done = progress.completedLessons.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate({ view: 'lesson', lessonId: item.id })}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                        isCurrent
                          ? 'bg-gradient-to-r from-[#0F2D5C] to-[#1D4ED8] text-white shadow-sm dark:bg-none dark:bg-orange-600 dark:shadow-none'
                          : 'text-slate-700 hover:bg-blue-50/80 dark:text-slate-300 dark:hover:bg-[#151E30]'
                      }`}
                    >
                      <span className="truncate">{item.navLabel}</span>
                      {done && (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isCurrent
                              ? 'text-emerald-300 dark:text-white'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-4 border-t border-blue-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'module-eval', moduleId: moduleData.id })}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#D97706] px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-[#C2410C] hover:to-[#B45309] dark:bg-none dark:bg-orange-600 dark:shadow-none dark:hover:bg-orange-500"
                >
                  <Gamepad2 className="h-4 w-4" />
                  <span>Evaluación del Módulo {moduleData.id}</span>
                </button>
              </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Lesson Stage */}
        <main className="lg:col-span-8 xl:col-span-9">
          {/* Lesson Hero Card */}
          <header
            data-narrate
            data-narrate-text={`Módulo ${moduleData.id}: ${moduleData.title}. Lección ${lesson.id} de ${TOTAL_LESSONS}: ${lesson.title}. Duración estimada ${lesson.duration}. Contiene ${lesson.cards.length} tarjetas de estudio.`}
            className="overflow-hidden rounded-2xl border border-blue-200/90 bg-gradient-to-br from-white via-[#F7FBFF] to-[#EAF3FF] shadow-sm dark:border-slate-800/90 dark:bg-none dark:bg-[#0F1624] dark:shadow-none"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#1D4ED8] via-[#059669] to-[#EA580C] dark:hidden" />
            <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-bold text-[#1D4ED8] dark:text-orange-400">
                {moduleData.title}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Lección {lesson.id} de {TOTAL_LESSONS}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3.5 w-3.5" />
                {lesson.duration}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{lesson.cards.length} tarjetas</span>
            </div>

            <h1 className="mt-3 text-balance font-display text-2xl font-extrabold tracking-tight text-[#0B1F3F] dark:text-slate-50 sm:text-3xl">
              {lesson.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              {/* View Mode Switcher */}
              <div className="inline-flex rounded-lg bg-[#E3E9F2] p-1 dark:bg-[#151E30]">
                <button
                  type="button"
                  onClick={() => setViewMode('scroll')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === 'scroll'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-[#0F1624] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  <span>Vista completa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === 'cards'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-[#0F1624] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Tarjeta por tarjeta</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowStudyHelp((v) => !v)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                  <span>{showStudyHelp ? 'Ocultar guía' : '¿Cómo estudiar?'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleListenWholeLesson}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Volume2 className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                  <span>Escuchar lección</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLessonComplete(lesson.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isCompleted
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{isCompleted ? 'Lección vista' : 'Marcar como vista'}</span>
                </button>
              </div>
            </div>

            {showStudyHelp && (
              <div className="mt-4 grid grid-cols-1 gap-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300 md:grid-cols-3">
                <div className="rounded-xl border border-blue-200 bg-[#EEF5FF] p-4 dark:border-slate-800 dark:bg-[#0B1220]">
                  <p className="font-bold text-[#1D4ED8] dark:text-slate-50">1. Lee o escucha</p>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                    Toca el botón de sonido o haz clic sobre cualquier tarjeta para escucharla en
                    voz alta mientras avanzas.
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-[#ECFDF5] p-4 dark:border-slate-800 dark:bg-[#0B1220]">
                  <p className="font-bold text-[#047857] dark:text-slate-50">2. Amplía las láminas</p>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                    Si ves una imagen pequeña, tócala para verla más grande y leer mejor sus datos y
                    señales.
                  </p>
                </div>
                <div className="rounded-xl border border-orange-200 bg-[#FFF5EB] p-4 dark:border-slate-800 dark:bg-[#0B1220]">
                  <p className="font-bold text-[#C2410C] dark:text-slate-50">
                    3. Repasa abajo y avanza
                  </p>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                    Al final hay una práctica sin nota. Cuando termines, toca «Siguiente» para
                    guardar tu lección y continuar.
                  </p>
                </div>
              </div>
            )}
            </div>
          </header>

          {/* Card-by-Card Stepper Bar */}
          {viewMode === 'cards' && lesson.cards.length > 0 && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0F1624]">
              <button
                type="button"
                disabled={activeCardIndex === 0}
                onClick={() => setActiveCardIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Anterior</span>
              </button>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                Tarjeta {activeCardIndex + 1} de {lesson.cards.length}
              </span>
              <button
                type="button"
                disabled={activeCardIndex >= lesson.cards.length - 1}
                onClick={() =>
                  setActiveCardIndex((i) => Math.min(lesson.cards.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>Siguiente</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Study Cards */}
          <div className="mt-6 space-y-6">
            {cardsToShow.map((card) => {
              const accentMap = {
                blue: {
                  topBar: 'bg-[#1D4ED8]',
                  border: 'border-blue-200/90 hover:border-blue-300',
                  kicker: 'text-[#1D4ED8]',
                  btn: 'border-blue-200 bg-blue-50 text-[#0F2D5C] hover:bg-blue-100',
                },
                green: {
                  topBar: 'bg-[#047857]',
                  border: 'border-emerald-200/90 hover:border-emerald-300',
                  kicker: 'text-[#047857]',
                  btn: 'border-emerald-200 bg-emerald-50 text-[#047857] hover:bg-emerald-100',
                },
                amber: {
                  topBar: 'bg-[#D97706]',
                  border: 'border-amber-200/90 hover:border-amber-300',
                  kicker: 'text-[#B45309]',
                  btn: 'border-amber-200 bg-amber-50 text-[#B45309] hover:bg-amber-100',
                },
                red: {
                  topBar: 'bg-[#DC2626]',
                  border: 'border-red-200/90 hover:border-red-300',
                  kicker: 'text-[#B91C1C]',
                  btn: 'border-red-200 bg-red-50 text-[#B91C1C] hover:bg-red-100',
                },
              } as const;
              const palette = accentMap[card.accent] || accentMap.blue;

              return (
                <article
                  key={`${lesson.id}-${card.index}`}
                  data-narrate
                  data-narrate-text={`Tarjeta ${card.index}: ${card.title}. ${card.plainText}`}
                  className={`cursor-pointer overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none dark:hover:border-slate-700 ${palette.border}`}
                >
                  <div className={`h-1.5 w-full dark:hidden ${palette.topBar}`} />
                  <div className="p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                      <div>
                        <p
                          className={`font-mono text-xs font-bold tabular-nums dark:text-orange-400 ${palette.kicker}`}
                        >
                          Tarjeta {card.index}
                        </p>
                        <h2 className="mt-1 font-display text-xl font-bold text-[#0B1F3F] dark:text-slate-50">
                          {card.title}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSpeakText(`${card.title}. ${card.plainText}`, `Tarjeta ${card.index}`)
                        }
                        title="Escuchar esta tarjeta"
                        aria-label={`Escuchar ${card.title}`}
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:border-orange-500/40 dark:hover:bg-orange-500/10 dark:hover:text-orange-300 ${palette.btn}`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>

                {card.imagePath && (
                  <figure className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#090E1A]">
                    <div className="relative">
                      <img
                        src={card.imagePath}
                        alt={card.imageCaption || card.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="max-h-[420px] w-full cursor-zoom-in object-contain"
                        onClick={() =>
                          setLightboxImage({
                            src: card.imagePath!,
                            caption: card.imageCaption || card.title,
                          })
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            src: card.imagePath!,
                            caption: card.imageCaption || card.title,
                          })
                        }
                        aria-label="Ampliar imagen"
                        className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950/80 text-white transition-colors hover:bg-slate-900"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    </div>
                    {card.imageCaption && (
                      <figcaption className="border-t border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#151E30] dark:text-slate-300">
                        {card.imageCaption}
                      </figcaption>
                    )}
                  </figure>
                )}

                {card.videoUrl && (
                  <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
                    <div className="aspect-video w-full">
                      <iframe
                        src={card.videoUrl}
                        title={card.title}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full"
                      />
                    </div>
                  </div>
                )}

                {card.bodyHtml && (
                  <div
                    className="lesson-prose mt-5"
                    dangerouslySetInnerHTML={{ __html: card.bodyHtml }}
                  />
                )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Interactive Module Practice */}
          {activity && (
            <LessonPracticeSection
              moduleId={moduleData.id}
              lessonId={lesson.id}
              activity={activity}
            />
          )}

          {/* Bottom Lesson Navigation */}
          <nav
            aria-label="Navegación entre lecciones"
            className="mt-8 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800/90 dark:bg-[#0F1624]"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isLastLessonOfModule
                ? `Has llegado al final del Módulo ${moduleData.id}. Cuando estés listo, presenta la Evaluación (necesitas mínimo 60% para abrir el siguiente módulo).`
                : 'Al tocar «Siguiente lección», esta clase queda guardada como vista automáticamente.'}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4">
            {prevLessonId ? (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'lesson', lessonId: prevLessonId })}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Lección {prevLessonId}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'home' })}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Inicio</span>
              </button>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {isLastLessonOfModule && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleLessonComplete(lesson.id, true);
                    onNavigate({ view: 'module-eval', moduleId: moduleData.id });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-500"
                >
                  <Gamepad2 className="h-4 w-4" />
                  <span>Presentar Evaluación Módulo {moduleData.id}</span>
                </button>
              )}

              {nextLessonId && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleLessonComplete(lesson.id, true);
                    onNavigate({ view: 'lesson', lessonId: nextLessonId });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F2D5C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
                >
                  <span>Siguiente: Lección {nextLessonId}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
            </div>
          </nav>
        </main>
      </div>

      {/* Image Lightbox Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl border border-slate-700 bg-white shadow-2xl dark:bg-[#0F1624]"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Cerrar vista ampliada"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900/85 text-white hover:bg-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.caption}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto object-contain"
            />
            {lightboxImage.caption && (
              <p className="border-t border-slate-200 px-5 py-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-200">
                {lightboxImage.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
