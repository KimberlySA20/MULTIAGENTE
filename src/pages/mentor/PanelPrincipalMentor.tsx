import React, { useMemo, useState } from 'react';
import { MentorNavbar } from '../../components/Mentor/MentorNavbar';
import { ResumenCartera } from '../../components/Mentor/ResumenCartera';
import { BarraFiltrosCartera } from '../../components/Mentor/BarraFiltrosCartera';
import { TarjetaCasoMentor } from '../../components/Mentor/TarjetaCasoMentor';
import { SkeletonCard } from '../../components/Common/SkeletonCard';
import { ToastNotification } from '../../components/Common/ToastNotification';
import { useMentor } from '../../context/MentorContext';
import { filtrarYOrdenarCasos, type FiltrosCartera } from '../../utils/filtrarCasosMentor';

interface PanelPrincipalMentorProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const FILTROS_INICIALES: FiltrosCartera = {
  busqueda: '',
  etapa: 'Todas',
  estado: 'todos',
  ordenar: 'mayor_score',
};

export const PanelPrincipalMentor: React.FC<PanelPrincipalMentorProps> = ({
  isDarkMode,
  toggleDarkMode,
}) => {
  const { casos, cargando, error, recargar, limpiarError } = useMentor();
  const [filtros, setFiltros] = useState<FiltrosCartera>(FILTROS_INICIALES);

  const casosVisibles = useMemo(
    () => filtrarYOrdenarCasos(casos, filtros),
    [casos, filtros]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <MentorNavbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="pb-2 border-b border-slate-200/80 dark:border-slate-800">
          <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1">
            Panel Principal
          </p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Mis emprendimientos
          </h1>
        </div>

        <ResumenCartera casos={casos} />

        <BarraFiltrosCartera filtros={filtros} onChange={setFiltros} />

        {cargando && casos.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <SkeletonCard rows={4} />
            <SkeletonCard rows={4} />
            <SkeletonCard rows={4} />
          </div>
        ) : casos.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-sm">
            Aún no tenés emprendimientos asignados.
          </div>
        ) : casosVisibles.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Ningún emprendimiento coincide con los filtros.
            </p>
            <button
              type="button"
              onClick={() => setFiltros(FILTROS_INICIALES)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {casosVisibles.map((caso) => (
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
