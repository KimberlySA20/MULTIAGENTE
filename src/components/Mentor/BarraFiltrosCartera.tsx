import React from 'react';
import { Search } from 'lucide-react';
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
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      {/* Buscador */}
      <div className="relative flex-1 min-w-[220px]">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={filtros.busqueda}
          onChange={(e) => onChange({ ...filtros, busqueda: e.target.value })}
          placeholder="Buscar emprendimiento o fundador..."
          className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40"
        />
      </div>

      {/* Chips de etapa + Selectores */}
      <div className="flex flex-wrap items-center gap-2.5">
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
  );
};
