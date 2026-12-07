import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CLASS_PASS_PERCENT, FINAL_PASS_SCORE, TOTAL_MODULES } from '../hooks/useCourseProgress';
import type { AppRoute, EvalConfig, QuizQuestion } from '../types/course';
import {
  Dice3DRoller,
  SecurityCardDeck,
  SlotMachine,
  WheelSpinner,
} from './GamifiedMechanics';

interface GamifiedEvaluationViewProps {
  config: EvalConfig;
  unlocked: boolean;
  onSaveScore: (scoreValue: number) => void;
  onNavigate: (route: AppRoute) => void;
}

interface HistoryEntry {
  round: number;
  question: string;
  correct: boolean;
  category: string;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function GamifiedEvaluationView({
  config,
  unlocked,
  onSaveScore,
  onNavigate,
}: GamifiedEvaluationViewProps) {
  const isFinal = config.type === 'final';
  const totalGoal = config.goal;

  const [deck, setDeck] = useState<QuizQuestion[]>(() => shuffleArray(config.questions));
  const [round, setRound] = useState(0);
  const [points, setPoints] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mechanicReady, setMechanicReady] = useState(false);
  const [combinedStep, setCombinedStep] = useState<'wheel' | 'card' | 'dice' | 'question'>('wheel');
  const [dieBonus, setDieBonus] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [finished, setFinished] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [pickedCategoryLabel, setPickedCategoryLabel] = useState<string>('');

  const resetAll = () => {
    setDeck(shuffleArray(config.questions));
    setRound(0);
    setPoints(0);
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setBestStreak(0);
    setMechanicReady(false);
    setCombinedStep('wheel');
    setDieBonus(0);
    setSelectedIdx(null);
    setShowHint(false);
    setHistory([]);
    setFinished(false);
    setPickedCategoryLabel('');
  };

  useEffect(() => {
    resetAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.title, config.moduleId, config.type]);

  const currentQuestion = deck[round % deck.length];

  const wheelLabels = useMemo(() => {
    const cats = Array.from(
      new Set(config.questions.map((q) => q.moduleTitle || q.category || 'Seguridad MP'))
    );
    return cats.slice(0, 8);
  }, [config.questions]);

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0F1624]">
          <Lock className="mx-auto h-10 w-10 text-slate-400" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
            {isFinal ? 'Evaluación final bloqueada' : `${config.title} bloqueada`}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {isFinal
              ? `Debes aprobar los ${TOTAL_MODULES} módulos con al menos ${CLASS_PASS_PERCENT}% antes de presentar el Casino Integral SERVIAL.`
              : `Aprueba el Módulo ${(config.moduleId ?? 2) - 1} con al menos ${CLASS_PASS_PERCENT}% para desbloquear esta evaluación.`}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="rounded-xl bg-[#0F2D5C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
            >
              Volver al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleAnswer = (idx: number) => {
    if (selectedIdx !== null || !currentQuestion) return;
    setSelectedIdx(idx);
    const isCorrect = idx === currentQuestion.correct;

    if (isCorrect) {
      const gained = isFinal ? 2 + dieBonus : 10;
      const nextStreak = streak + 1;
      setPoints((p) => p + gained);
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      setWrongCount((w) => w + 1);
      setStreak(0);
    }

    setHistory((prev) => [
      {
        round: round + 1,
        question: currentQuestion.text,
        correct: isCorrect,
        category: currentQuestion.category || currentQuestion.moduleTitle || 'Evaluación',
      },
      ...prev,
    ]);
  };

  const handleNextRound = () => {
    const nextRound = round + 1;
    if (nextRound >= totalGoal) {
      setFinished(true);
      const finalScoreValue = isFinal ? points : Math.round((correctCount / totalGoal) * 100);
      onSaveScore(finalScoreValue);
      return;
    }

    setRound(nextRound);
    setSelectedIdx(null);
    setShowHint(false);
    setMechanicReady(false);
    setCombinedStep('wheel');
    setDieBonus(0);
    setPickedCategoryLabel('');
  };

  const percentProgress = Math.round(((round + (finished ? 1 : 0)) / totalGoal) * 100);
  const modulePercent = Math.round((correctCount / totalGoal) * 100);
  const passed = isFinal ? points >= FINAL_PASS_SCORE : modulePercent >= CLASS_PASS_PERCENT;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
            {isFinal
              ? 'Evaluación final · Casino completo SERVIAL'
              : `Módulo ${config.moduleId} · ${config.modeLabel}`}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            {config.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isFinal
              ? `15 retos integradores · Apruebas con ${FINAL_PASS_SCORE} puntos o más.`
              : `${totalGoal} retos del módulo · Apruebas con ${CLASS_PASS_PERCENT}% (${Math.ceil(
                  totalGoal * 0.6
                )} aciertos).`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate(config.moduleId ? { view: 'modules' } : { view: 'home' })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Salir</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmRestart(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Live HUD */}
      <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800/90 dark:bg-[#0F1624] sm:grid-cols-5 sm:p-5">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Reto actual</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {Math.min(round + 1, totalGoal)}/{totalGoal}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isFinal ? 'Puntaje' : 'Aciertos'}
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-[#0F2D5C] tabular-nums dark:text-sky-400">
            {isFinal ? `${points} pts` : `${correctCount}/${totalGoal}`}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Racha</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-orange-600 tabular-nums dark:text-orange-400">
            {streak}{' '}
            <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
              (máx {bestStreak})
            </span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Errores</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-slate-700 tabular-nums dark:text-slate-300">
            {wrongCount}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Avance</span>
            <span className="font-mono font-semibold tabular-nums">{percentProgress}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-orange-600 transition-all dark:bg-orange-500"
              style={{ width: `${percentProgress}%` }}
            />
          </div>
        </div>
      </div>

      {finished ? (
        /* Completion Summary Card */
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0F1624]">
          <Award
            className={`mx-auto h-12 w-12 ${
              passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
            }`}
          />
          <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-slate-50">
            {passed
              ? isFinal
                ? '¡Evaluación Final Integral Aprobada!'
                : `¡Módulo ${config.moduleId} Aprobado!`
              : 'Evaluación finalizada — Sigue practicando'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 tabular-nums dark:text-slate-300">
            {isFinal
              ? `Obtuviste ${points} puntos (${correctCount} aciertos de ${totalGoal}). Mínimo requerido: ${FINAL_PASS_SCORE} pts.`
              : `Obtuviste ${modulePercent}% (${correctCount} de ${totalGoal} aciertos). Mínimo requerido: ${CLASS_PASS_PERCENT}%.`}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Intentar de nuevo</span>
            </button>

            {passed && !isFinal && config.moduleId && config.moduleId < TOTAL_MODULES && (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'modules' })}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2D5C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
              >
                <span>Ir al Módulo {config.moduleId + 1}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {passed && !isFinal && config.moduleId === TOTAL_MODULES && (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'final-eval' })}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-500"
              >
                <span>Ir a Evaluación Final</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-[#151E30] dark:hover:bg-slate-800"
            >
              Volver al inicio
            </button>
          </div>
        </section>
      ) : (
        /* Active Gamified Stage + Question Area */
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Interactive Game Mechanic */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800/90 dark:bg-[#0F1624] lg:col-span-5">
            <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
              <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                Paso 1 · Saca tu pregunta aquí
              </p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                {config.modeLabel}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Toca el botón debajo del juego para revelar la pregunta de esta ronda.
              </p>
              {isFinal && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                  {[
                    { k: 'wheel', label: '1. Ruleta' },
                    { k: 'card', label: '2. Carta' },
                    { k: 'dice', label: '3. Dado' },
                    { k: 'question', label: '4. Reto' },
                  ].map((s) => (
                    <span
                      key={s.k}
                      className={`rounded-md px-2 py-1 ${
                        combinedStep === s.k
                          ? 'bg-[#0F2D5C] text-white dark:bg-orange-600'
                          : 'bg-slate-100 text-slate-500 dark:bg-[#151E30] dark:text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex min-h-[260px] flex-col items-center justify-center">
              {config.mode === 'wheel' && (
                <WheelSpinner
                  key={`wheel-${round}`}
                  labels={wheelLabels}
                  disabled={mechanicReady}
                  onSpinComplete={(_idx, label) => {
                    setPickedCategoryLabel(label);
                    setMechanicReady(true);
                  }}
                />
              )}

              {config.mode === 'dice' && (
                <Dice3DRoller
                  key={`dice-${round}`}
                  disabled={mechanicReady}
                  onRollComplete={(face) => {
                    setPickedCategoryLabel(`Dado ${face}`);
                    setMechanicReady(true);
                  }}
                />
              )}

              {config.mode === 'cards' && (
                <SecurityCardDeck
                  key={`card-${round}`}
                  disabled={mechanicReady}
                  cardTitle={currentQuestion?.category || 'Reto técnico'}
                  onDrawComplete={() => {
                    setPickedCategoryLabel('Carta revelada');
                    setMechanicReady(true);
                  }}
                />
              )}

              {config.mode === 'slot' && (
                <SlotMachine
                  key={`slot-${round}`}
                  disabled={mechanicReady}
                  onSpinComplete={(syms) => {
                    setPickedCategoryLabel(`Combo ${syms.join(' · ')}`);
                    setMechanicReady(true);
                  }}
                />
              )}

              {config.mode === 'combined' && (
                <>
                  {combinedStep === 'wheel' && (
                    <WheelSpinner
                      key={`c-wheel-${round}`}
                      labels={wheelLabels}
                      onSpinComplete={(_idx, label) => {
                        setPickedCategoryLabel(label);
                        setCombinedStep('card');
                      }}
                    />
                  )}
                  {combinedStep === 'card' && (
                    <SecurityCardDeck
                      key={`c-card-${round}`}
                      cardTitle={currentQuestion?.moduleTitle || 'Reto integral'}
                      onDrawComplete={() => setCombinedStep('dice')}
                    />
                  )}
                  {combinedStep === 'dice' && (
                    <Dice3DRoller
                      key={`c-dice-${round}`}
                      onRollComplete={(face) => {
                        const bonus = face >= 5 ? 1 : 0;
                        setDieBonus(bonus);
                        setCombinedStep('question');
                        setMechanicReady(true);
                      }}
                    />
                  )}
                  {combinedStep === 'question' && (
                    <div className="text-center">
                      <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
                      <p className="mt-3 font-display text-base font-bold text-slate-900 dark:text-slate-50">
                        Reto desbloqueado
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {pickedCategoryLabel}
                        {dieBonus > 0 ? ' · Bono del dado: +1 punto adicional' : ''}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Right: Question & Options */}
          <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800/90 dark:bg-[#0F1624] lg:col-span-7">
            {!mechanicReady ? (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <p className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  Paso 1: primero activa el juego a la izquierda para ver la pregunta {round + 1}
                </p>
                <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                  {isFinal
                    ? 'Toca en orden: 1) Ruleta, 2) Carta y 3) Dado para que aparezca la pregunta.'
                    : 'Toca el botón del cuadro izquierdo (girar ruleta, lanzar dado, robar carta o tirar palanca) y aquí aparecerán las opciones.'}
                </p>
              </div>
            ) : (
              currentQuestion && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span>{currentQuestion.category || 'Conocimiento técnico'}</span>
                      {currentQuestion.moduleTitle && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-slate-700 dark:text-slate-300">
                            {currentQuestion.moduleTitle}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <HelpCircle className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                      <span>Ayuda</span>
                    </button>
                  </div>

                  {showHint && (
                    <div className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:bg-amber-500/15 dark:text-amber-200">
                      <strong>Pista de estudio:</strong> Repasa el tema{' '}
                      <em>
                        {currentQuestion.category || currentQuestion.moduleTitle || 'del módulo'}
                      </em>{' '}
                      (normativa Decreto 1079 de 2015, SGA y seguridad operativa).
                    </div>
                  )}

                  <h3 className="mt-4 font-display text-lg font-bold leading-snug text-slate-900 dark:text-slate-50">
                    {currentQuestion.text}
                  </h3>

                  <div className="mt-5 grid grid-cols-1 gap-3">
                    {currentQuestion.options.map((opt, idx) => {
                      const answered = selectedIdx !== null;
                      const isCorrect = idx === currentQuestion.correct;
                      const isPicked = idx === selectedIdx;

                      let style =
                        'border-slate-200 bg-white text-slate-800 hover:border-[#0F2D5C] hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:border-orange-500/60 dark:hover:bg-slate-800';
                      if (answered) {
                        if (isCorrect)
                          style =
                            'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/60 dark:bg-emerald-500/15 dark:text-emerald-200';
                        else if (isPicked)
                          style =
                            'border-red-400 bg-red-50 text-red-950 dark:border-red-500/60 dark:bg-red-500/15 dark:text-red-200';
                        else
                          style =
                            'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => handleAnswer(idx)}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors ${style}`}
                        >
                          <span>{opt}</span>
                          {answered && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {answered && isPicked && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedIdx !== null && (
                    <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl bg-slate-50 p-4 dark:bg-[#151E30] sm:flex-row sm:items-center">
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        <strong>Explicación:</strong>{' '}
                        {currentQuestion.explanation ||
                          'Revisa este concepto en las lecciones del módulo.'}
                      </p>
                      <button
                        type="button"
                        onClick={handleNextRound}
                        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#0F2D5C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
                      >
                        <span>
                          {round + 1 >= totalGoal ? 'Ver resultado final' : 'Siguiente reto'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )
            )}
          </section>
        </div>
      )}

      {/* Attempt History */}
      {history.length > 0 && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800/90 dark:bg-[#0F1624]">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
            Historial de la sesión
          </h3>
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {history.slice(0, 6).map((h) => (
              <div key={h.round} className="flex items-center justify-between gap-4 py-2.5 text-xs">
                <span className="truncate text-slate-700 dark:text-slate-300">
                  <strong className="font-mono tabular-nums">#{h.round}</strong> · {h.question}
                </span>
                <span
                  className={`shrink-0 font-semibold ${
                    h.correct
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {h.correct ? 'Correcta' : 'Incorrecta'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Restart Confirmation Modal */}
      {confirmRestart && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0F1624]">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              ¿Reiniciar evaluación?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Comenzarás desde el reto 1 con las preguntas mezcladas nuevamente.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmRestart(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setConfirmRestart(false);
                }}
                className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500"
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
