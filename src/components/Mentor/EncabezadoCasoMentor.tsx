import React from 'react';
import type { EmprendimientoResumenMentor } from '../../types/mentor';
import { User, Layers, Calendar } from 'lucide-react';

interface EncabezadoCasoMentorProps {
  caso: EmprendimientoResumenMentor;
}

export const EncabezadoCasoMentor: React.FC<EncabezadoCasoMentorProps> = ({ caso }) => {
  const principal = caso.dolores[0];
  const tieneDolorReal = Boolean(principal && principal.score > 0);

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {caso.nombre}
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 mt-2">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-slate-400" />
            Fundador: <strong className="font-semibold text-slate-700 dark:text-slate-200">{caso.fichaOperativa.fundador || 'Sin datos'}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            Etapa: <strong className="font-semibold text-slate-700 dark:text-slate-200">{caso.progresoFase}</strong>
          </span>
          {caso.fichaOperativa.creadoEn && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Creado:{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {new Date(caso.fichaOperativa.creadoEn).toLocaleDateString('es-CR', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </strong>
            </span>
          )}
        </div>
      </div>

      {tieneDolorReal && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 max-w-md">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1" />
          <p className="leading-relaxed">
            Principal dolor detectado:{' '}
            <strong className="font-semibold text-slate-900 dark:text-white">
              {principal.dolor}
            </strong>{' '}
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              (Score {principal.score})
            </span>
            .
          </p>
        </div>
      )}
    </section>
  );
};
