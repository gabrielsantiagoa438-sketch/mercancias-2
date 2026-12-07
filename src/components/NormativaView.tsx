import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
  FileText,
  Filter,
  Layers,
  ListChecks,
  Scale,
  Search,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AppRoute, NormativaDocument, NormativaSection } from '../types/course';
import {
  CourseValiditySimulator,
  InteractiveChecklist,
  LegalHierarchyStrip,
  NormativaQuizWidget,
  SgaLabelAndFdsExplorer,
  TransportVsSgaComparator,
} from './NormativaWidgets';

interface NormativaViewProps {
  transporte: NormativaDocument;
  sga: NormativaDocument;
  activeTab: 'transporte' | 'sga';
  onTabChange: (tab: 'transporte' | 'sga') => void;
  onNavigate: (route: AppRoute) => void;
}

interface ParsedLink {
  href: string;
  tag: string;
  label: string;
}

interface ParsedEntry {
  title: string;
  paragraphs: string[];
  links: ParsedLink[];
}

interface ParsedTreeNode {
  title: string;
  desc: string;
  nested: { chip: string; desc: string }[];
}

interface ParsedTreeBranch {
  title: string;
  nodes: ParsedTreeNode[];
  chain: string[];
  chainDesc?: string;
}

interface ParsedTable {
  caption?: string;
  headers: string[];
  rows: { cells: string[]; link?: ParsedLink }[];
}

interface ParsedCallout {
  title: string;
  paragraphs: string[];
  checklist: string[];
  isCheck: boolean;
}

interface ParsedSection {
  lead: string;
  branches: ParsedTreeBranch[];
  entries: ParsedEntry[];
  tables: ParsedTable[];
  callouts: ParsedCallout[];
  standaloneLinks: ParsedLink[];
  note: string;
  plainText: string;
}

function parseNormativaHtml(html: string): ParsedSection {
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return {
      lead: '',
      branches: [],
      entries: [],
      tables: [],
      callouts: [],
      standaloneLinks: [],
      note: '',
      plainText: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    };
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');
  const lead = doc.querySelector('.normativa-lead')?.textContent?.trim() || '';
  const note = doc.querySelector('.normativa-note')?.textContent?.trim() || '';

  const branches: ParsedTreeBranch[] = Array.from(
    doc.querySelectorAll('.normativa-tree-branch')
  ).map((br) => {
    const title = br.querySelector('.normativa-tree-root')?.textContent?.trim() || '';
    const nodes: ParsedTreeNode[] = Array.from(
      br.querySelectorAll(':scope > .normativa-tree > .normativa-tree-node')
    ).map((node) => {
      const nodeTitle = node.querySelector('.normativa-tree-title')?.textContent?.trim() || '';
      const nodeDesc = node.querySelector('.normativa-tree-desc')?.textContent?.trim() || '';
      const nested = Array.from(node.querySelectorAll('.normativa-tree--nested > li')).map(
        (li) => {
          const chip = li.querySelector('.normativa-tree-chip')?.textContent?.trim() || '';
          const clone = li.cloneNode(true) as HTMLElement;
          clone.querySelector('.normativa-tree-chip')?.remove();
          const desc = clone.textContent?.replace(/\s+/g, ' ').trim() || '';
          return { chip, desc };
        }
      );
      return { title: nodeTitle, desc: nodeDesc, nested };
    });

    const chain = Array.from(
      br.querySelectorAll('.normativa-chain > li:not(.normativa-chain-arrow)')
    ).map((li) => li.textContent?.trim() || '');
    const chainDesc = br.querySelector(':scope > .normativa-tree-desc')?.textContent?.trim();

    return { title, nodes, chain, chainDesc };
  });

  const entries: ParsedEntry[] = Array.from(doc.querySelectorAll('.normativa-entry')).map(
    (entry) => {
      const title = entry.querySelector('h3')?.textContent?.trim() || '';
      const paragraphs = Array.from(entry.querySelectorAll('p')).map(
        (p) => p.textContent?.replace(/\s+/g, ' ').trim() || ''
      );
      const links = Array.from(entry.querySelectorAll('.normativa-capsule')).map((a) => ({
        href: a.getAttribute('href') || '#',
        tag: a.querySelector('.normativa-capsule-tag')?.textContent?.trim() || 'Link',
        label: a.querySelector('.normativa-capsule-label')?.textContent?.trim() || 'Abrir',
      }));
      return { title, paragraphs, links };
    }
  );

  const tables: ParsedTable[] = Array.from(doc.querySelectorAll('table.normativa-table')).map(
    (tbl) => {
      const caption = tbl.querySelector('caption')?.textContent?.trim();
      const headers = Array.from(tbl.querySelectorAll('thead th')).map(
        (th) => th.textContent?.trim() || ''
      );
      const rows = Array.from(tbl.querySelectorAll('tbody tr')).map((tr) => {
        const allCells = Array.from(tr.children) as HTMLElement[];
        let link: ParsedLink | undefined;
        const cells = allCells.map((cell) => {
          const anchor = cell.querySelector('a.normativa-capsule');
          if (anchor) {
            link = {
              href: anchor.getAttribute('href') || '#',
              tag: anchor.querySelector('.normativa-capsule-tag')?.textContent?.trim() || 'PDF',
              label: anchor.querySelector('.normativa-capsule-label')?.textContent?.trim() || 'Abrir',
            };
          }
          return cell.textContent?.replace(/\s+/g, ' ').trim() || '';
        });
        return { cells, link };
      });
      return { caption, headers, rows };
    }
  );

  const callouts: ParsedCallout[] = Array.from(doc.querySelectorAll('.normativa-callout')).map(
    (c) => ({
      title: c.querySelector('h3')?.textContent?.trim() || '',
      paragraphs: Array.from(c.querySelectorAll('p')).map(
        (p) => p.textContent?.replace(/\s+/g, ' ').trim() || ''
      ),
      checklist: Array.from(c.querySelectorAll('.normativa-checklist li')).map(
        (li) => li.textContent?.trim() || ''
      ),
      isCheck: c.classList.contains('normativa-callout--check'),
    })
  );

  // Links directly inside section root (not inside .normativa-entry or table)
  const standaloneLinks: ParsedLink[] = Array.from(doc.querySelectorAll('a.normativa-capsule'))
    .filter((a) => !a.closest('.normativa-entry') && !a.closest('table'))
    .map((a) => ({
      href: a.getAttribute('href') || '#',
      tag: a.querySelector('.normativa-capsule-tag')?.textContent?.trim() || 'PDF',
      label: a.querySelector('.normativa-capsule-label')?.textContent?.trim() || 'Abrir',
    }));

  const plainText = (doc.body.textContent || '').replace(/\s+/g, ' ').trim();

  return { lead, branches, entries, tables, callouts, standaloneLinks, note, plainText };
}

type NtcFilter = 'all' | 'transversal' | 'envases' | 'clases';

function classifyNtcRow(normName: string): NtcFilter {
  const clean = normName.toUpperCase();
  if (clean.includes('1692') || clean.includes('4435') || clean.includes('4532')) {
    return 'transversal';
  }
  if (clean.includes('4702')) {
    return 'envases';
  }
  return 'clases';
}

export function NormativaView({
  transporte,
  sga,
  activeTab,
  onTabChange,
  onNavigate,
}: NormativaViewProps) {
  const [query, setQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'step' | 'all'>('step');
  const [reviewedMap, setReviewedMap] = useState<Record<string, number[]>>({
    transporte: [1],
    sga: [1],
  });
  const [ntcFilter, setNtcFilter] = useState<NtcFilter>('all');
  const [selectedActorIdx, setSelectedActorIdx] = useState<number>(0);

  const activeDoc = activeTab === 'sga' ? sga : transporte;

  useEffect(() => {
    setActiveSectionId(1);
    setQuery('');
    setNtcFilter('all');
    setSelectedActorIdx(0);
  }, [activeTab]);

  const parsedById = useMemo(() => {
    const map = new Map<number, ParsedSection>();
    for (const sec of activeDoc.sections) {
      map.set(sec.id, parseNormativaHtml(sec.bodyHtml));
    }
    return map;
  }, [activeDoc.sections]);

  const markReviewed = (secId: number) => {
    setReviewedMap((prev) => {
      const current = prev[activeTab] || [];
      if (current.includes(secId)) return prev;
      return { ...prev, [activeTab]: [...current, secId] };
    });
  };

  const selectSection = (secId: number) => {
    setActiveSectionId(secId);
    markReviewed(secId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeDoc.sections;
    return activeDoc.sections.filter((s) => {
      const parsed = parsedById.get(s.id);
      return (
        s.title.toLowerCase().includes(q) ||
        (parsed?.plainText.toLowerCase().includes(q) ?? false)
      );
    });
  }, [activeDoc.sections, parsedById, query]);

  const isSearching = query.trim().length > 0;

  const sectionsToRender: NormativaSection[] = useMemo(() => {
    if (isSearching || viewMode === 'all') return filteredSections;
    return activeDoc.sections.filter((s) => s.id === activeSectionId);
  }, [activeDoc.sections, activeSectionId, filteredSections, isSearching, viewMode]);

  const reviewedCount = (reviewedMap[activeTab] || []).length;
  const currentIndex = activeDoc.sections.findIndex((s) => s.id === activeSectionId);
  const prevSec = currentIndex > 0 ? activeDoc.sections[currentIndex - 1] : null;
  const nextSec =
    currentIndex >= 0 && currentIndex < activeDoc.sections.length - 1
      ? activeDoc.sections[currentIndex + 1]
      : null;

  const jumpToBranchTarget = (branchIndex: number) => {
    if (activeTab === 'transporte') {
      if (branchIndex === 0) selectSection(2);
      else selectSection(5);
    } else {
      if (branchIndex === 0) selectSection(2);
      else selectSection(3);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
            Guía normativa interactiva · Colombia e internacional
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            {activeDoc.title}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            {activeDoc.lead}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'resources', tab: 'documentos' })}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#151E30] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <FileText className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          <span>Ir a biblioteca de 48 PDFs</span>
        </button>
      </div>

      {/* Regime Switcher + Mode Toggle + Search */}
      <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-[#E3E9F2] p-1 dark:bg-[#151E30]">
            <button
              type="button"
              onClick={() => onTabChange('transporte')}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === 'transporte'
                  ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                  : 'text-slate-700 hover:text-[#0F2D5C] dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Transporte terrestre (Dec. 1079)</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('sga')}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === 'sga'
                  ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                  : 'text-slate-700 hover:text-[#0F2D5C] dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Sistema SGA (Dec. 1496)</span>
            </button>
          </div>

          <div className="inline-flex rounded-xl bg-[#E3E9F2] p-1 dark:bg-[#151E30]">
            <button
              type="button"
              onClick={() => setViewMode('step')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'step'
                  ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                  : 'text-slate-700 hover:text-[#0F2D5C] dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Paso a paso</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'all'
                  ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                  : 'text-slate-700 hover:text-[#0F2D5C] dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              <span>Ver todas ({activeDoc.sections.length})</span>
            </button>
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar ley, decreto, artículo o NTC..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2D5C] focus:outline-none dark:border-slate-700 dark:bg-[#0F1624] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-orange-500"
          />
        </div>
      </div>

      {/* Main Two-Zone Didactic Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Sticky Sidebar: Section Navigator & Study Progress */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="sticky top-20 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-blue-200/90 bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#1D4ED8] via-[#059669] to-[#EA580C] dark:hidden" />
              <div className="p-4">
              <div className="flex items-center justify-between gap-2 border-b border-blue-100 pb-3 dark:border-slate-800">
                <div>
                  <p className="text-xs font-bold text-[#1D4ED8] dark:text-orange-400">
                    Ruta de estudio
                  </p>
                  <h2 className="mt-0.5 font-display text-sm font-bold text-[#0B1F3F] dark:text-slate-50">
                    {activeTab === 'sga' ? 'Bloques del SGA' : 'Bloques normativos'}
                  </h2>
                </div>
                <span className="font-mono text-xs font-bold tabular-nums text-[#1D4ED8] dark:text-slate-400">
                  {reviewedCount}/{activeDoc.sections.length}
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-blue-100 dark:h-1.5 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] via-[#059669] to-[#EA580C] transition-all duration-300 dark:bg-none dark:bg-orange-500"
                  style={{
                    width: `${Math.round((reviewedCount / activeDoc.sections.length) * 100)}%`,
                  }}
                />
              </div>

              <nav aria-label="Secciones de normatividad" className="mt-3 flex flex-col gap-1">
                {activeDoc.sections.map((sec) => {
                  const isCurrent = !isSearching && viewMode === 'step' && sec.id === activeSectionId;
                  const isReviewed = (reviewedMap[activeTab] || []).includes(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setViewMode('step');
                        selectSection(sec.id);
                      }}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                        isCurrent
                          ? 'bg-gradient-to-r from-[#0F2D5C] to-[#1D4ED8] text-white shadow-sm dark:bg-none dark:bg-orange-600 dark:shadow-none'
                          : 'text-slate-700 hover:bg-blue-50/80 dark:text-slate-300 dark:hover:bg-[#151E30]'
                      }`}
                    >
                      <span className="truncate">{sec.title}</span>
                      {isReviewed && (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isCurrent ? 'text-emerald-300 dark:text-white' : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
              </div>
            </div>

            <div
              data-narrate
              data-narrate-text="Consejo de estudio: explora cada bloque en orden o toca cualquier nodo y herramienta interactiva. Si tienes el asistente de voz activo, haz clic sobre cualquier tarjeta para escuchar su explicación."
              className="rounded-2xl border border-amber-200/90 bg-[#FFFBEB] p-4 text-xs leading-relaxed text-amber-950 dark:border-slate-800/90 dark:bg-[#0F1624] dark:text-slate-400"
            >
              <p className="font-bold text-[#B45309] dark:text-slate-100">
                Cómo aprovechar esta guía
              </p>
              <p className="mt-1">
                Recorre cada bloque paso a paso, prueba el simulador de vigencia, compara rótulos
                NTC vs. SGA y resuelve el mini reto al final.
              </p>
            </div>
          </div>
        </aside>

        {/* Right Interactive Stage */}
        <main className="space-y-6 lg:col-span-8 xl:col-span-9">
          {sectionsToRender.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0F1624]">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No se encontraron normas que coincidan con "{query}".
              </p>
            </div>
          ) : (
            sectionsToRender.map((sec) => {
              const parsed = parsedById.get(sec.id) || parseNormativaHtml(sec.bodyHtml);
              const isNtcSection = activeTab === 'transporte' && sec.id === 4;
              const isActorsSection = activeTab === 'transporte' && sec.id === 6;
              const isCourseSection = activeTab === 'transporte' && sec.id === 3;
              const isSgaLabelSection = activeTab === 'sga' && sec.id === 4;
              const isSgaChecklistSection = activeTab === 'sga' && sec.id === 5;

              const ntcRows =
                isNtcSection && parsed.tables[0]
                  ? parsed.tables[0].rows.filter((row) =>
                      ntcFilter === 'all' ? true : classifyNtcRow(row.cells[0] || '') === ntcFilter
                    )
                  : [];

              return (
                <article
                  key={`${activeTab}-${sec.id}`}
                  data-narrate
                  data-narrate-text={`Sección ${sec.id}: ${sec.title}. ${parsed.plainText.slice(0, 680)}`}
                  className="overflow-hidden rounded-2xl border border-blue-200/90 bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none"
                >
                  <div className="h-1.5 w-full bg-gradient-to-r from-[#1D4ED8] via-[#059669] to-[#EA580C] dark:hidden" />
                  <div className="space-y-6 p-6 sm:p-8">
                  {/* Section Title */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-blue-100 pb-4 dark:border-slate-800">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#EA580C] tabular-nums dark:text-orange-400">
                        Bloque {String(sec.id).padStart(2, '0')} de{' '}
                        {String(activeDoc.sections.length).padStart(2, '0')}
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1F3F] dark:text-slate-50">
                        {sec.title}
                      </h2>
                      {parsed.lead && (
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {parsed.lead}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Section 1: Legal Hierarchy + Interactive 3-Pillar Tree */}
                  {sec.id === 1 && <LegalHierarchyStrip />}

                  {parsed.branches.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {parsed.branches.map((branch, bIdx) => {
                        const pillarStyles = [
                          {
                            card: 'border-blue-200 bg-[#EEF5FF]',
                            title: 'text-[#1D4ED8]',
                            btn: 'text-[#1D4ED8] hover:text-[#0F2D5C]',
                          },
                          {
                            card: 'border-emerald-200 bg-[#ECFDF5]',
                            title: 'text-[#047857]',
                            btn: 'text-[#047857] hover:text-[#064E3B]',
                          },
                          {
                            card: 'border-orange-200 bg-[#FFF5EB]',
                            title: 'text-[#C2410C]',
                            btn: 'text-[#C2410C] hover:text-[#9A3412]',
                          },
                        ] as const;
                        const pTheme = pillarStyles[bIdx % pillarStyles.length];
                        return (
                        <div
                          key={bIdx}
                          className={`flex flex-col justify-between rounded-xl border p-4 dark:border-slate-800 dark:bg-[#0B1220] ${pTheme.card}`}
                        >
                          <div>
                            <h3 className={`font-display text-sm font-bold dark:text-orange-400 ${pTheme.title}`}>
                              {branch.title}
                            </h3>

                            {branch.nodes.length > 0 && (
                              <ol className="mt-3 space-y-2.5">
                                {branch.nodes.map((node, nIdx) => (
                                  <li
                                    key={nIdx}
                                    className="rounded-lg border border-white/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-[#0F1624] dark:shadow-none"
                                  >
                                    <p className="text-xs font-bold text-[#0B1F3F] dark:text-slate-100">
                                      {node.title}
                                    </p>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                      {node.desc}
                                    </p>
                                    {node.nested.length > 0 && (
                                      <ul className="mt-2 space-y-1.5 border-t border-slate-100 pt-2 dark:border-slate-800">
                                        {node.nested.map((sub, sIdx) => (
                                          <li
                                            key={sIdx}
                                            className="text-[11px] leading-snug text-slate-600 dark:text-slate-300"
                                          >
                                            <span className={`font-semibold dark:text-orange-300 ${pTheme.title}`}>
                                              {sub.chip}:
                                            </span>{' '}
                                            {sub.desc}
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                  </li>
                                ))}
                              </ol>
                            )}

                            {branch.chain.length > 0 && (
                              <div className="mt-3 space-y-2">
                                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                                  {branch.chain.map((step, sIdx) => (
                                    <span key={sIdx} className="inline-flex items-center gap-1.5">
                                      <span className="rounded-md border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#0F1624]">
                                        {step}
                                      </span>
                                      {sIdx < branch.chain.length - 1 && (
                                        <ArrowRight className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                                      )}
                                    </span>
                                  ))}
                                </div>
                                {branch.chainDesc && (
                                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                    {branch.chainDesc}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => jumpToBranchTarget(bIdx)}
                            className={`mt-4 inline-flex items-center gap-1.5 text-xs font-bold dark:text-orange-400 dark:hover:text-orange-300 ${pTheme.btn}`}
                          >
                            <span>Explorar detalle y fuentes oficiales</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Course Validity Simulator in Transporte Section 3 */}
                  {isCourseSection && <CourseValiditySimulator />}

                  {/* Normativa Entries (Sections 2, 3, 5) */}
                  {parsed.entries.length > 0 && (
                    <div className="space-y-4">
                      {parsed.entries.map((entry, eIdx) => {
                        const entryThemes = [
                          'border-blue-200/80 bg-[#F4F8FF]',
                          'border-emerald-200/80 bg-[#F2FBF7]',
                          'border-amber-200/80 bg-[#FFF9ED]',
                        ];
                        return (
                        <div
                          key={eIdx}
                          data-narrate
                          data-narrate-text={`${entry.title}. ${entry.paragraphs.join(' ')}`}
                          className={`cursor-pointer rounded-xl border p-5 transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-[#0B1220] dark:hover:border-slate-700 ${entryThemes[eIdx % entryThemes.length]}`}
                        >
                          <h3 className="font-display text-base font-bold text-[#0B1F3F] dark:text-slate-50">
                            {entry.title}
                          </h3>
                          <div className="mt-2 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {entry.paragraphs.map((p, pIdx) => (
                              <p key={pIdx}>{p}</p>
                            ))}
                          </div>
                          {entry.links.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {entry.links.map((lnk, lIdx) => (
                                <a
                                  key={lIdx}
                                  href={lnk.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F2D5C] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
                                >
                                  <span className="font-mono text-[10px] opacity-85">{lnk.tag}</span>
                                  <span>{lnk.label}</span>
                                  <ExternalLink className="h-3 w-3 opacity-85" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Transporte Section 4: Comparator + Interactive NTC Filter */}
                  {isNtcSection && (
                    <>
                      <TransportVsSgaComparator />

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <Filter className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                          <span>Filtrar normas NTC por categoría:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#151E30]">
                          {(
                            [
                              { id: 'all', label: 'Todas (22)' },
                              { id: 'transversal', label: 'Rotulado y FDS (3)' },
                              { id: 'envases', label: 'Envases NTC 4702 (9)' },
                              { id: 'clases', label: 'Clases ONU y GLP (10)' },
                            ] as { id: NtcFilter; label: string }[]
                          ).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setNtcFilter(tab.id)}
                              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                ntcFilter === tab.id
                                  ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                        <table className="w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#151E30]">
                              <th className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                                Norma
                              </th>
                              <th className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                                Objeto en transporte
                              </th>
                              <th className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                                Documento
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {ntcRows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="border-b border-slate-100 last:border-b-0 dark:border-slate-800/80"
                              >
                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-bold text-[#0F2D5C] dark:text-orange-400">
                                  {row.cells[0]}
                                </td>
                                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                                  {row.cells[1]}
                                </td>
                                <td className="px-4 py-3">
                                  {row.link && (
                                    <a
                                      href={row.link.href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F2D5C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
                                    >
                                      <FileText className="h-3.5 w-3.5" />
                                      <span>{row.link.label}</span>
                                    </a>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  {/* Transporte Section 6: Interactive 5-Actor Inspector */}
                  {isActorsSection && parsed.tables[0] && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-orange-600 dark:text-orange-400">
                        <Users className="h-4 w-4" />
                        <span>Selecciona un actor de la cadena para ver su artículo del Decreto 1079</span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {parsed.tables[0].rows.map((row, idx) => {
                          const active = selectedActorIdx === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedActorIdx(idx)}
                              className={`whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                                active
                                  ? 'border-[#0F2D5C] bg-[#0F2D5C] text-white dark:border-orange-500 dark:bg-orange-600'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#151E30] dark:text-slate-200'
                              }`}
                            >
                              {row.cells[0]}
                            </button>
                          );
                        })}
                      </div>

                      {parsed.tables[0].rows[selectedActorIdx] && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B1220]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                              {parsed.tables[0].rows[selectedActorIdx].cells[0]}
                            </h3>
                            <span className="font-mono text-xs font-bold text-orange-600 tabular-nums dark:text-orange-400">
                              Decreto 1079 · Art. {parsed.tables[0].rows[selectedActorIdx].cells[1]}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {parsed.tables[0].rows[selectedActorIdx].cells[2]}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SGA Section 4: Interactive Label & 16-Section FDS Explorer */}
                  {isSgaLabelSection && <SgaLabelAndFdsExplorer />}

                  {/* SGA Section 5: Interactive 7-Row Enterprise Checklist */}
                  {isSgaChecklistSection && parsed.tables[0] && (
                    <InteractiveChecklist
                      title="Lista interactiva de verificación para una empresa (SGA)"
                      subtitle="Autodiagnóstico según Decreto 1496 y Resolución 0773"
                      items={parsed.tables[0].rows.map((r) => ({
                        label: r.cells[0] || '',
                        detail: r.cells[1] || '',
                      }))}
                    />
                  )}

                  {/* Generic Tables (when not handled by specialized interactive views) */}
                  {!isNtcSection &&
                    !isSgaChecklistSection &&
                    parsed.tables.map((tbl, tIdx) => (
                      <div
                        key={tIdx}
                        className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
                      >
                        {tbl.caption && (
                          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-[#151E30] dark:text-slate-200">
                            {tbl.caption}
                          </div>
                        )}
                        <table className="w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-[#151E30]">
                              {tbl.headers.map((h, hIdx) => (
                                <th
                                  key={hIdx}
                                  className="px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-slate-100"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tbl.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="border-b border-slate-100 last:border-b-0 dark:border-slate-800/80"
                              >
                                {row.cells.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-3 text-slate-700 dark:text-slate-300 ${
                                      cIdx === 0
                                        ? 'font-semibold text-slate-900 dark:text-slate-100'
                                        : ''
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}

                  {/* Callouts & Interactive Pre-Dispatch Checklist */}
                  {parsed.callouts.map((c, cIdx) => {
                    if (isActorsSection && c.checklist.length > 0) {
                      return (
                        <InteractiveChecklist
                          key={cIdx}
                          title={c.title}
                          subtitle="Verificación práctica obligatoria"
                          items={c.checklist.map((text) => ({ label: text }))}
                        />
                      );
                    }

                    return (
                      <div
                        key={cIdx}
                        className={`rounded-xl border p-5 ${
                          c.isCheck
                            ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                            : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-[#0B1220]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {c.isCheck && (
                            <ListChecks className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                          )}
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                            {c.title}
                          </h3>
                        </div>
                        {c.paragraphs.map((p, pIdx) => (
                          <p
                            key={pIdx}
                            className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                          >
                            {p}
                          </p>
                        ))}
                        {c.checklist.length > 0 && (
                          <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                            {c.checklist.map((item, iIdx) => (
                              <li key={iIdx} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}

                  {/* Standalone Links (e.g. MinTransporte index or Cartillas PDF del curso) */}
                  {parsed.standaloneLinks.length > 0 && (
                    <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                      <p className="mb-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Documentos y enlaces oficiales de apoyo
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {parsed.standaloneLinks.map((lnk, lIdx) => (
                          <a
                            key={lIdx}
                            href={lnk.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F2D5C] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
                          >
                            <span className="font-mono text-[10px] opacity-85">{lnk.tag}</span>
                            <span>{lnk.label}</span>
                            <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsed.note && (
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {parsed.note}
                    </p>
                  )}

                  {/* Step-by-step Navigation Bar */}
                  {!isSearching && viewMode === 'step' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                      <button
                        type="button"
                        disabled={!prevSec}
                        onClick={() => prevSec && selectSection(prevSec.id)}
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-[#151E30]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>{prevSec ? prevSec.title : 'Inicio'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!nextSec}
                        onClick={() => nextSec && selectSection(nextSec.id)}
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#0F2D5C] to-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:from-[#EA580C] hover:to-[#C2410C] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-none dark:bg-orange-600 dark:hover:bg-orange-500"
                      >
                        <span>{nextSec ? `Siguiente: ${nextSec.title}` : 'Último bloque'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  </div>
                </article>
              );
            })
          )}

          {/* Always-accessible Self-Check Quiz at Bottom of Stage */}
          <NormativaQuizWidget key={activeTab} mode={activeTab} />
        </main>
      </div>
    </div>
  );
}
