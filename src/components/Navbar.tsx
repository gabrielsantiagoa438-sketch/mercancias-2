import { Menu, Moon, Pause, Play, Square, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { useState } from 'react';
import type { AppRoute } from '../types/course';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  lastLessonId: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  assistantEnabled: boolean;
  speaking: boolean;
  paused: boolean;
  hasSpeech: boolean;
  onToggleAssistant: () => void;
  onTogglePlayPause: () => void;
  onStopSpeech: () => void;
}

export function Navbar({
  route,
  onNavigate,
  lastLessonId,
  theme,
  onToggleTheme,
  assistantEnabled,
  speaking,
  paused,
  hasSpeech,
  onToggleAssistant,
  onTogglePlayPause,
  onStopSpeech,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ label: string; target: AppRoute; active: boolean }> = [
    {
      label: 'Inicio',
      target: { view: 'home' },
      active: route.view === 'home',
    },
    {
      label: 'Módulos',
      target: { view: 'modules' },
      active: route.view === 'modules' || route.view === 'lesson' || route.view === 'module-eval',
    },
    {
      label: 'Normatividad',
      target: { view: 'normativa', tab: 'transporte' },
      active: route.view === 'normativa',
    },
    {
      label: 'Recursos',
      target: { view: 'resources', tab: 'documentos' },
      active: route.view === 'resources',
    },
    {
      label: 'Evaluación Final',
      target: { view: 'final-eval' },
      active: route.view === 'final-eval',
    },
  ];

  const handleGo = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 shadow-[0_1px_3px_rgba(15,23,42,0.04)] backdrop-blur-md dark:border-slate-800/90 dark:bg-[#090E1A]/90 dark:shadow-none">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => handleGo({ view: 'home' })}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left font-display text-base font-bold tracking-tight text-[#0B1F3F] transition-colors hover:text-[#C2410C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 dark:text-slate-50 dark:hover:text-orange-400"
        >
          <img
            src="/assets/brand-icon.png"
            alt="CEA SERVIAL"
            className="h-8 w-8 rounded-md bg-white object-contain p-0.5 ring-1 ring-slate-200 dark:ring-white/10"
            referrerPolicy="no-referrer"
          />
          <span>CEA SERVIAL</span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleGo(item.target)}
              className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 ${
                item.active
                  ? 'font-semibold text-[#0F2D5C] dark:text-white'
                  : 'text-slate-700 hover:text-[#0F2D5C] dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
              {item.active && (
                <span
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-gradient-to-r from-[#1D4ED8] to-[#EA580C] dark:bg-none dark:bg-orange-500"
                  aria-hidden="true"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Voice Assistant Controls in Main Menu + Primary CTA */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700/80 dark:bg-[#151E30] sm:flex">
            <button
              type="button"
              onClick={onToggleAssistant}
              title={assistantEnabled ? 'Desactivar asistente de voz' : 'Activar asistente de voz'}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                assistantEnabled
                  ? 'bg-emerald-600/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {assistantEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span>{assistantEnabled ? 'Asistente' : 'Asistente off'}</span>
            </button>

            {assistantEnabled && (
              <>
                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  aria-label={speaking && !paused ? 'Pausar voz' : 'Reproducir voz'}
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-700 hover:bg-slate-200 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {speaking && !paused ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                </button>
                {speaking && (
                  <button
                    type="button"
                    onClick={onStopSpeech}
                    aria-label="Detener voz"
                    className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-700 hover:bg-slate-200 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Square className="h-3 w-3" />
                  </button>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Cambiar a modo normal (claro)' : 'Cambiar a modo oscuro'}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700/80 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Modo claro</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#0F2D5C]" />
                <span className="hidden sm:inline">Modo oscuro</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleGo({ view: 'lesson', lessonId: lastLessonId })}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#0F2D5C] to-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:from-[#EA580C] hover:to-[#C2410C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 dark:bg-none dark:bg-orange-600 dark:shadow-none dark:hover:bg-orange-500 sm:inline-flex"
          >
            Lección {lastLessonId}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800/80 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-[#0B111E] lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleGo(item.target)}
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium ${
                  item.active
                    ? 'bg-slate-100 text-[#0F2D5C] dark:bg-slate-800/80 dark:text-white'
                    : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}

            <div className="mt-2 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={onToggleAssistant}
                className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
                  assistantEnabled
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {assistantEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
                <span>{assistantEnabled ? 'Asistente activo' : 'Asistente desactivado'}</span>
              </button>

              {assistantEnabled && (
                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  {speaking && !paused ? 'Pausar' : 'Reproducir'}
                </button>
              )}
            </div>

            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span>Cambiar a modo claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-[#0F2D5C]" />
                    <span>Cambiar a modo oscuro</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleGo({ view: 'lesson', lessonId: lastLessonId })}
              className="mt-2 min-h-[44px] w-full rounded-lg bg-[#0F2D5C] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
            >
              Continuar lección {lastLessonId}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
