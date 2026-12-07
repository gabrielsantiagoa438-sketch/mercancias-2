import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  Gamepad2,
  Image as ImageIcon,
  Lock,
  Moon,
  PlayCircle,
  RotateCcw,
  Scale,
  Sun,
  Unlock,
} from 'lucide-react';
import { useState } from 'react';
import type { CourseProgressState } from '../hooks/useCourseProgress';
import { CLASS_PASS_PERCENT, FINAL_PASS_SCORE, TOTAL_LESSONS, TOTAL_MODULES } from '../hooks/useCourseProgress';
import type { AppRoute, CourseDataRoot } from '../types/course';

interface HomeViewProps {
  course: CourseDataRoot;
  progress: CourseProgressState;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  approvedModulesCount: number;
  isModuleApproved: (moduleId: number) => boolean;
  isModuleUnlocked: (moduleId: number) => boolean;
  isFinalUnlocked: boolean;
  isFinalApproved: boolean;
  onToggleFreeExplore: () => void;
  onResetProgress: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function HomeView({
  course,
  progress,
  theme,
  onToggleTheme,
  approvedModulesCount,
  isModuleApproved,
  isModuleUnlocked,
  isFinalUnlocked,
  isFinalApproved,
  onToggleFreeExplore,
  onResetProgress,
  onNavigate,
}: HomeViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const completedLessonsCount = progress.completedLessons.length;
  const overallPercent = Math.round((approvedModulesCount / TOTAL_MODULES) * 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Hero Section: Executive 2-Column Split */}
      <section
        data-narrate
        data-narrate-text="Curso Básico Obligatorio de Transporte de Mercancías Peligrosas de CEA SERVIAL COLOMBIA. Sesenta horas según Resolución 1223 de 2014 y Decreto 1079 de 2015. Domina las nueve clases ONU, el Sistema Globalmente Armonizado, la documentación a bordo y la respuesta ante emergencias."
        className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between rounded-2xl border border-blue-200/90 bg-gradient-to-br from-white via-[#F5F9FF] to-[#EAF2FF] p-6 shadow-sm dark:border-slate-800/90 dark:from-[#0F1624] dark:via-[#0F1624] dark:to-[#0F1624] dark:shadow-none sm:p-8 lg:col-span-7 lg:p-10">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#C2410C] dark:text-orange-400">
              CEA SERVIAL COLOMBIA · Resolución 1223 de 2014 · Decreto 1079 de 2015
            </p>
            <h1 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-[#0B1F3F] dark:text-slate-50 sm:text-4xl lg:text-[2.85rem] lg:leading-[1.1]">
              Transporte de Mercancías Peligrosas
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700 dark:text-slate-300">
              Curso básico obligatorio de 60 horas para conductores, auxiliares logísticos y
              personal operativo. Domina las 9 clases ONU, el Sistema Globalmente Armonizado (SGA),
              la documentación a bordo y la respuesta ante emergencias con evaluaciones gamificadas.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#0F2D5C] dark:text-slate-400">
              <span>Modalidad Presencial, Virtual o Mixta</span>
              <span aria-hidden="true">·</span>
              <span>Certificación Básica Obligatoria</span>
              <span aria-hidden="true">·</span>
              <span>NTC 1692 y Libro Púrpura ONU</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'lesson', lessonId: progress.lastLessonId })}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#EA580C] to-[#D97706] px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:from-[#C2410C] hover:to-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 dark:from-orange-600 dark:to-orange-600 dark:hover:from-orange-500 dark:hover:to-orange-500"
            >
              <span>
                {progress.lastLessonId > 1
                  ? `Continuar lección ${progress.lastLessonId}`
                  : 'Comenzar Módulo 1'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'modules' })}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-blue-300 bg-white px-5 py-3 text-sm font-semibold text-[#0F2D5C] shadow-xs transition-colors hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            >
              <BookOpen className="h-4 w-4 text-[#0F2D5C] dark:text-slate-300" />
              <span>Ver plan de estudios</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-emerald-700/30 bg-[#06291A] shadow-sm dark:border-slate-800/90 lg:col-span-5">
          <img
            src="/assets/aistudio/image_d2baa981.png"
            alt="Curso de 60 Horas Transporte de Mercancías Peligrosas - SERVIAL Colombia"
            className="aspect-square w-full object-contain"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.dataset.fallback) {
                target.dataset.fallback = '1';
                target.src = '/assets/portada mercancias peligrosas servial.jpg';
              }
            }}
          />
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip Below Hero */}
      <section
        aria-label="Indicadores del programa"
        data-narrate
        data-narrate-text={`Indicadores del programa: intensidad certificada de ${course.hours}, ${course.stats.modules} módulos temáticos, ${course.stats.lessons} lecciones interactivas y ${course.stats.cards} tarjetas ilustradas.`}
        className="mt-6 grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200/95 bg-white shadow-sm dark:divide-slate-800/90 dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="bg-blue-50/70 p-5 dark:bg-transparent sm:p-6">
          <p className="text-xs font-semibold text-blue-900/75 dark:text-slate-400">
            Intensidad certificada
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#0F2D5C] tabular-nums dark:text-slate-50">
            {course.hours}
          </p>
        </div>
        <div className="bg-emerald-50/70 p-5 dark:bg-transparent sm:p-6">
          <p className="text-xs font-semibold text-emerald-900/75 dark:text-slate-400">
            Estructura temática
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#047857] tabular-nums dark:text-slate-50">
            {course.stats.modules} módulos
          </p>
        </div>
        <div className="bg-orange-50/70 p-5 dark:bg-transparent sm:p-6">
          <p className="text-xs font-semibold text-orange-900/75 dark:text-slate-400">
            Lecciones interactivas
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#C2410C] tabular-nums dark:text-slate-50">
            {course.stats.lessons} lecciones
          </p>
        </div>
        <div className="bg-amber-50/70 p-5 dark:bg-transparent sm:p-6">
          <p className="text-xs font-semibold text-amber-900/75 dark:text-slate-400">
            Contenido ilustrado
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#B45309] tabular-nums dark:text-slate-50">
            {course.stats.cards} tarjetas
          </p>
        </div>
      </section>

      {/* Progress & Exploration Toolbar */}
      <section className="mt-12">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Ruta de aprendizaje por módulos
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Aprueba cada evaluación modular con al menos {CLASS_PASS_PERCENT}% para desbloquear el
              siguiente módulo y la evaluación final integral.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>Modo claro</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-600" />
                  <span>Modo oscuro</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleFreeExplore}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                progress.freeExploreMode
                  ? 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {progress.freeExploreMode ? (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Exploración libre: Activa</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Activar exploración libre</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reiniciar progreso</span>
            </button>
          </div>
        </div>

        {/* Driver-Friendly 3-Step Guide */}
        <div
          data-narrate
          data-narrate-text="Cómo avanzar en tres pasos sencillos: Paso 1, entra a un módulo y lee o escucha sus lecciones. Paso 2, repasa con las actividades prácticas sin perder puntos. Paso 3, presenta la evaluación y obtén sesenta por ciento o más para desbloquear el siguiente módulo."
          className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <div className="rounded-xl border border-blue-200 bg-[#EEF5FF] p-4 shadow-xs dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none">
            <p className="text-xs font-bold text-[#0F2D5C] dark:text-orange-400">
              Paso 1 · Estudia a tu ritmo
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Entra al módulo, lee cada tarjeta o toca «Escuchar» para oír la explicación en voz
              alta.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-[#ECFDF5] p-4 shadow-xs dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none">
            <p className="text-xs font-bold text-[#047857] dark:text-orange-400">
              Paso 2 · Practica sin miedo
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Al final de cada lección hay ejercicios de repaso; son solo de ayuda y no quitan puntos.
            </p>
          </div>
          <div className="rounded-xl border border-orange-200 bg-[#FFF5EB] p-4 shadow-xs dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none">
            <p className="text-xs font-bold text-[#C2410C] dark:text-orange-400">
              Paso 3 · Evalúa y avanza
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Aprueba la evaluación con {CLASS_PASS_PERCENT}% o más para abrir el siguiente módulo
              (o activa «Exploración libre»).
            </p>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div
          data-narrate
          data-narrate-text={`Tu progreso general: llevas ${approvedModulesCount} de ${TOTAL_MODULES} módulos aprobados y ${completedLessonsCount} de ${TOTAL_LESSONS} lecciones estudiadas, equivalente a un ${overallPercent} por ciento de avance.`}
          className="mt-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800/90 dark:bg-[#0F1624] sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex flex-wrap items-center gap-3 text-slate-700 dark:text-slate-300">
              <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-50">
                {approvedModulesCount} de {TOTAL_MODULES} módulos aprobados
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="tabular-nums text-slate-600 dark:text-slate-400">
                {completedLessonsCount} de {TOTAL_LESSONS} lecciones estudiadas
              </span>
              {progress.finalScore !== null && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className="font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
                    Evaluación final: {progress.finalScore} pts
                  </span>
                </>
              )}
            </div>
            <span className="font-mono text-sm font-bold text-[#0F2D5C] tabular-nums dark:text-orange-400">
              {overallPercent}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-orange-600 transition-all duration-300 dark:bg-orange-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        {/* 10 Modules Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {course.modules.map((mod) => {
            const unlocked = isModuleUnlocked(mod.id);
            const approved = isModuleApproved(mod.id);
            const score = progress.moduleScores[mod.id];
            const firstLessonId = mod.lessons[0]?.id ?? 1;
            const completedInMod = mod.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;

            const lightThemes = [
              {
                border: 'border-blue-200 hover:border-blue-300',
                topBar: 'bg-[#0F2D5C]',
                btn: 'bg-[#0F2D5C] hover:bg-[#1D4ED8]',
                evalBtn: 'border-blue-200 bg-blue-50 text-[#0F2D5C] hover:bg-blue-100',
                kicker: 'text-[#0F2D5C]',
              },
              {
                border: 'border-emerald-200 hover:border-emerald-300',
                topBar: 'bg-[#047857]',
                btn: 'bg-[#047857] hover:bg-[#059669]',
                evalBtn: 'border-emerald-200 bg-emerald-50 text-[#047857] hover:bg-emerald-100',
                kicker: 'text-[#047857]',
              },
              {
                border: 'border-orange-200 hover:border-orange-300',
                topBar: 'bg-[#EA580C]',
                btn: 'bg-[#EA580C] hover:bg-[#C2410C]',
                evalBtn: 'border-orange-200 bg-orange-50 text-[#C2410C] hover:bg-orange-100',
                kicker: 'text-[#C2410C]',
              },
              {
                border: 'border-amber-200 hover:border-amber-300',
                topBar: 'bg-[#D97706]',
                btn: 'bg-[#B45309] hover:bg-[#D97706]',
                evalBtn: 'border-amber-200 bg-amber-50 text-[#B45309] hover:bg-amber-100',
                kicker: 'text-[#B45309]',
              },
            ];
            const modPalette = lightThemes[(mod.id - 1) % lightThemes.length];

            return (
              <article
                key={mod.id}
                data-narrate
                data-narrate-text={`Módulo ${mod.id}: ${mod.title}. ${mod.short}. Incluye ${mod.lessons.length} lecciones.`}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all dark:bg-[#0F1624] dark:shadow-none ${
                  unlocked
                    ? `${modPalette.border} hover:shadow-md dark:border-slate-800/90 dark:hover:border-slate-700`
                    : 'border-slate-200/80 opacity-80 dark:border-slate-800/60 dark:opacity-75'
                }`}
              >
                <div className={`h-1.5 w-full dark:hidden ${modPalette.topBar}`} />
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                  {mod.imagePath ? (
                    <img
                      src={mod.imagePath}
                      alt={mod.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                        !unlocked ? 'grayscale-[45%]' : ''
                      }`}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-slate-100 text-slate-400 dark:bg-slate-900">
                      <BookOpen className="h-10 w-10" />
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-semibold text-white">
                    <span>Módulo {String(mod.id).padStart(2, '0')}</span>
                    <span className="tabular-nums text-slate-200">{mod.lessons.length} lecciones</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span className={`font-semibold ${modPalette.kicker} dark:text-slate-400`}>
                        {mod.menuLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {completedInMod}/{mod.lessons.length} vistas
                      </span>
                      {score !== undefined && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                              approved
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {approved && <CheckCircle2 className="h-3.5 w-3.5" />}
                            {score}%
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-base font-bold leading-snug text-[#0B1F3F] dark:text-slate-50">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {mod.short}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onNavigate({ view: 'lesson', lessonId: firstLessonId })}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                        unlocked
                          ? `${modPalette.btn} text-white dark:bg-orange-600 dark:hover:bg-orange-500`
                          : 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800/70 dark:text-slate-500'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Estudiar</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>Bloqueado</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onNavigate({ view: 'module-eval', moduleId: mod.id })}
                      className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        unlocked
                          ? `${modPalette.evalBtn} dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:border-orange-500/50 dark:hover:bg-orange-500/10 dark:hover:text-orange-300`
                          : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-600'
                      }`}
                    >
                      <Gamepad2 className="h-3.5 w-3.5" />
                      <span>Evaluar</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Final Evaluation Banner & Resource Hub */}
      <section className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          data-narrate
          data-narrate-text={`Evaluación Final Integral, Casino completo SERVIAL. Son quince retos integradores de los diez módulos combinando ruleta, cartas, dado tres D y banco de cien preguntas. Necesitas al menos ${FINAL_PASS_SCORE} puntos para aprobar.`}
          className="flex cursor-pointer flex-col justify-between rounded-2xl border border-emerald-700/40 bg-gradient-to-br from-[#064E3B] via-[#0F2D5C] to-[#1D4ED8] p-6 text-white shadow-md dark:border-slate-800 dark:from-[#11192B] dark:via-[#11192B] dark:to-[#11192B] dark:shadow-none sm:p-8 lg:col-span-5"
        >
          <div>
            <p className="text-xs font-semibold text-amber-300 dark:text-orange-400">
              Cierre del curso · Casino completo SERVIAL
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              Evaluación Final Integral
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-100 dark:text-slate-300">
              15 retos integradores de los 10 módulos combinando ruleta, cartas, dado 3D y banco de
              100 preguntas. Necesitas al menos {FINAL_PASS_SCORE} puntos para aprobar.
            </p>
            {progress.finalScore !== null && (
              <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 tabular-nums dark:text-emerald-400">
                <Award className="h-4 w-4" />
                <span>
                  Mejor puntaje: {progress.finalScore} pts (
                  {isFinalApproved ? 'Aprobada' : 'En progreso'})
                </span>
              </p>
            )}
          </div>

          <div className="mt-6">
            <button
              type="button"
              disabled={!isFinalUnlocked}
              onClick={() => onNavigate({ view: 'final-eval' })}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
                isFinalUnlocked
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 dark:bg-orange-600 dark:text-white dark:hover:bg-orange-500'
                  : 'cursor-not-allowed bg-white/15 text-slate-100 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {isFinalUnlocked ? (
                <>
                  <Gamepad2 className="h-4 w-4" />
                  <span>Presentar evaluación final</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Aprueba los 10 módulos para desbloquear</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'normativa', tab: 'transporte' })}
            className="flex flex-col justify-between rounded-2xl border border-blue-200 bg-[#EEF5FF] p-5 text-left shadow-xs transition-colors hover:border-blue-300 hover:bg-[#E2EEFF] dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none dark:hover:border-slate-700 dark:hover:bg-[#151E30]"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2D5C] text-white dark:bg-sky-500/15 dark:text-sky-400">
              <Scale className="h-5 w-5" />
            </span>
            <div className="mt-4">
              <h3 className="font-display text-base font-bold text-[#0B1F3F] dark:text-slate-50">
                Marco Normativo y SGA
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-400">
                Decreto 1079 de 2015, Resolución 1223 de 2014, Decreto 1496 y Libro Púrpura ONU.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'resources', tab: 'documentos' })}
            className="flex flex-col justify-between rounded-2xl border border-orange-200 bg-[#FFF4ED] p-5 text-left shadow-xs transition-colors hover:border-orange-300 hover:bg-[#FFE9DA] dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none dark:hover:border-slate-700 dark:hover:bg-[#151E30]"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EA580C] text-white dark:bg-orange-500/15 dark:text-orange-400">
              <FileText className="h-5 w-5" />
            </span>
            <div className="mt-4">
              <h3 className="font-display text-base font-bold text-[#7C2D12] dark:text-slate-50">
                48 Documentos y NTCs en PDF
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-400">
                Descarga GRE 2024, cartillas por clase ONU, normas técnicas NTC y decretos vigentes.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'resources', tab: 'videos' })}
            className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-5 text-left shadow-xs transition-colors hover:border-emerald-300 hover:bg-[#DCFCE7] dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none dark:hover:border-slate-700 dark:hover:bg-[#151E30]"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#047857] text-white dark:bg-emerald-500/15 dark:text-emerald-400">
              <PlayCircle className="h-5 w-5" />
            </span>
            <div className="mt-4">
              <h3 className="font-display text-base font-bold text-[#064E3B] dark:text-slate-50">
                Galería de Videos Oficiales
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-400">
                Cápsulas del Ministerio de Transporte sobre SGA, cargue, conducción y emergencias.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'resources', tab: 'imagenes' })}
            className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-[#FFFBEB] p-5 text-left shadow-xs transition-colors hover:border-amber-300 hover:bg-[#FEF3C7] dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none dark:hover:border-slate-700 dark:hover:bg-[#151E30]"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D97706] text-white dark:bg-amber-500/15 dark:text-amber-400">
              <ImageIcon className="h-5 w-5" />
            </span>
            <div className="mt-4">
              <h3 className="font-display text-base font-bold text-[#78350F] dark:text-slate-50">
                Atlas de 203 Láminas
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-400">
                Explora y amplía todas las ilustraciones técnicas del curso organizadas por módulo.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Reset Progress Confirmation Modal */}
      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0F1624]">
            <h3
              id="reset-dialog-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-slate-50"
            >
              ¿Reiniciar todo el progreso?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Se borrarán los puntajes de los módulos, las lecciones marcadas como completadas y el
              resultado de la evaluación final guardados en este navegador.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Sí, reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
