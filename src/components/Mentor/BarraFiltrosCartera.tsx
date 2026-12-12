import React, { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type {
  EtapaFiltro,
  EstadoFiltro,
  OrdenFiltro,
  FiltrosCartera,
} from '../../utils/filtrarCasosMentor';

interface BarraFiltrosCarteraProps {
  filtros: FiltrosCartera;
  onChange: (nuevos: FiltrosCartera) => void;
}

const ETAPAS: EtapaFiltro[] = ['Todas', 'Fase 0', 'AEI', 'MVP', 'APM'];

export const BarraFiltrosCartera: React.FC<BarraFiltrosCarteraProps> = ({ filtros, onChange }) => {
  const [sheetAbierto, setSheetAbierto] = useState(false);

  const hayFiltrosActivos =
    filtros.etapa !== 'Todas' ||
    filtros.estado !== 'todos' ||
    filtros.ordenar !== 'mayor_score';

  return (
    <>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 md:p-3.5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Fila móvil: Buscador + Botón Filtros */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filtros.busqueda}
              onChange={(e) => onChange({ ...filtros, busqueda: e.target.value })}
              placeholder="Buscar emprendimiento o fundador..."
              className="w-full min-h-[44px] md:min-h-0 pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-base md:text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <button
            type="button"
            onClick={() => setSheetAbierto(true)}
            className="md:hidden min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 shrink-0 relative"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filtros</span>
            {hayFiltrosActivos && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            )}
          </button>
        </div>

        {/* Chips de etapa + Selectores (escritorio / tablet) */}
        <div className="hidden md:flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-[11px] font-medium text-slate-400 mr-1">Etapa:</span>
            {ETAPAS.map((etapa) => {
              const activo = filtros.etapa === etapa;
              return (
                <button
                  key={etapa}
                  type="button"
                  onClick={() => onChange({ ...filtros, etapa })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    activo
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {etapa}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              aria-label="Filtrar por estado"
              value={filtros.estado}
              onChange={(e) => onChange({ ...filtros, estado: e.target.value as EstadoFiltro })}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40"
            >
              <option value="todos">Estado: Todos</option>
              <option value="con_cambios">Con cambios sin revisar</option>
              <option value="listo_revisar">Listo para revisar</option>
              <option value="sin_novedades">Sin novedades</option>
            </select>

            <select
              aria-label="Ordenar emprendimientos"
              value={filtros.ordenar}
              onChange={(e) => onChange({ ...filtros, ordenar: e.target.value as OrdenFiltro })}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40"
            >
              <option value="mayor_score">Ordenar: Mayor score</option>
              <option value="mas_cambios">Más cambios sin revisar</option>
              <option value="nombre">Nombre</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bottom Sheet móvil de filtros */}
      {sheetAbierto && (
        <div
          onClick={() => setSheetAbierto(false)}
          className="fixed inset-0 z-50 md:hidden bg-slate-950/70 backdrop-blur-xs flex items-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-2xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-5 space-y-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Filtrar y ordenar
              </h3>
              <button
                type="button"
                onClick={() => setSheetAbierto(false)}
                aria-label="Cerrar filtros"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Etapa</p>
              <div className="flex flex-wrap gap-2">
                {ETAPAS.map((etapa) => {
                  const activo = filtros.etapa === etapa;
                  return (
                    <button
                      key={etapa}
                      type="button"
                      onClick={() => onChange({ ...filtros, etapa })}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        activo
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {etapa}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Estado
                </label>
                <select
                  value={filtros.estado}
                  onChange={(e) => onChange({ ...filtros, estado: e.target.value as EstadoFiltro })}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100"
                >
                  <option value="todos">Todos</option>
                  <option value="con_cambios">Con cambios sin revisar</option>
                  <option value="listo_revisar">Listo para revisar</option>
                  <option value="sin_novedades">Sin novedades</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Ordenar por
                </label>
                <select
                  value={filtros.ordenar}
                  onChange={(e) => onChange({ ...filtros, ordenar: e.target.value as OrdenFiltro })}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100"
                >
                  <option value="mayor_score">Mayor score</option>
                  <option value="mas_cambios">Más cambios sin revisar</option>
                  <option value="nombre">Nombre</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSheetAbierto(false)}
              className="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              Aplicar filtros
            </button>
          </div>
        </div>
      )}
    </>
  );
};
