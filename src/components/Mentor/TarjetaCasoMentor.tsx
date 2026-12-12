import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { EmprendimientoResumenMentor } from '../../types/mentor';
import { ArrowRight, User } from 'lucide-react';

interface TarjetaCasoMentorProps {
  caso: EmprendimientoResumenMentor;
}

export const TarjetaCasoMentor: React.FC<TarjetaCasoMentorProps> = ({ caso }) => {
  const navigate = useNavigate();
  const tieneDolor = caso.dolores.length > 0 && caso.score > 0;
  const esAlto = caso.nivelScore === 'Alto';

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-teal-500/60 transition-all flex flex-col justify-between gap-4">
      <div>
        {/* Cabecera: Nombre + Score */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">{caso.nombre}</h3>
              {caso.estadoBadge && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                  {caso.estadoBadge}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
              <User className="w-3.5 h-3.5" />
              {caso.fichaOperativa.fundador || 'Sin datos'}
            </p>
          </div>

          {tieneDolor ? (
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                esAlto
                  ? 'bg-teal-600 text-white'
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
              }`}
            >
              Score {caso.score} · {caso.nivelScore}
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
              Sin dolores estimados
            </span>
          )}
        </div>

        {/* Dolor principal */}
        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium line-clamp-2 mt-2">
          {tieneDolor ? caso.dolorPrincipal : 'Sin dolores estimados todavía.'}
        </p>

        {/* Cambios desde última revisión */}
        {caso.cambiosNota && (
          <p className="text-xs text-teal-700 dark:text-teal-400 font-medium flex items-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
            {caso.cambiosNota}
          </p>
        )}
      </div>

      {/* Pie: Etapa y Botón Abrir */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {caso.progresoFase}
        </span>

        <button
          type="button"
          onClick={() => navigate(`/mentor/emprendimiento/${caso.id}`)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          Abrir
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
};
