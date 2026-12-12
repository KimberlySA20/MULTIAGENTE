import React from 'react';
import type { EmprendimientoResumenMentor } from '../../types/mentor';
import { Users, BellDot, CheckCircle2 } from 'lucide-react';

interface ResumenCarteraProps {
  casos: EmprendimientoResumenMentor[];
}

export const ResumenCartera: React.FC<ResumenCarteraProps> = ({ casos }) => {
  const total = casos.length;
  const conCambios = casos.filter((c) => Boolean(c.cambiosNota)).length;
  const listosParaRevisar = casos.filter((c) => c.estadoBadge === 'Listo para revisión').length;

  const tarjetas = [
    {
      titulo: 'Clientes asignados',
      valor: total,
      icono: Users,
      color: 'text-slate-700 dark:text-slate-200',
      fondo: 'bg-slate-100 dark:bg-slate-800',
    },
    {
      titulo: 'Con cambios sin revisar',
      valor: conCambios,
      icono: BellDot,
      color: 'text-amber-700 dark:text-amber-300',
      fondo: 'bg-amber-50 dark:bg-amber-950/60',
    },
    {
      titulo: 'Listos para revisar',
      valor: listosParaRevisar,
      icono: CheckCircle2,
      color: 'text-teal-700 dark:text-teal-300',
      fondo: 'bg-teal-50 dark:bg-teal-950/60',
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 md:gap-4">
      {tarjetas.map((t) => {
        const Icono = t.icono;
        return (
          <div
            key={t.titulo}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 md:p-4 flex items-center justify-between gap-2 shadow-xs"
          >
            <div className="min-w-0">
              <p className="text-[11px] md:text-xs font-medium text-slate-500 dark:text-slate-400 leading-tight">
                {t.titulo}
              </p>
              <p className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {t.valor}
              </p>
            </div>
            <div className={`hidden sm:flex w-10 h-10 rounded-xl items-center justify-center shrink-0 ${t.fondo} ${t.color}`}>
              <Icono className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
