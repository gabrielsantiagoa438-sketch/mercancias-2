import { Moon, Sun } from 'lucide-react';
import type { AppRoute } from '../types/course';

interface FooterProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ theme, onToggleTheme, onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-slate-200/90 bg-white dark:border-slate-800/90 dark:bg-[#090E1A]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="font-display text-sm font-bold text-[#0B1F3F] dark:text-slate-100">
            CEA SERVIAL COLOMBIA
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Curso Básico Obligatorio de Transporte de Mercancías Peligrosas · 60 horas · Resolución 1223 de 2014 y Decreto 1079 de 2015
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'modules' })}
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            Plan de estudios
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'normativa', tab: 'transporte' })}
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            Marco normativo
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'resources', tab: 'documentos' })}
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            48 PDFs oficiales
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'resources', tab: 'imagenes' })}
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            Atlas de 203 láminas
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'final-eval' })}
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            Evaluación final
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
