import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { EmprendimientoResumenMentor, NivelScore } from '../../types/mentor';
import { ArrowRight, User, CheckCircle2 } from 'lucide-react';
import { obtenerEtapaAgrupada, extraerCantidadCambios } from '../../utils/filtrarCasosMentor';

interface TarjetaCasoMentorProps {
  caso: EmprendimientoResumenMentor;
}

const COLOR_NIVEL: Record<NivelScore, string> = {
  Alto: 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/70',
  Medio: 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70',
  Bajo: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70',
};

export const TarjetaCasoMentor: React.FC<TarjetaCasoMentorProps> = ({ caso }) => {
  const navigate = useNavigate();
  const tieneDolor = caso.dolores.length > 0 && caso.score > 0;
  const cambios = extraerCantidadCambios(caso.cambiosNota);
  const esListo = caso.estadoBadge === 'Listo para revisión';
  const etapaAgrupada = obtenerEtapaAgrupada(caso.progresoFase);

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-emerald-500/60 transition-all flex flex-col justify-between gap-4">
      <div>
        {/* Cabecera: Nombre + Score */}
        <div className="flex items-start justify-between gap-3 mb-1.5">
          <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
            {caso.nombre}
          </h3>

          {tieneDolor ? (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${
                COLOR_NIVEL[caso.nivelScore]
              }`}
            >
              Score {caso.score} · {caso.nivelScore}
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 shrink-0">
              Sin estimar
            </span>
          )}
        </div>

        {/* Fundador */}
        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-3">
          <User className="w-3.5 h-3.5 text-slate-400" />
          {caso.fichaOperativa.fundador || 'Sin datos'}
        </p>

        {/* Píldora de estado */}
        <div className="mb-3">
          {esListo ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
              <CheckCircle2 className="w-3 h-3" />
              Listo para revisar
            </span>
          ) : cambios > 0 ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              {cambios} {cambios === 1 ? 'cambio sin revisar' : 'cambios sin revisar'}
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
              Sin novedades recientes
            </span>
          )}
        </div>

        {/* Dolor principal */}
        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-2">
          {tieneDolor ? caso.dolorPrincipal : 'Sin dolores estimados todavía.'}
        </p>
      </div>

      {/* Pie: Etapa agrupada y Botón Abrir */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
          {etapaAgrupada}
        </span>

        <button
          type="button"
          onClick={() => navigate(`/mentor/emprendimiento/${caso.id}`)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          Abrir
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
};
