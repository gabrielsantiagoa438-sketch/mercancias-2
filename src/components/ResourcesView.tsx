import {
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  PlayCircle,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DocGroup, ImageAtlasItem, VideoResource } from '../types/course';

interface ResourcesViewProps {
  activeTab: 'documentos' | 'videos' | 'imagenes';
  onTabChange: (tab: 'documentos' | 'videos' | 'imagenes') => void;
  videos: VideoResource[];
  docGroups: DocGroup[];
  ergApp: { title: string; description: string; url: string; meta: string } | null;
  imageAtlas: ImageAtlasItem[];
}

export function ResourcesView({
  activeTab,
  onTabChange,
  videos,
  docGroups,
  ergApp,
  imageAtlas,
}: ResourcesViewProps) {
  const [docQuery, setDocQuery] = useState('');
  const [imgQuery, setImgQuery] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');
  const [lightboxImg, setLightboxImg] = useState<ImageAtlasItem | null>(null);

  const totalDocs = docGroups.reduce((s, g) => s + g.items.length, 0);

  const filteredDocGroups = useMemo(() => {
    const q = docQuery.trim().toLowerCase();
    if (!q) return docGroups;
    return docGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            i.description.toLowerCase().includes(q) ||
            i.meta.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [docGroups, docQuery]);

  const atlasFolders = useMemo(() => {
    const folders = Array.from(new Set(imageAtlas.map((i) => i.folder))).sort((a, b) =>
      a.localeCompare(b, 'es', { numeric: true })
    );
    return folders;
  }, [imageAtlas]);

  const filteredImages = useMemo(() => {
    const q = imgQuery.trim().toLowerCase();
    return imageAtlas.filter((item) => {
      if (folderFilter !== 'all' && item.folder !== folderFilter) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q) ||
        item.filename.toLowerCase().includes(q)
      );
    });
  }, [imageAtlas, folderFilter, imgQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
          Biblioteca oficial CEA SERVIAL · Ministerio de Transporte
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Recursos y Material de Apoyo
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Accede a los {totalDocs} documentos PDF descargables, videos oficiales y las{' '}
          {imageAtlas.length} láminas ilustradas del programa.
        </p>
      </div>

      {/* Segmented Control */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div className="inline-flex flex-wrap rounded-xl bg-[#E3E9F2] p-1 dark:bg-[#151E30]">
          <button
            type="button"
            onClick={() => onTabChange('documentos')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'documentos'
                ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span className="tabular-nums">Documentos PDF ({totalDocs})</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('videos')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'videos'
                ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span className="tabular-nums">Galería de videos ({videos.length})</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('imagenes')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'imagenes'
                ? 'bg-white text-[#0F2D5C] shadow-sm dark:bg-[#0F1624] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span className="tabular-nums">Atlas de láminas ({imageAtlas.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Documentos PDF */}
      {activeTab === 'documentos' && (
        <div className="mt-8 space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-96">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={docQuery}
                onChange={(e) => setDocQuery(e.target.value)}
                placeholder="Buscar decreto, NTC, cartilla, GRE 2024..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2D5C] focus:outline-none dark:border-slate-700 dark:bg-[#0F1624] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-orange-500"
              />
            </div>
          </div>

          {ergApp && (
            <div
              data-narrate
              data-narrate-text={`${ergApp.title}. ${ergApp.description}`}
              className="flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-emerald-700/40 bg-gradient-to-r from-[#064E3B] via-[#0F2D5C] to-[#1D4ED8] p-6 text-white shadow-md dark:border-slate-800 dark:from-[#11192B] dark:to-[#11192B] dark:shadow-none sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-sm dark:bg-orange-600 dark:text-white dark:shadow-none">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-amber-300 dark:text-orange-400">
                    {ergApp.meta}
                  </p>
                  <h2 className="mt-0.5 font-display text-lg font-bold">{ergApp.title}</h2>
                  <p className="mt-1 max-w-2xl text-xs leading-relaxed text-blue-100 dark:text-slate-300">
                    {ergApp.description}
                  </p>
                </div>
              </div>
              <a
                href={ergApp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-400 dark:bg-orange-600 dark:text-white dark:shadow-none dark:hover:bg-orange-500"
              >
                <span>Abrir en Google Play</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          {filteredDocGroups.map((group, gIdx) => {
            const docThemes = [
              {
                topBar: 'bg-[#1D4ED8]',
                border: 'border-blue-200/90',
                header: 'border-blue-200/80 bg-[#EEF5FF]',
                thead: 'border-blue-100 bg-[#F5F9FF] text-[#1D4ED8]',
                btn: 'bg-[#1D4ED8] hover:bg-[#1E40AF]',
              },
              {
                topBar: 'bg-[#047857]',
                border: 'border-emerald-200/90',
                header: 'border-emerald-200/80 bg-[#ECFDF5]',
                thead: 'border-emerald-100 bg-[#F2FBF7] text-[#047857]',
                btn: 'bg-[#047857] hover:bg-[#065F46]',
              },
              {
                topBar: 'bg-[#EA580C]',
                border: 'border-orange-200/90',
                header: 'border-orange-200/80 bg-[#FFF5EB]',
                thead: 'border-orange-100 bg-[#FFF9F2] text-[#C2410C]',
                btn: 'bg-[#EA580C] hover:bg-[#C2410C]',
              },
              {
                topBar: 'bg-[#D97706]',
                border: 'border-amber-200/90',
                header: 'border-amber-200/80 bg-[#FFFBEB]',
                thead: 'border-amber-100 bg-[#FFFDF2] text-[#B45309]',
                btn: 'bg-[#D97706] hover:bg-[#B45309]',
              },
            ] as const;
            const dTheme = docThemes[gIdx % docThemes.length];
            return (
            <section
              key={group.title}
              data-narrate
              data-narrate-text={`${group.title}. ${group.lead || ''} Incluye ${group.items.length} documentos en PDF disponibles para descarga.`}
              className={`overflow-hidden rounded-2xl border bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none ${dTheme.border}`}
            >
              <div className={`h-1.5 w-full dark:hidden ${dTheme.topBar}`} />
              <div className={`border-b p-6 dark:border-slate-800 dark:bg-[#151E30]/70 ${dTheme.header}`}>
                <h2 className="font-display text-lg font-bold text-[#0B1F3F] dark:text-slate-50">
                  {group.title}
                </h2>
                {group.lead && (
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-400">{group.lead}</p>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className={`border-b text-xs font-bold dark:border-slate-800 dark:bg-[#151E30] dark:text-slate-300 ${dTheme.thead}`}>
                      <th className="px-6 py-3">Documento</th>
                      <th className="px-6 py-3">Descripción</th>
                      <th className="px-6 py-3 whitespace-nowrap">Formato</th>
                      <th className="px-6 py-3 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {group.items.map((item) => (
                      <tr
                        key={item.href}
                        className="hover:bg-slate-50/70 dark:hover:bg-[#151E30]/50"
                      >
                        <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </td>
                        <td className="px-6 py-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {item.description}
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums dark:text-slate-400">
                          {item.meta}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors dark:bg-orange-600 dark:hover:bg-orange-500 ${dTheme.btn}`}
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Descargar</span>
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            );
          })}
        </div>
      )}

      {/* TAB 2: Galería de Videos */}
      {activeTab === 'videos' && (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {videos.map((vid, vIdx) => {
            const vidAccents = [
              { bar: 'bg-[#1D4ED8]', border: 'border-blue-200/90', label: 'text-[#1D4ED8]' },
              { bar: 'bg-[#047857]', border: 'border-emerald-200/90', label: 'text-[#047857]' },
              { bar: 'bg-[#EA580C]', border: 'border-orange-200/90', label: 'text-[#C2410C]' },
              { bar: 'bg-[#D97706]', border: 'border-amber-200/90', label: 'text-[#B45309]' },
            ] as const;
            const vTheme = vidAccents[vIdx % vidAccents.length];
            return (
            <article
              key={vid.id}
              data-narrate
              data-narrate-text={`Video ${vid.id}: ${vid.title}. Fuente: ${vid.source}.`}
              className={`cursor-pointer overflow-hidden rounded-2xl border bg-white shadow-sm dark:border-slate-800/90 dark:bg-[#0F1624] dark:shadow-none ${vTheme.border}`}
            >
              <div className={`h-1.5 w-full dark:hidden ${vTheme.bar}`} />
              <div className="aspect-video w-full bg-slate-950">
                <iframe
                  src={vid.embedUrl}
                  title={vid.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
              <div className="p-5">
                <p className={`font-mono text-xs font-bold tabular-nums dark:text-orange-400 ${vTheme.label}`}>
                  Video {String(vid.id).padStart(2, '0')} · {vid.source}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-[#0B1F3F] dark:text-slate-50">
                  {vid.title}
                </h2>
                {vid.watchUrl && (
                  <a
                    href={vid.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-3 inline-flex items-center gap-1.5 text-xs font-bold hover:underline dark:text-sky-400 dark:hover:text-orange-400 ${vTheme.label}`}
                  >
                    <span>Ver directamente en YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
            );
          })}
        </div>
      )}

      {/* TAB 3: Atlas Visual de 203 Láminas */}
      {activeTab === 'imagenes' && (
        <div className="mt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={imgQuery}
                onChange={(e) => setImgQuery(e.target.value)}
                placeholder="Buscar lámina por tema o clase..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2D5C] focus:outline-none dark:border-slate-700 dark:bg-[#0F1624] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-orange-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <select
                aria-label="Filtrar por carpeta o clase"
                value={folderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-[#0F2D5C] focus:outline-none dark:border-slate-700 dark:bg-[#0F1624] dark:text-slate-200 dark:focus:border-orange-500"
              >
                <option value="all">Todas las carpetas ({imageAtlas.length})</option>
                {atlasFolders.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {filteredImages.length} resultados
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredImages.map((img) => (
              <button
                key={img.path}
                type="button"
                onClick={() => setLightboxImg(img)}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-shadow hover:shadow-md dark:border-slate-800/90 dark:bg-[#0F1624] dark:hover:border-slate-700"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                  <img
                    src={img.path}
                    alt={img.label}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-3.5">
                  <p className="font-mono text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                    {img.folder}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs font-semibold capitalize text-slate-900 dark:text-slate-100">
                    {img.label}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl border border-slate-700 bg-white shadow-2xl dark:bg-[#0F1624]"
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              aria-label="Cerrar imagen"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900/85 text-white hover:bg-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImg.path}
              alt={lightboxImg.label}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto object-contain"
            />
            <div className="border-t border-slate-200 px-5 py-3 dark:border-slate-800">
              <p className="font-mono text-xs text-orange-600 dark:text-orange-400">
                {lightboxImg.folder}
              </p>
              <p className="mt-0.5 text-sm font-semibold capitalize text-slate-900 dark:text-slate-100">
                {lightboxImg.label}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
