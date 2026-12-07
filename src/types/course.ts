export type AppRoute =
  | { view: 'home' }
  | { view: 'modules' }
  | { view: 'lesson'; lessonId: number }
  | { view: 'module-eval'; moduleId: number }
  | { view: 'final-eval' }
  | { view: 'normativa'; tab?: 'transporte' | 'sga' }
  | { view: 'resources'; tab?: 'documentos' | 'videos' | 'imagenes' };

export interface LessonCard {
  index: string;
  title: string;
  accent: 'blue' | 'green' | 'amber' | 'red';
  bodyHtml: string;
  plainText: string;
  imagePath: string | null;
  imageCaption: string;
  videoUrl: string | null;
}

export interface CourseLesson {
  id: number;
  navLabel: string;
  title: string;
  duration: string;
  moduleId: number;
  lead: string;
  cards: LessonCard[];
}

export interface CourseModule {
  id: number;
  navLabel: string;
  menuLabel: string;
  title: string;
  short: string;
  imagePath: string | null;
  lessons: CourseLesson[];
}

export interface CourseDataRoot {
  brand: string;
  name: string;
  hours: string;
  stats: {
    modules: number;
    lessons: number;
    cards: number;
  };
  modules: CourseModule[];
}

export interface QuizQuestion {
  text: string;
  options: string[];
  correct: number;
  explanation?: string;
  moduleId?: number;
  moduleTitle?: string;
  category?: string;
  questionType?: string;
}

export interface ScenarioOption {
  text: string;
  result: string;
  points: number;
}

export interface ScenarioData {
  text: string;
  options: ScenarioOption[];
}

export interface GameItemOption {
  text: string;
  correct: boolean;
  explanation: string;
}

export interface GasMatchPair {
  situation: string;
  color: string;
}

export interface SequenceGameData {
  type: string;
  prompt: string;
  steps?: string[];
  items?: GameItemOption[];
  statements?: GameItemOption[];
  pairs?: GasMatchPair[];
  colors?: string[];
}

export interface ModuleActivityData {
  title: string;
  quiz: QuizQuestion[];
  scenario: ScenarioData;
  game?: SequenceGameData;
  evalRules?: {
    quiz?: string;
    scenario?: string;
    game?: string;
  };
}

export type EvalMode = 'wheel' | 'dice' | 'cards' | 'slot' | 'combined';

export interface EvalConfig {
  type: 'module' | 'final';
  moduleId: number | null;
  title: string;
  mode: EvalMode;
  modeLabel: string;
  goal: number;
  questions: QuizQuestion[];
}

export interface VideoResource {
  id: number;
  title: string;
  embedUrl: string;
  watchUrl: string;
  source: string;
}

export interface DocItem {
  title: string;
  description: string;
  meta: string;
  href: string;
  exists: boolean;
}

export interface DocGroup {
  title: string;
  lead: string;
  items: DocItem[];
}

export interface ImageAtlasItem {
  path: string;
  folder: string;
  filename: string;
  label: string;
}

export interface NormativaSection {
  id: number;
  title: string;
  bodyHtml: string;
}

export interface NormativaDocument {
  title: string;
  lead: string;
  sections: NormativaSection[];
}
