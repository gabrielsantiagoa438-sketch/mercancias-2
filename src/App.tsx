import { useCallback, useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { GamifiedEvaluationView } from './components/GamifiedEvaluationView';
import { HomeView } from './components/HomeView';
import { LessonView } from './components/LessonView';
import { ModulesDirectoryView } from './components/ModulesDirectoryView';
import { Navbar } from './components/Navbar';
import { NormativaView } from './components/NormativaView';
import { ResourcesView } from './components/ResourcesView';
import { VoiceAssistant } from './components/VoiceAssistant';
import courseModulesJson from './data/courseModules.json';
import evaluationsJson from './data/evaluations.json';
import lessonActivitiesJson from './data/lessonActivities.json';
import normativaJson from './data/normativa.json';
import resourcesJson from './data/resources.json';
import { useCourseProgress } from './hooks/useCourseProgress';
import type {
  AppRoute,
  CourseDataRoot,
  DocGroup,
  EvalConfig,
  ImageAtlasItem,
  ModuleActivityData,
  NormativaDocument,
  VideoResource,
} from './types/course';

const courseData = courseModulesJson as CourseDataRoot;
const activitiesData = lessonActivitiesJson as unknown as Record<string, ModuleActivityData>;
const evaluationsData = evaluationsJson as {
  moduleEvals: Record<string, EvalConfig>;
  finalEval: EvalConfig;
};
const normativaData = normativaJson as {
  transporte: NormativaDocument;
  sga: NormativaDocument;
};
const resourcesData = resourcesJson as {
  videos: VideoResource[];
  docGroups: DocGroup[];
  ergApp: { title: string; description: string; url: string; meta: string } | null;
  imageAtlas: ImageAtlasItem[];
};

const THEME_STORAGE_KEY = 'curso-mercancias-peligrosas-theme';
const ASSISTANT_STORAGE_KEY = 'curso-mercancias-peligrosas-assistant';

function getInitialTheme(): 'dark' | 'light' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

function getInitialAssistantEnabled(): boolean {
  try {
    const saved = window.localStorage.getItem(ASSISTANT_STORAGE_KEY);
    if (saved === '0') return false;
  } catch {
    // ignore
  }
  return true;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);
  const [assistantEnabled, setAssistantEnabled] = useState<boolean>(getInitialAssistantEnabled);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hasSpeech, setHasSpeech] = useState(false);
  const lastTextRef = useRef<string>('');
  const contentRootRef = useRef<HTMLDivElement | null>(null);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ASSISTANT_STORAGE_KEY, assistantEnabled ? '1' : '0');
    } catch {
      // ignore
    }
  }, [assistantEnabled]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const stopSpeech = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    lastTextRef.current = '';
    setSpeaking(false);
    setPaused(false);
    setHasSpeech(false);
  }, [speechSupported]);

  const startSpeech = useCallback(
    (text: string) => {
      if (!speechSupported || !text.trim()) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const esVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('es-co')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('es'));
      if (esVoice) utterance.voice = esVoice;
      utterance.lang = esVoice?.lang || 'es-CO';
      utterance.rate = 1.0;

      utterance.onstart = () => {
        setSpeaking(true);
        setPaused(false);
      };
      utterance.onend = () => {
        lastTextRef.current = '';
        setSpeaking(false);
        setPaused(false);
        setHasSpeech(false);
      };
      utterance.onerror = () => {
        setSpeaking(false);
        setPaused(false);
      };

      lastTextRef.current = text;
      setHasSpeech(true);
      window.speechSynthesis.speak(utterance);
    },
    [speechSupported]
  );

  const getDefaultNarrationForRoute = useCallback((targetRoute: AppRoute): string => {
    if (targetRoute.view === 'home') {
      return 'Bienvenido al Curso Básico Obligatorio de Transporte de Mercancías Peligrosas de CEA SERVIAL COLOMBIA. Este programa de sesenta horas, basado en la Resolución 1223 de 2014 y el Decreto 1079 de 2015, cuenta con diez módulos, cuarenta y siete lecciones ilustradas, normatividad vigente, documentos descargables y evaluaciones gamificadas. Selecciona un módulo o haz clic en cualquier tarjeta para escuchar su detalle.';
    }
    if (targetRoute.view === 'modules') {
      return 'Plan de estudios completo con diez módulos y cuarenta y siete lecciones. Aprueba cada evaluación modular con al menos sesenta por ciento para desbloquear el siguiente módulo, o haz clic en cualquier módulo para escucharlo.';
    }
    if (targetRoute.view === 'normativa') {
      return targetRoute.tab === 'sga'
        ? 'Marco normativo del Sistema Globalmente Armonizado SGA en Colombia: Ley 55 de 1993, Decreto 1496 de 2018, Resolución 0773 de 2021 y el Libro Púrpura de las Naciones Unidas.'
        : 'Marco normativo del transporte terrestre de mercancías peligrosas en Colombia: Ley 105, Ley 336, Código Nacional de Tránsito, Decreto 1079 de 2015 y Resolución 1223 de 2014.';
    }
    if (targetRoute.view === 'resources') {
      return 'Biblioteca oficial de recursos CEA SERVIAL: cuarenta y ocho documentos PDF y normas técnicas NTC, galería de videos del Ministerio de Transporte y atlas visual de doscientas tres láminas del curso.';
    }
    if (targetRoute.view === 'lesson') {
      for (const mod of courseData.modules) {
        const found = mod.lessons.find((l) => l.id === targetRoute.lessonId);
        if (found) {
          return `${found.title}. ${found.cards.map((c) => `${c.title}. ${c.plainText}`).join(' ')}`;
        }
      }
    }
    return 'Asistente virtual CEA SERVIAL activo. Selecciona una lección o sección para escuchar el contenido.';
  }, []);

  const findVisibleSectionNarration = useCallback((): string | null => {
    const root = contentRootRef.current;
    if (!root || window.scrollY < 160) return null;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-narrate]'));
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 110 && rect.top < window.innerHeight * 0.65) {
        const text = el.getAttribute('data-narrate-text')?.trim();
        if (text) return text;
      }
    }
    return null;
  }, []);

  const handleSpeakText = useCallback(
    (text: string) => {
      setAssistantEnabled(true);
      startSpeech(text);
    },
    [startSpeech]
  );

  const handleToggleAssistant = useCallback(() => {
    if (assistantEnabled) {
      stopSpeech();
      setAssistantEnabled(false);
    } else {
      setAssistantEnabled(true);
      const text = findVisibleSectionNarration() || getDefaultNarrationForRoute(route);
      startSpeech(text);
    }
  }, [
    assistantEnabled,
    findVisibleSectionNarration,
    getDefaultNarrationForRoute,
    route,
    startSpeech,
    stopSpeech,
  ]);

  const handleTogglePlayPause = useCallback(() => {
    if (!speechSupported) return;
    if (speaking && !paused) {
      window.speechSynthesis.pause();
      setPaused(true);
    } else if (speaking && paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      const textToSpeak =
        findVisibleSectionNarration() ||
        lastTextRef.current ||
        getDefaultNarrationForRoute(route);
      startSpeech(textToSpeak);
    }
  }, [
    findVisibleSectionNarration,
    getDefaultNarrationForRoute,
    paused,
    route,
    speaking,
    speechSupported,
    startSpeech,
  ]);

  const isEvalRoute = route.view === 'module-eval' || route.view === 'final-eval';

  const handleContentClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!assistantEnabled || isEvalRoute) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // Ignore clicks on interactive controls, links, inputs, or modals
      if (target.closest('button, a, input, select, textarea, iframe, [role="dialog"]')) {
        return;
      }
      const narrateNode = target.closest<HTMLElement>('[data-narrate]');
      if (!narrateNode) return;
      const text =
        narrateNode.getAttribute('data-narrate-text')?.trim() ||
        narrateNode.innerText.replace(/\s+/g, ' ').trim();
      if (text) {
        startSpeech(text);
      }
    },
    [assistantEnabled, isEvalRoute, startSpeech]
  );

  useEffect(() => {
    if (isEvalRoute) {
      stopSpeech();
    }
  }, [isEvalRoute, stopSpeech]);

  useEffect(() => {
    return () => {
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  const {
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
  } = useCourseProgress();

  const handleNavigate = useCallback(
    (next: AppRoute) => {
      stopSpeech();
      lastTextRef.current = '';
      setHasSpeech(false);
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [stopSpeech]
  );

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#E6EFFA] via-[#EDF2F9] to-[#E5EEF8] text-slate-900 transition-colors duration-200 dark:bg-none dark:bg-[#070B14] dark:text-slate-100">
      <Navbar
        route={route}
        onNavigate={handleNavigate}
        lastLessonId={progress.lastLessonId}
        theme={theme}
        onToggleTheme={toggleTheme}
        assistantEnabled={assistantEnabled}
        speaking={speaking}
        paused={paused}
        hasSpeech={hasSpeech}
        onToggleAssistant={handleToggleAssistant}
        onTogglePlayPause={handleTogglePlayPause}
        onStopSpeech={stopSpeech}
      />

      <div ref={contentRootRef} onClick={handleContentClick} className="flex-1">
        {route.view === 'home' && (
          <HomeView
            course={courseData}
            progress={progress}
            theme={theme}
            onToggleTheme={toggleTheme}
            approvedModulesCount={approvedModulesCount}
            isModuleApproved={isModuleApproved}
            isModuleUnlocked={isModuleUnlocked}
            isFinalUnlocked={isFinalUnlocked}
            isFinalApproved={isFinalApproved}
            onToggleFreeExplore={toggleFreeExplore}
            onResetProgress={resetAllProgress}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'modules' && (
          <ModulesDirectoryView
            course={courseData}
            progress={progress}
            isModuleApproved={isModuleApproved}
            isModuleUnlocked={isModuleUnlocked}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'lesson' && (
          <LessonView
            course={courseData}
            lessonId={route.lessonId}
            activitiesByModule={activitiesData}
            progress={progress}
            isModuleUnlocked={isModuleUnlocked}
            onToggleLessonComplete={toggleLessonComplete}
            onSetLastLesson={setLastLesson}
            onSpeakText={(text) => handleSpeakText(text)}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'module-eval' && (
          <GamifiedEvaluationView
            config={
              evaluationsData.moduleEvals[String(route.moduleId)] ||
              evaluationsData.moduleEvals['1']
            }
            unlocked={isModuleUnlocked(route.moduleId)}
            onSaveScore={(pct) => recordModuleScore(route.moduleId, pct)}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'final-eval' && (
          <GamifiedEvaluationView
            config={evaluationsData.finalEval}
            unlocked={isFinalUnlocked}
            onSaveScore={(pts) => recordFinalScore(pts)}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'normativa' && (
          <NormativaView
            transporte={normativaData.transporte}
            sga={normativaData.sga}
            activeTab={route.tab || 'transporte'}
            onTabChange={(tab) => setRoute({ view: 'normativa', tab })}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'resources' && (
          <ResourcesView
            activeTab={route.tab || 'documentos'}
            onTabChange={(tab) => setRoute({ view: 'resources', tab })}
            videos={resourcesData.videos}
            docGroups={resourcesData.docGroups}
            ergApp={resourcesData.ergApp}
            imageAtlas={resourcesData.imageAtlas}
          />
        )}
      </div>

      <Footer theme={theme} onToggleTheme={toggleTheme} onNavigate={handleNavigate} />

      <VoiceAssistant
        enabled={assistantEnabled}
        speaking={speaking}
        paused={paused}
        pausedByRoute={isEvalRoute}
        onTogglePlayPause={handleTogglePlayPause}
      />
    </div>
  );
}
