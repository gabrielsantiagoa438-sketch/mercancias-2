import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Undo2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ModuleActivityData, SequenceGameData } from '../types/course';

interface LessonPracticeSectionProps {
  moduleId: number;
  lessonId: number;
  activity: ModuleActivityData;
}

function mixStepsDeterministically(steps: string[], seed: number): string[] {
  if (steps.length <= 1) return steps;
  // Deterministic rotation/interleave so the driver always sees a clear non-trivial starting order
  const copy = [...steps];
  if (copy.length === 4) {
    return seed % 2 === 0
      ? [copy[2], copy[0], copy[3], copy[1]]
      : [copy[1], copy[3], copy[0], copy[2]];
  }
  return [...copy.slice(1), copy[0]];
}

const STEP_EXPLANATIONS: Record<string, string> = {
  'Manifiesto de carga': '1.° Acredita legalmente la operación y qué carga llevas.',
  'Tarjeta de emergencia': '2.° Guía de reacción inmediata en cabina si ocurre un accidente.',
  'HDS del producto': '3.° Detalle químico completo, primeros auxilios y manejo seguro.',
  'Licencia MP y SOAT': '4.° Documentos de habilitación del conductor y del vehículo.',
  '5.1 comburente': '1.° Sustancias que aportan oxígeno y avivan el fuego.',
  '5.2 peroxido organico': '2.° Productos térmicamente inestables que pueden descomponerse rápido.',
  '6.1 toxica': '3.° Sustancias venenosas por inhalación, ingestión o contacto.',
  '6.2 infecciosa': '4.° Materiales biológicos con riesgo de contagio o enfermedad.',
};

const GAS_DIVISION_LABELS: Record<string, string> = {
  '2.1': '2.1 Inflamable',
  '2.2': '2.2 No inflamable / Criogénico',
  '2.3': '2.3 Tóxico',
};

function InteractiveModuleGame({
  moduleId,
  lessonId,
  game,
}: {
  moduleId: number;
  lessonId: number;
  game: SequenceGameData;
}) {
  const [showHelper, setShowHelper] = useState(false);

  // State for "sort" (Modules 1 & 7)
  const mixedSteps = useMemo(
    () => mixStepsDeterministically(game.steps || [], moduleId + lessonId),
    [game.steps, lessonId, moduleId]
  );
  const [pickedOrder, setPickedOrder] = useState<string[]>([]);

  // State for "identify" (Modules 2, 6, 10)
  const [revealedItems, setRevealedItems] = useState<number[]>([]);

  // State for "truefalse" (Modules 3, 5, 8, 9)
  const [tfAnswers, setTfAnswers] = useState<Record<number, boolean>>({});

  // State for "matchcolor" (Module 4)
  const [gasAnswers, setGasAnswers] = useState<Record<number, string>>({});

  useEffect(() => {
    setShowHelper(false);
    setPickedOrder([]);
    setRevealedItems([]);
    setTfAnswers({});
    setGasAnswers({});
  }, [lessonId, moduleId]);

  // 1. SORT ACTIVITY (Tap in order 1..N)
  if (game.steps && game.steps.length > 0) {
    const targetSteps = game.steps;
    const isComplete = pickedOrder.length === targetSteps.length;
    const isAllCorrect =
      isComplete && pickedOrder.every((step, idx) => step === targetSteps[idx]);

    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-[#ECFDF5]/80 p-5 dark:border-slate-800 dark:bg-transparent dark:p-0 dark:pt-6 dark:rounded-none dark:border-0 dark:border-t">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#047857] dark:text-orange-400">
              Actividad práctica del módulo · Ordena paso a paso
            </p>
            <h3 className="mt-1 text-base font-bold text-[#064E3B] dark:text-slate-50">
              {game.prompt}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowHelper((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#047857] hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-500 dark:text-orange-400" />
            <span>{showHelper ? 'Ocultar ayuda' : 'Ver ayuda con la respuesta'}</span>
          </button>
        </div>

        <div className="rounded-xl border border-emerald-200/90 bg-white px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1220] dark:text-slate-300">
          <strong className="text-[#047857] dark:text-slate-200">¿Para qué sirve?</strong> Practica el orden de prioridad real en vía sin arriesgar
          puntos de tu examen.{' '}
          <strong className="text-[#0F2D5C] dark:text-slate-200">Cómo hacerlo:</strong> Toca abajo las tarjetas en el orden correcto (del 1 al{' '}
          {targetSteps.length}).
        </div>

        {showHelper && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs dark:border-amber-500/30 dark:bg-amber-500/10">
            <p className="font-bold text-amber-950 dark:text-amber-200">
              Guía de estudio (orden sugerido y por qué):
            </p>
            <ol className="mt-2 space-y-1.5 text-amber-900 dark:text-amber-100">
              {targetSteps.map((st, idx) => (
                <li key={st}>
                  <strong>
                    {idx + 1}. {st}
                  </strong>
                  {STEP_EXPLANATIONS[st] ? ` — ${STEP_EXPLANATIONS[st].slice(4)}` : ''}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Option pool */}
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            Toca los elementos en orden ({pickedOrder.length} de {targetSteps.length} elegidos):
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {mixedSteps.map((step) => {
              const orderNum = pickedOrder.indexOf(step) + 1;
              const alreadyPicked = orderNum > 0;
              return (
                <button
                  key={step}
                  type="button"
                  disabled={alreadyPicked}
                  onClick={() => setPickedOrder((prev) => [...prev, step])}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                    alreadyPicked
                      ? 'border-orange-300 bg-orange-50 text-orange-950 dark:border-orange-500/50 dark:bg-orange-500/15 dark:text-orange-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-100 dark:hover:border-slate-500'
                  }`}
                >
                  <span>{step}</span>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold tabular-nums ${
                      alreadyPicked
                        ? 'bg-[#0F2D5C] text-white dark:bg-orange-600'
                        : 'border border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-[#0F1624]'
                    }`}
                  >
                    {alreadyPicked ? orderNum : '?'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Sequence Preview & Undo / Reset */}
        {pickedOrder.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0B1220]">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <span>Tu orden:</span>
              {pickedOrder.map((st, idx) => (
                <span
                  key={st}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 dark:border-slate-700 dark:bg-[#151E30]"
                >
                  <span className="font-mono text-orange-600 dark:text-orange-400">{idx + 1}.</span>
                  <span>{st}</span>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPickedOrder((prev) => prev.slice(0, -1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Quitar último</span>
              </button>
              <button
                type="button"
                onClick={() => setPickedOrder([])}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
            </div>
          </div>
        )}

        {isComplete && (
          <div
            className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs leading-relaxed ${
              isAllCorrect
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                : 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200'
            }`}
          >
            {isAllCorrect ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            )}
            <div>
              <p className="font-bold">
                {isAllCorrect
                  ? '¡Muy bien! Ordenaste la secuencia correctamente.'
                  : 'Casi lo logras: ese no es el orden de prioridad recomendado.'}
              </p>
              <p className="mt-0.5">
                {isAllCorrect
                  ? 'Ya tienes claro qué revisar primero en ruta.'
                  : 'Pulsa «Reiniciar» para intentar de nuevo o «Ver ayuda con la respuesta» arriba.'}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. IDENTIFY ACTIVITY (Tap to evaluate correct vs mistake)
  if (game.items && game.items.length > 0) {
    const items = game.items;
    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-[#ECFDF5]/80 p-5 dark:border-slate-800 dark:bg-transparent dark:p-0 dark:pt-6 dark:rounded-none dark:border-0 dark:border-t">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#047857] dark:text-orange-400">
              Actividad práctica del módulo · Identifica lo correcto
            </p>
            <h3 className="mt-1 text-base font-bold text-[#064E3B] dark:text-slate-50">
              {game.prompt}
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              setRevealedItems((prev) =>
                prev.length === items.length ? [] : items.map((_, idx) => idx)
              )
            }
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#047857] hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-500 dark:text-orange-400" />
            <span>
              {revealedItems.length === items.length
                ? 'Ocultar respuestas'
                : 'Ver explicación de todas'}
            </span>
          </button>
        </div>

        <div className="rounded-xl border border-emerald-200/90 bg-white px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1220] dark:text-slate-300">
          <strong className="text-[#047857] dark:text-slate-200">¿Para qué sirve?</strong> Aprende a distinguir en campo lo que SÍ es obligatorio
          de lo que es un error peligroso. <strong className="text-[#0F2D5C] dark:text-slate-200">Cómo hacerlo:</strong> Toca cada tarjeta para
          descubrir si aplica o no y leer el porqué.
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {items.map((item, i) => {
            const revealed = revealedItems.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() =>
                  setRevealedItems((prev) =>
                    prev.includes(i) ? prev : [...prev, i]
                  )
                }
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                  !revealed
                    ? 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:hover:border-slate-500'
                    : item.correct
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-100'
                      : 'border-red-300 bg-red-50 text-red-950 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {item.text}
                  </span>
                  {revealed ? (
                    item.correct ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        Sí aplica
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-red-700 dark:text-red-400">
                        <XCircle className="h-4 w-4" />
                        Error
                      </span>
                    )
                  ) : (
                    <span className="shrink-0 text-xs font-semibold text-orange-600 dark:text-orange-400">
                      Tocar para ver
                    </span>
                  )}
                </div>
                {revealed && (
                  <p className="mt-2 text-xs leading-relaxed opacity-90">{item.explanation}</p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. TRUE / FALSE ACTIVITY (Modules 3, 5, 8, 9)
  if (game.statements && game.statements.length > 0) {
    const statements = game.statements;
    const answeredCount = Object.keys(tfAnswers).length;
    const correctCount = statements.filter((s, idx) => tfAnswers[idx] === s.correct).length;

    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-[#ECFDF5]/80 p-5 dark:border-slate-800 dark:bg-transparent dark:p-0 dark:pt-6 dark:rounded-none dark:border-0 dark:border-t">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#047857] dark:text-orange-400">
              Actividad práctica del módulo · Verdadero o Falso
            </p>
            <h3 className="mt-1 text-base font-bold text-[#064E3B] dark:text-slate-50">
              {game.prompt}
            </h3>
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setTfAnswers({})}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#047857] hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reiniciar ({correctCount}/{statements.length})</span>
            </button>
          )}
        </div>

        <div className="rounded-xl border border-emerald-200/90 bg-white px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1220] dark:text-slate-300">
          <strong className="text-[#047857] dark:text-slate-200">¿Para qué sirve?</strong> Comprueba los datos clave que suelen salir en el examen
          del módulo. <strong className="text-[#0F2D5C] dark:text-slate-200">Cómo hacerlo:</strong> En cada afirmación toca{' '}
          <strong>Verdadero</strong> o <strong>Falso</strong>.
        </div>

        <div className="space-y-3">
          {statements.map((st, idx) => {
            const chosen = tfAnswers[idx];
            const isAnswered = chosen !== undefined;
            const isRight = isAnswered && chosen === st.correct;

            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#0B1220]"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {idx + 1}. {st.text}
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    {[
                      { val: true, label: 'Verdadero' },
                      { val: false, label: 'Falso' },
                    ].map((btn) => {
                      const pickedThis = chosen === btn.val;
                      let cls =
                        'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200';
                      if (isAnswered && pickedThis) {
                        cls =
                          btn.val === st.correct
                            ? 'border-emerald-500 bg-emerald-600 text-white'
                            : 'border-red-500 bg-red-600 text-white';
                      } else if (isAnswered && btn.val === st.correct) {
                        cls =
                          'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-200';
                      }
                      return (
                        <button
                          key={btn.label}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => setTfAnswers((prev) => ({ ...prev, [idx]: btn.val }))}
                          className={`whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${cls}`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {isAnswered && (
                  <p
                    className={`mt-2.5 text-xs font-medium ${
                      isRight
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {isRight ? '✓ Correcto: ' : `✕ La respuesta correcta es ${st.correct ? 'Verdadero' : 'Falso'}: `}
                    {st.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. MATCHCOLOR ACTIVITY (Module 4 — Gases)
  if (game.pairs && game.pairs.length > 0 && game.colors && game.colors.length > 0) {
    const pairs = game.pairs;
    const divisions = game.colors;
    const answeredCount = Object.keys(gasAnswers).length;

    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-[#ECFDF5]/80 p-5 dark:border-slate-800 dark:bg-transparent dark:p-0 dark:pt-6 dark:rounded-none dark:border-0 dark:border-t">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#047857] dark:text-orange-400">
              Actividad práctica del módulo · Clasifica cada gas
            </p>
            <h3 className="mt-1 text-base font-bold text-[#064E3B] dark:text-slate-50">
              {game.prompt}
            </h3>
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setGasAnswers({})}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#047857] hover:bg-emerald-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reiniciar</span>
            </button>
          )}
        </div>

        <div className="rounded-xl border border-emerald-200/90 bg-white px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1220] dark:text-slate-300">
          <strong className="text-[#047857] dark:text-slate-200">¿Para qué sirve?</strong> Reconocer rápido en ruta qué tipo de gas transportas
          (<strong>2.1 Inflamable</strong>, <strong>2.2 No inflamable / Criogénico</strong> o{' '}
          <strong>2.3 Tóxico</strong>). <strong className="text-[#0F2D5C] dark:text-slate-200">Cómo hacerlo:</strong> Toca la división correcta en
          cada fila.
        </div>

        <div className="space-y-3">
          {pairs.map((pair, idx) => {
            const chosen = gasAnswers[idx];
            const isAnswered = chosen !== undefined;
            const isRight = isAnswered && chosen === pair.color;

            return (
              <div
                key={idx}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#0B1220] md:flex-row md:items-center"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                    {pair.situation}
                  </p>
                  {isAnswered && (
                    <p
                      className={`mt-1 text-xs font-medium ${
                        isRight
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {isRight
                        ? `✓ Correcto: pertenece a la división ${GAS_DIVISION_LABELS[pair.color] || pair.color}.`
                        : `✕ Pertenece a la división ${GAS_DIVISION_LABELS[pair.color] || pair.color}.`}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {divisions.map((divCode) => {
                    const pickedThis = chosen === divCode;
                    let cls =
                      'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200';
                    if (isAnswered && pickedThis) {
                      cls =
                        divCode === pair.color
                          ? 'border-emerald-500 bg-emerald-600 text-white'
                          : 'border-red-500 bg-red-600 text-white';
                    } else if (isAnswered && divCode === pair.color) {
                      cls =
                        'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-200';
                    }
                    return (
                      <button
                        key={divCode}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => setGasAnswers((prev) => ({ ...prev, [idx]: divCode }))}
                        className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${cls}`}
                      >
                        {GAS_DIVISION_LABELS[divCode] || divCode}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}

export function LessonPracticeSection({
  moduleId,
  lessonId,
  activity,
}: LessonPracticeSectionProps) {
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [scenarioChoice, setScenarioChoice] = useState<number | null>(null);

  useEffect(() => {
    setQuizIndex(0);
    setSelectedOption(null);
    setScenarioChoice(null);
  }, [lessonId, moduleId]);

  const currentQuiz = activity.quiz[quizIndex];
  const hasNextQuiz = quizIndex + 1 < activity.quiz.length;

  return (
    <section
      data-narrate
      data-narrate-text={`Práctica rápida del Módulo ${moduleId}. Es un repaso sin nota para reforzar lo aprendido antes del examen: incluye preguntas de repaso, un caso en carretera y una actividad práctica interactiva.`}
      className="mt-10 overflow-hidden rounded-2xl border border-blue-200/90 bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none"
    >
      <div className="h-1.5 w-full bg-gradient-to-r from-[#1D4ED8] via-[#EA580C] to-[#059669] dark:hidden" />
      <div className="space-y-6 p-6 sm:p-8">
      {/* Clear Orientation Header */}
      <div className="border-b border-blue-100 pb-4 dark:border-slate-800">
        <p className="text-xs font-bold text-[#EA580C] dark:text-orange-400">
          Práctica rápida del Módulo {moduleId} · Repaso sin calificación
        </p>
        <h2 className="mt-1 font-display text-xl font-bold text-[#0B1F3F] dark:text-slate-50">
          Comprobación y caso en carretera
        </h2>
        <p className="mt-2 flex items-start gap-2 rounded-xl border border-blue-200 bg-[#EEF5FF] px-3.5 py-2.5 text-xs leading-relaxed text-[#0F2D5C] dark:border-slate-800 dark:bg-[#0B1220] dark:text-slate-300">
          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-orange-400" />
          <span>
            Esta zona es solo para practicar y reforzar lo que leíste: puedes intentar todas las
            veces que quieras sin perder puntos ni bloquear tu avance.
          </span>
        </p>
      </div>

      {/* 1. Mini Quiz with obvious Next button */}
      {currentQuiz && (
        <div className="rounded-xl border border-blue-200/90 bg-[#F4F8FF] p-5 dark:border-0 dark:bg-transparent dark:p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-bold text-[#1D4ED8] dark:text-slate-200">
              1. Pregunta de repaso {quizIndex + 1} de {activity.quiz.length} — Toca una opción:
            </span>
            <div className="flex gap-1.5">
              {activity.quiz.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setQuizIndex(i);
                    setSelectedOption(null);
                  }}
                  aria-label={`Ir a pregunta ${i + 1}`}
                  className={`h-7 w-7 rounded-md font-mono text-xs font-semibold transition-colors ${
                    i === quizIndex
                      ? 'bg-[#1D4ED8] text-white dark:bg-orange-600'
                      : 'border border-blue-200 bg-white text-[#0F2D5C] hover:bg-blue-100 dark:border-0 dark:bg-[#151E30] dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-50">
            {currentQuiz.text}
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2.5">
            {currentQuiz.options.map((opt, idx) => {
              const answered = selectedOption !== null;
              const isCorrect = idx === currentQuiz.correct;
              const isPicked = idx === selectedOption;
              let btnStyle =
                'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:border-slate-500';
              if (answered) {
                if (isCorrect)
                  btnStyle =
                    'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/60 dark:bg-emerald-500/15 dark:text-emerald-200';
                else if (isPicked)
                  btnStyle =
                    'border-red-400 bg-red-50 text-red-950 dark:border-red-500/60 dark:bg-red-500/15 dark:text-red-200';
                else
                  btnStyle =
                    'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => setSelectedOption(idx)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {answered && isCorrect && (
                    <span className="shrink-0 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      Correcta
                    </span>
                  )}
                  {answered && isPicked && !isCorrect && (
                    <span className="shrink-0 text-xs font-bold text-red-700 dark:text-red-400">
                      Incorrecta
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="mt-3 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-[#151E30] sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <strong>Explicación:</strong> {currentQuiz.explanation || 'Repasa este concepto antes del examen.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuizIndex(hasNextQuiz ? quizIndex + 1 : 0);
                  setSelectedOption(null);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F2D5C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
              >
                <span>{hasNextQuiz ? 'Siguiente pregunta' : 'Volver a la pregunta 1'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* 2. Road Scenario */}
      {activity.scenario && (
        <div className="rounded-xl border border-amber-200/90 bg-[#FFF8EB] p-5 dark:rounded-none dark:border-0 dark:border-t dark:border-slate-800 dark:bg-transparent dark:p-0 dark:pt-6">
          <div className="flex items-center gap-2 text-xs font-bold text-[#B45309] dark:text-orange-400">
            <AlertTriangle className="h-4 w-4 text-[#EA580C] dark:text-orange-400" />
            <span>2. Caso real en carretera — Imagina que vas conduciendo y pasa esto:</span>
          </div>
          <p className="mt-2 text-base font-semibold text-[#0B1F3F] dark:text-slate-50">
            {activity.scenario.text}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5">
            {activity.scenario.options.map((opt, idx) => {
              const answered = scenarioChoice !== null;
              const isBest = opt.points > 0;
              const isPicked = idx === scenarioChoice;
              let style =
                'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:border-slate-500';
              if (answered) {
                if (isBest)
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
                  onClick={() => setScenarioChoice(idx)}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${style}`}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
          {scenarioChoice !== null && activity.scenario.options[scenarioChoice] && (
            <div
              className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs font-medium ${
                activity.scenario.options[scenarioChoice].points > 0
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'bg-amber-50 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200'
              }`}
            >
              <span>{activity.scenario.options[scenarioChoice].result}</span>
              <button
                type="button"
                onClick={() => setScenarioChoice(null)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-current/20 px-2.5 py-1 text-xs font-semibold hover:opacity-80"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Probar otra opción</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. Interactive Module Activity (all 4 types supported!) */}
      {activity.game && (
        <InteractiveModuleGame moduleId={moduleId} lessonId={lessonId} game={activity.game} />
      )}
      </div>
    </section>
  );
}
