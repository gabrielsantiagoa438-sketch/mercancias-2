import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  HelpCircle,
  Info,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useState } from 'react';

/* 1. Interactive Course Renewal & Validity Simulator (Res. 20243040051775) */
type CertStatus = 'nuevo' | 'vigente' | 'vencido_reciente' | 'vencido_mas_6';

const CERT_SCENARIOS: Record<
  CertStatus,
  {
    label: string;
    short: string;
    course: string;
    hours: string;
    canDrive: boolean;
    rule: string;
    note: string;
  }
> = {
  nuevo: {
    label: 'Primera vez',
    short: 'Nunca he realizado el curso',
    course: 'Curso básico inicial obligatorio',
    hours: '60 horas',
    canDrive: false,
    rule: 'Vigencia de 2 años desde su expedición.',
    note: 'Una vez aprobado, el centro formador debe cargar el certificado en SISCONMP dentro de las 24 horas hábiles siguientes.',
  },
  vigente: {
    label: 'Certificado vigente',
    short: 'Próximo a cumplir 2 años o renovación anual',
    course: 'Curso de actualización',
    hours: '20 horas',
    canDrive: true,
    rule: 'Después de la primera actualización, debe acreditarse anualmente.',
    note: 'Puedes continuar operando mientras el certificado esté vigente, programando tu actualización antes del vencimiento.',
  },
  vencido_reciente: {
    label: 'Vencido (< 6 meses)',
    short: 'Venció hace menos de 6 meses',
    course: 'Curso de actualización',
    hours: '20 horas',
    canDrive: false,
    rule: 'Aún estás dentro del margen de 6 meses para actualizar.',
    note: 'Atención: este plazo NO autoriza a transportar mercancías peligrosas con el certificado vencido; primero debes aprobar las 20 horas.',
  },
  vencido_mas_6: {
    label: 'Vencido (≥ 6 meses)',
    short: 'Pasaron 6 meses o más desde el vencimiento',
    course: 'Reinicio: curso inicial completo',
    hours: '60 horas',
    canDrive: false,
    rule: 'Al superar los 6 meses sin actualizar, se pierde la opción de actualización corta.',
    note: 'Debes cursar nuevamente las 60 horas completas para quedar habilitado en el SISCONMP.',
  },
};

export function CourseValiditySimulator() {
  const [selected, setSelected] = useState<CertStatus>('nuevo');
  const info = CERT_SCENARIOS[selected];

  return (
    <div
      data-narrate
      data-narrate-text={`Simulador de vigencia del curso según Resolución 20243040051775 de 2024. Escenario seleccionado: ${info.label}. Debes realizar ${info.course} de ${info.hours}. ${info.rule} ${info.note}`}
      className="rounded-2xl border border-blue-200/90 bg-[#EEF5FF] p-5 dark:border-slate-800 dark:bg-[#0B1220] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/80 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-bold text-[#1D4ED8] dark:text-orange-400">
            Herramienta interactiva · Resolución 20243040051775 de 2024
          </p>
          <h3 className="mt-0.5 font-display text-base font-bold text-[#0B1F3F] dark:text-slate-50">
            Calculadora rápida: ¿qué curso me corresponde hoy?
          </h3>
        </div>
        <Clock className="h-5 w-5 text-[#1D4ED8] dark:text-slate-500" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(CERT_SCENARIOS) as CertStatus[]).map((key) => {
          const active = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                active
                  ? 'border-[#1D4ED8] bg-gradient-to-r from-[#0F2D5C] to-[#1D4ED8] text-white shadow-sm dark:border-orange-500 dark:bg-none dark:bg-orange-600 dark:shadow-none'
                  : 'border-blue-200 bg-white text-slate-700 hover:border-blue-300 dark:border-slate-800 dark:bg-[#151E30] dark:text-slate-200 dark:hover:border-slate-700'
              }`}
            >
              <p className="text-xs font-bold">{CERT_SCENARIOS[key].label}</p>
              <p
                className={`mt-0.5 text-[11px] leading-snug ${
                  active ? 'text-slate-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {CERT_SCENARIOS[key].short}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1624] md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Curso requerido</p>
          <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-slate-50">
            {info.course}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold tabular-nums text-orange-600 dark:text-orange-400">
            <span>Duración mínima: {info.hours}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                info.canDrive
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }
            >
              {info.canDrive ? 'Autorizado para operar' : 'No autorizado hasta aprobar'}
            </span>
          </div>
        </div>
        <div className="border-t border-slate-100 pt-3 dark:border-slate-800 md:col-span-7 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{info.rule}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {info.note}
          </p>
        </div>
      </div>
    </div>
  );
}

/* 2. Visual Comparator: Rombo de Transporte (NTC 1692) vs Pictograma SGA (Dec. 1496) */
export function TransportVsSgaComparator() {
  const [focus, setFocus] = useState<'transporte' | 'sga'>('transporte');

  return (
    <div
      data-narrate
      data-narrate-text={
        focus === 'transporte'
          ? 'Rótulo de transporte según NTC 1692 y Decreto 1079: el rombo de peligro identifica la clase o división de riesgo en el vehículo y embalaje, acompañado del panel naranja con el número ONU de cuatro cifras.'
          : 'Pictograma del Sistema Globalmente Armonizado SGA según Decreto 1496 y Resolución 0773: se usa en etiquetas de envases en el lugar de trabajo, con rombo de borde rojo y fondo blanco, junto a códigos H de peligro y P de prudencia.'
      }
      className="rounded-2xl border border-orange-200/90 bg-[#FFF5EB] p-5 dark:border-slate-800 dark:bg-[#0B1220] sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-orange-200/80 pb-4 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold text-[#C2410C] dark:text-orange-400">
            Diferencia clave en vía y bodega
          </p>
          <h3 className="mt-0.5 font-display text-base font-bold text-[#0B1F3F] dark:text-slate-50">
            Rótulo de transporte (NTC 1692) vs. Pictograma SGA (Res. 0773)
          </h3>
        </div>

        <div className="inline-flex shrink-0 rounded-lg bg-orange-200/60 p-1 dark:bg-[#151E30]">
          <button
            type="button"
            onClick={() => setFocus('transporte')}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              focus === 'transporte'
                ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            En carretera (ONU / NTC 1692)
          </button>
          <button
            type="button"
            onClick={() => setFocus('sga')}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              focus === 'sga'
                ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            En trabajo (SGA)
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Visual Vector Illustration */}
        <div className="flex items-center justify-center gap-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F1624] md:col-span-5">
          {focus === 'transporte' ? (
            <div className="flex items-center gap-5">
              {/* Hazard Diamond Class 3 */}
              <div className="flex flex-col items-center">
                <svg viewBox="0 0 100 100" className="h-24 w-24" aria-label="Rombo Clase 3">
                  <polygon
                    points="50,4 96,50 50,96 4,50"
                    fill="#DC2626"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                  />
                  <polygon
                    points="50,9 91,50 50,91 9,50"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M50 24 C45 34, 39 39, 43 49 C46 43, 50 40, 52 34 C57 42, 60 47, 54 57 C62 53, 64 42, 57 32 C56 30, 52 26, 50 24 Z"
                    fill="#FFFFFF"
                  />
                  <line x1="33" y1="62" x2="67" y2="62" stroke="#FFFFFF" strokeWidth="2.5" />
                  <text
                    x="50"
                    y="82"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="16"
                    fontWeight="800"
                    fontFamily="monospace"
                  >
                    3
                  </text>
                </svg>
                <span className="mt-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Rombo de clase
                </span>
              </div>

              {/* UN Orange Panel */}
              <div className="flex flex-col items-center">
                <div className="flex h-20 w-24 flex-col items-center justify-center rounded border-4 border-slate-900 bg-orange-500 font-mono text-slate-950">
                  <span className="text-[10px] font-bold tracking-wider">ONU</span>
                  <span className="text-2xl font-extrabold leading-none">1203</span>
                </div>
                <span className="mt-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Placa 4 cifras
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              {/* GHS Pictogram */}
              <div className="flex flex-col items-center">
                <svg viewBox="0 0 100 100" className="h-24 w-24" aria-label="Pictograma SGA">
                  <polygon
                    points="50,6 94,50 50,94 6,50"
                    fill="#FFFFFF"
                    stroke="#DC2626"
                    strokeWidth="7"
                  />
                  <path
                    d="M50 26 C45 37, 39 42, 43 54 C46 47, 50 44, 52 38 C57 46, 60 52, 54 63 C62 59, 65 46, 58 35 C56 32, 52 28, 50 26 Z"
                    fill="#0F172A"
                  />
                  <line x1="32" y1="68" x2="68" y2="68" stroke="#0F172A" strokeWidth="3" />
                </svg>
                <span className="mt-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Pictograma SGA
                </span>
              </div>
              <div className="space-y-1.5 text-left text-xs">
                <p className="font-bold text-red-600 dark:text-red-400">PELIGRO</p>
                <p className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  H225 · Líquido inflamable
                </p>
                <p className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  P210 · Mantener lejos de calor
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Comparison Explanation */}
        <div className="space-y-2.5 md:col-span-7">
          {focus === 'transporte' ? (
            <>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
                <Truck className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span>Comunicación de peligro en carretera (NTC 1692 · Dec. 1079)</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                <li>
                  • <strong>Rombo de peligro:</strong> Indica la clase o división de riesgo (1 a 9) y
                  lleva el número de clase en la esquina inferior.
                </li>
                <li>
                  • <strong>Número ONU / UN (4 cifras):</strong> Identifica la sustancia o mezcla
                  específica para respuesta en emergencias (ej. <span className="font-mono">1203</span>{' '}
                  gasolina, <span className="font-mono">1075</span> GLP).
                </li>
                <li>
                  • <strong>Uso obligatorio:</strong> En vehículos, cisternas, bultos de transporte y
                  respaldado por la <strong>Tarjeta de Emergencia (NTC 4532)</strong>.
                </li>
              </ul>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
                <ShieldCheck className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span>Comunicación de peligro laboral (SGA · Dec. 1496 y Res. 0773)</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                <li>
                  • <strong>Pictograma SGA:</strong> Siempre tiene borde rojo sobre fondo blanco, sin
                  número de clase de transporte abajo.
                </li>
                <li>
                  • <strong>Frases H y P:</strong> Códigos <strong>H</strong> (indicaciones de peligro)
                  y códigos <strong>P</strong> (consejos de prudencia) junto a la palabra{' '}
                  <em>Peligro</em> o <em>Atención</em>.
                </li>
                <li>
                  • <strong>Uso obligatorio:</strong> En envases primarios, trasvases y bodegas,
                  acompañado por la <strong>FDS de 16 secciones</strong>.
                </li>
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* 3. Interactive Pre-Dispatch or Enterprise Checklist */
interface InteractiveChecklistProps {
  title: string;
  subtitle: string;
  items: { label: string; detail?: string }[];
}

export function InteractiveChecklist({ title, subtitle, items }: InteractiveChecklistProps) {
  const [checked, setChecked] = useState<number[]>([]);

  const toggle = (idx: number) => {
    setChecked((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  const allDone = items.length > 0 && checked.length === items.length;

  return (
    <div
      data-narrate
      data-narrate-text={`${title}. ${subtitle}. Puntos de verificación: ${items
        .map((i) => (i.detail ? `${i.label}: ${i.detail}` : i.label))
        .join('. ')}`}
      className="rounded-2xl border border-emerald-200/90 bg-[#ECFDF5] p-5 dark:border-slate-800 dark:bg-[#0B1220] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/80 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-bold text-[#047857] dark:text-orange-400">{subtitle}</p>
          <h3 className="mt-0.5 font-display text-base font-bold text-[#064E3B] dark:text-slate-50">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold tabular-nums text-[#047857] dark:text-slate-300">
            {checked.length}/{items.length} verificados
          </span>
          {checked.length > 0 && (
            <button
              type="button"
              onClick={() => setChecked([])}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Limpiar</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5">
        {items.map((item, idx) => {
          const isChecked = checked.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggle(idx)}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                isChecked
                  ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-500/50 dark:bg-emerald-500/10'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F1624] dark:hover:border-slate-700'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  isChecked
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-[#151E30]'
                }`}
              >
                {isChecked && <Check className="h-3.5 w-3.5" />}
              </span>
              <div>
                <p
                  className={`text-sm font-semibold ${
                    isChecked
                      ? 'text-emerald-950 dark:text-emerald-200'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {item.label}
                </p>
                {item.detail && (
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.detail}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {allDone && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Lista completa verificada. Cumples con todos los puntos de control requeridos.</span>
        </div>
      )}
    </div>
  );
}

/* 4. Interactive SGA Label Anatomy + 16-Section FDS Map */
const LABEL_PARTS = [
  {
    id: 'identificador',
    title: 'Identificador del producto y proveedor',
    desc: 'Nombre técnico/comercial exacto que coincide con la FDS, más nombre, dirección y teléfono del fabricante o importador.',
  },
  {
    id: 'pictogramas',
    title: 'Pictogramas SGA (borde rojo)',
    desc: 'Símbolos gráficos que alertan visualmente sobre peligros físicos, a la salud o al ambiente según clasificación real del producto.',
  },
  {
    id: 'advertencia',
    title: 'Palabra de advertencia',
    desc: '"Peligro" para categorías más graves o "Atención" para categorías menos graves. Nunca aparecen ambas juntas.',
  },
  {
    id: 'codigos_h',
    title: 'Indicaciones de peligro (Códigos H)',
    desc: 'Describen la naturaleza del peligro (ej. H225: líquido y vapores muy inflamables; H315: provoca irritación cutánea).',
  },
  {
    id: 'codigos_p',
    title: 'Consejos de prudencia (Códigos P)',
    desc: 'Indican medidas recomendadas de prevención, respuesta, almacenamiento y eliminación segura, incluso en trasvases.',
  },
];

const FDS_HIGHLIGHT_SECTIONS: { num: number; name: string; focus: boolean; why: string }[] = [
  { num: 1, name: 'Identificación', focus: false, why: 'Datos del producto y fabricante.' },
  { num: 2, name: 'Peligros', focus: true, why: 'Clasificación SGA, pictogramas, frases H y P.' },
  { num: 3, name: 'Composición', focus: false, why: 'Ingredientes y números CAS.' },
  { num: 4, name: 'Primeros auxilios', focus: true, why: 'Acciones inmediatas por inhalación, piel u ojos.' },
  { num: 5, name: 'Incendio', focus: true, why: 'Medios de extinción adecuados y prohibidos.' },
  { num: 6, name: 'Vertido accidental', focus: true, why: 'Contención de derrames y limpieza segura.' },
  { num: 7, name: 'Manipulación y almacén', focus: true, why: 'Condiciones seguras e incompatibilidades.' },
  { num: 8, name: 'Control y EPP', focus: true, why: 'Límites de exposición y protección personal.' },
  { num: 9, name: 'Propiedades físicas', focus: false, why: 'Punto de inflamación, pH, densidad.' },
  { num: 10, name: 'Estabilidad y reactividad', focus: false, why: 'Reacciones peligrosas y materiales a evitar.' },
  { num: 11, name: 'Toxicología', focus: false, why: 'Efectos agudos y crónicos.' },
  { num: 12, name: 'Ecología', focus: false, why: 'Impacto acuático y persistencia.' },
  { num: 13, name: 'Eliminación', focus: false, why: 'Disposición final del residuo y envases.' },
  { num: 14, name: 'Transporte', focus: true, why: 'Número ONU, clase de riesgo, grupo de embalaje.' },
  { num: 15, name: 'Reglamentación', focus: false, why: 'Normas nacionales e internacionales aplicables.' },
  { num: 16, name: 'Otra información', focus: false, why: 'Fecha de elaboración y revisión.' },
];

export function SgaLabelAndFdsExplorer() {
  const [activePart, setActivePart] = useState(LABEL_PARTS[0].id);
  const [activeFds, setActiveFds] = useState<number>(14);

  const selectedPart = LABEL_PARTS.find((p) => p.id === activePart) || LABEL_PARTS[0];
  const selectedFds =
    FDS_HIGHLIGHT_SECTIONS.find((s) => s.num === activeFds) || FDS_HIGHLIGHT_SECTIONS[13];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Interactive Label Explorer */}
      <div
        data-narrate
        data-narrate-text={`Anatomía interactiva de una etiqueta SGA. Elemento seleccionado: ${selectedPart.title}. ${selectedPart.desc}`}
        className="rounded-2xl border border-blue-200/90 bg-[#EEF5FF] p-5 dark:border-slate-800 dark:bg-[#0B1220]"
      >
        <p className="text-xs font-bold text-[#1D4ED8] dark:text-orange-400">
          Explorador interactivo 1 · Etiqueta SGA
        </p>
        <h3 className="mt-0.5 font-display text-base font-bold text-[#0B1F3F] dark:text-slate-50">
          Toca cada parte de la etiqueta
        </h3>

        <div className="mt-4 flex flex-wrap gap-2">
          {LABEL_PARTS.map((part) => {
            const active = part.id === activePart;
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => setActivePart(part.id)}
                className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white dark:border-orange-500 dark:bg-orange-600'
                    : 'border-blue-200 bg-white text-slate-700 hover:border-blue-300 dark:border-slate-800 dark:bg-[#151E30] dark:text-slate-300'
                }`}
              >
                {part.title.split(' (')[0]}
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-blue-200/70 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1624]">
          <p className="text-sm font-bold text-slate-900 dark:text-slate-50">{selectedPart.title}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {selectedPart.desc}
          </p>
        </div>
      </div>

      {/* Interactive 16-Section FDS Map */}
      <div
        data-narrate
        data-narrate-text={`Mapa de las 16 secciones de la Ficha de Datos de Seguridad FDS. Sección ${selectedFds.num}: ${selectedFds.name}. ${selectedFds.why}`}
        className="rounded-2xl border border-orange-200/90 bg-[#FFF5EB] p-5 dark:border-slate-800 dark:bg-[#0B1220]"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#C2410C] dark:text-orange-400">
              Explorador interactivo 2 · FDS (Resolución 0773)
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold text-[#0B1F3F] dark:text-slate-50">
              Las 16 secciones (clave resaltadas: 2, 4, 5, 6, 7, 8, 14)
            </h3>
          </div>
          <FileCheck2 className="h-5 w-5 shrink-0 text-[#EA580C] dark:text-slate-400" />
        </div>

        <div className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
          {FDS_HIGHLIGHT_SECTIONS.map((sec) => {
            const active = sec.num === activeFds;
            return (
              <button
                key={sec.num}
                type="button"
                onClick={() => setActiveFds(sec.num)}
                className={`rounded-lg border py-2 font-mono text-xs font-bold tabular-nums transition-colors ${
                  active
                    ? 'border-[#0F2D5C] bg-[#0F2D5C] text-white dark:border-orange-500 dark:bg-orange-600'
                    : sec.focus
                      ? 'border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#151E30] dark:text-slate-400'
                }`}
              >
                {sec.num}
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1624]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
              Sección {selectedFds.num} · {selectedFds.name}
            </p>
            {selectedFds.focus && (
              <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                Prioritaria en capacitación
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{selectedFds.why}</p>
        </div>
      </div>
    </div>
  );
}

/* 5. Mini-Reto Normativo (Tab-specific comprehension check) */
interface QuizItem {
  question: string;
  options: string[];
  correct: number;
  feedback: string;
}

const TRANSPORTE_QUIZ: QuizItem[] = [
  {
    question:
      'Un conductor dejó vencer su certificado obligatorio hace 7 meses y no ha realizado actualización. Según la Resolución 20243040051775 de 2024, ¿qué debe hacer?',
    options: [
      'Tomar el curso de actualización de 20 horas',
      'Repetir el curso básico inicial completo de 60 horas',
      'Puede transportar mientras programa la renovación dentro del año',
    ],
    correct: 1,
    feedback:
      'Correcto: si pasan seis meses desde el vencimiento sin actualizar, debe repetirse el curso inicial completo de 60 horas, y en ningún caso puede transportar con el certificado vencido.',
  },
  {
    question:
      '¿Qué norma compila hoy las reglas específicas del transporte terrestre automotor de mercancías peligrosas por carretera (antes Decreto 1609 de 2002)?',
    options: [
      'Decreto 1079 de 2015, sección 2.2.1.7.8',
      'Decreto 1072 de 2015 sobre SG-SST',
      'Resolución 0312 de 2019',
    ],
    correct: 0,
    feedback:
      'Exacto: el Decreto 1079 de 2015 (sección 2.2.1.7.8) es la norma vigente de consulta y compiló el antiguo Decreto 1609 de 2002.',
  },
  {
    question:
      '¿Qué Norma Técnica Colombiana regula la clasificación, etiquetado y rotulado (rombos y número ONU) para el transporte?',
    options: ['NTC 4435', 'NTC 4532', 'NTC 1692'],
    correct: 2,
    feedback:
      'Correcto: la NTC 1692 rige clasificación, etiquetado y rotulado; la NTC 4435 trata hojas de seguridad y la NTC 4532 la tarjeta de emergencia.',
  },
  {
    question:
      'Según el Decreto 1079 (artículo 2.2.1.7.8.2.4), ¿cuál es responsabilidad directa del conductor?',
    options: [
      'Fabricar los envases y embalajes según NTC 4702',
      'Realizar inspección previa, verificar rótulos/placa ONU, portar tarjeta de emergencia y certificado vigente',
      'Elaborar la FDS de 16 secciones en idioma español',
    ],
    correct: 1,
    feedback:
      'Correcto: el conductor debe realizar la inspección preoperacional, verificar rótulos y placa ONU, portar la tarjeta de emergencia y tener su certificado vigente en SISCONMP.',
  },
];

const SGA_QUIZ: QuizItem[] = [
  {
    question:
      '¿Qué edición del Libro Púrpura de la ONU adoptó Colombia mediante el Decreto 1496 de 2018?',
    options: [
      'Sexta edición revisada (2015)',
      'Primera edición (2003)',
      'Únicamente el código marítimo IMDG',
    ],
    correct: 0,
    feedback:
      'Exacto: el artículo 1 del Decreto 1496 de 2018 adoptó la sexta edición revisada (2015) del Sistema Globalmente Armonizado (SGA).',
  },
  {
    question:
      'En una etiqueta SGA, ¿qué significan los códigos H y los códigos P?',
    options: [
      'H: horas de viaje y P: peso de carga',
      'H: indicaciones de peligro y P: consejos de prudencia',
      'H: hidrocarburos y P: placas de tránsito',
    ],
    correct: 1,
    feedback:
      'Correcto: las frases H comunican indicaciones de peligro y las frases P detallan los consejos de prudencia para manipulación, almacenamiento y emergencia.',
  },
  {
    question:
      'Si necesitas conocer la clasificación ONU y requisitos de despacho por carretera dentro de una FDS, ¿qué sección debes consultar?',
    options: [
      'Sección 14 (Información relativa al transporte)',
      'Sección 9 (Propiedades físicas y químicas)',
      'Sección 12 (Información ecológica)',
    ],
    correct: 0,
    feedback:
      'Exacto: la Sección 14 de la FDS contiene el número ONU, designación oficial de transporte y clase de riesgo.',
  },
  {
    question:
      'De acuerdo con la Resolución 0773 de 2021, ¿cada cuánto debe capacitarse como mínimo al personal y revisarse documentalmente etiquetas y FDS?',
    options: [
      'Capacitación cada 5 años y revisión cada 10 años',
      'Capacitación mínimo anual y revisión documental cada 5 años (o ante cambios)',
      'Solo una vez al ingresar a la empresa',
    ],
    correct: 1,
    feedback:
      'Correcto: la Resolución 0773 exige capacitación mínimo anual (numeral 21.7) y revisión de etiquetas y FDS al menos cada 5 años o cuando cambie la información del artículo 18.',
  },
];

export function NormativaQuizWidget({ mode }: { mode: 'transporte' | 'sga' }) {
  const questions = mode === 'sga' ? SGA_QUIZ : TRANSPORTE_QUIZ;
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  const handleSelect = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === current.correct) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setPicked(null);
    } else {
      setFinished(true);
    }
  };

  const handleReset = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div
      data-narrate
      data-narrate-text={`Mini reto normativo de ${
        mode === 'sga' ? 'Sistema Globalmente Armonizado SGA' : 'Transporte de mercancías peligrosas'
      }. Pregunta ${index + 1} de ${questions.length}: ${current.question}`}
      className="overflow-hidden rounded-2xl border border-blue-200/90 bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none"
    >
      <div className="h-1.5 w-full bg-gradient-to-r from-[#EA580C] via-[#D97706] to-[#1D4ED8] dark:hidden" />
      <div className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-bold text-[#EA580C] dark:text-orange-400">
            Autoevaluación didáctica · {mode === 'sga' ? 'SGA' : 'Transporte por carretera'}
          </p>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[#0B1F3F] dark:text-slate-50">
            Comprueba lo aprendido en esta norma
          </h3>
        </div>
        <span className="font-mono text-xs font-bold tabular-nums text-[#1D4ED8] dark:text-slate-400">
          Pregunta {Math.min(index + 1, questions.length)} de {questions.length} · Aciertos:{' '}
          {score}
        </span>
      </div>

      {finished ? (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-[#0B1220] sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Award className="mt-0.5 h-6 w-6 shrink-0 text-orange-600 dark:text-orange-400" />
            <div>
              <p className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                Obtuviste {score} de {questions.length} aciertos
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {score === questions.length
                  ? 'Excelente dominio del marco legal vigente.'
                  : 'Puedes repasar las secciones anteriores y volver a intentarlo.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#0F2D5C] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reintentar reto</span>
          </button>
        </div>
      ) : (
        <div className="mt-5">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-50">
            {current.question}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5">
            {current.options.map((opt, idx) => {
              const answered = picked !== null;
              const isCorrect = idx === current.correct;
              const isPicked = idx === picked;
              let cls =
                'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:border-slate-500';
              if (answered) {
                if (isCorrect)
                  cls =
                    'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/60 dark:bg-emerald-500/15 dark:text-emerald-200';
                else if (isPicked)
                  cls =
                    'border-red-400 bg-red-50 text-red-950 dark:border-red-500/60 dark:bg-red-500/15 dark:text-red-200';
                else
                  cls =
                    'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelect(idx)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${cls}`}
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

          {picked !== null && (
            <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0B1220] sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {picked === current.correct ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <p>{current.feedback}</p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F2D5C] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
              >
                <span>{index + 1 < questions.length ? 'Siguiente' : 'Ver resultado'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}

/* 6. Legal Hierarchy Quick Strip (Visual Pyrarmid / Legend) */
export function LegalHierarchyStrip() {
  const [activeTier, setActiveTier] = useState(0);
  const tiers = [
    {
      level: '1. Leyes de la República',
      examples: 'Ley 105 (1993) · Ley 336 (1996) · Ley 769 (2002) · Ley 55 (1993) · Ley 1252 (2008)',
      desc: 'Fijan los principios rectores de seguridad, tránsito, uso de químicos y manejo de residuos en todo el país.',
    },
    {
      level: '2. Decretos reglamentarios',
      examples: 'Decreto 1079 (2015) · Decreto 1496 (2018) · Decreto 1076 (2015) · Decreto 1868 (2021)',
      desc: 'Reglamentan las obligaciones concretas por actor, el transporte por carretera (§ 2.2.1.7.8) y la adopción del SGA.',
    },
    {
      level: '3. Resoluciones ministeriales',
      examples: 'Res. 1223 (2014) · Res. 20243040051775 (2024) · Res. 0773 (2021) · Res. 0312 (2019)',
      desc: 'Definen horas del curso obligatorio (60 h / 20 h), cargue en SISCONMP y reglas en el lugar de trabajo.',
    },
    {
      level: '4. Normas Técnicas (NTC / ONU)',
      examples: 'NTC 1692 · NTC 4435 · NTC 4532 · NTC 4702 (1-9) · NTC 3853 · Libro Púrpura ONU',
      desc: 'Especifican requisitos técnicos de rotulado, hojas de seguridad, tarjeta de emergencia y envases por clase.',
    },
  ];

  const current = tiers[activeTier];

  return (
    <div
      data-narrate
      data-narrate-text={`Jerarquía legal en Colombia. Nivel seleccionado: ${current.level}. Normas clave: ${current.examples}. ${current.desc}`}
      className="rounded-2xl border border-amber-200/90 bg-[#FFFBEB] p-5 dark:border-slate-800 dark:bg-[#0B1220]"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#B45309] dark:text-orange-400">
          ¿Cómo se organiza la ley de mayor a menor jerarquía?
        </p>
        <HelpCircle className="h-4 w-4 text-[#D97706] dark:text-slate-400" />
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((t, i) => {
          const active = i === activeTier;
          const activeColors = [
            'border-[#1D4ED8] bg-[#1D4ED8] text-white',
            'border-[#047857] bg-[#047857] text-white',
            'border-[#EA580C] bg-[#EA580C] text-white',
            'border-[#D97706] bg-[#D97706] text-white',
          ];
          return (
            <button
              key={t.level}
              type="button"
              onClick={() => setActiveTier(i)}
              className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                active
                  ? `${activeColors[i % activeColors.length]} shadow-sm dark:border-orange-500 dark:bg-orange-600 dark:shadow-none`
                  : 'border-amber-200 bg-white text-slate-700 hover:border-amber-300 dark:border-slate-800 dark:bg-[#151E30] dark:text-slate-200'
              }`}
            >
              {t.level}
            </button>
          );
        })}
      </div>
      <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1624]">
        <p className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0F2D5C] dark:text-orange-400">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>{current.examples}</span>
        </p>
        <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">{current.desc}</p>
      </div>
    </div>
  );
}
