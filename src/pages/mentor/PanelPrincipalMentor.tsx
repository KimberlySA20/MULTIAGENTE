import React, { useMemo } from 'react';
import { MentorNavbar } from '../../components/Mentor/MentorNavbar';
import { ResumenCartera } from '../../components/Mentor/ResumenCartera';
import { TarjetaCasoMentor } from '../../components/Mentor/TarjetaCasoMentor';
import { SkeletonCard } from '../../components/Common/SkeletonCard';
import { ToastNotification } from '../../components/Common/ToastNotification';
import { useMentor } from '../../context/MentorContext';

interface PanelPrincipalMentorProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const PanelPrincipalMentor: React.FC<PanelPrincipalMentorProps> = ({
  isDarkMode,
  toggleDarkMode,
}) => {
  const { casos, cargando, error, recargar, limpiarError } = useMentor();

  const casosOrdenados = useMemo(() => {
    const necesitaAtencion = (c: (typeof casos)[number]) =>
      Boolean(c.cambiosNota) || c.estadoBadge === 'Listo para revisión';

    return [...casos].sort((a, b) => {
      const aPrioridad = necesitaAtencion(a) ? 0 : 1;
      const bPrioridad = necesitaAtencion(b) ? 0 : 1;
      if (aPrioridad !== bPrioridad) return aPrioridad - bPrioridad;
      return a.nombre.localeCompare(b.nombre, 'es');
    });
  }, [casos]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <MentorNavbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="pb-2 border-b border-slate-200/80 dark:border-slate-800">
          <p className="text-[11px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider mb-1">
            Panel Principal
          </p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Mis emprendimientos
          </h1>
        </div>

        <ResumenCartera casos={casos} />

        {cargando && casos.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <SkeletonCard rows={4} />
            <SkeletonCard rows={4} />
            <SkeletonCard rows={4} />
          </div>
        ) : casosOrdenados.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-sm">
            Aún no tenés emprendimientos asignados.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {casosOrdenados.map((caso) => (
              <TarjetaCasoMentor key={caso.id} caso={caso} />
            ))}
          </div>
        )}
      </main>

      <ToastNotification
        error={error}
        onCerrar={limpiarError}
        onReintentar={recargar}
      />
    </div>
  );
};

export default PanelPrincipalMentor;
