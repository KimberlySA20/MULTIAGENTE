import React, { useState } from 'react';
import { MessageSquare, ClipboardList } from 'lucide-react';
import { EmprendimientoProvider, useEmprendimiento } from '../context/EmprendimientoContext';
import { StepperEtapas } from '../components/StepperEtapas';
import { BannerEstadoEmprendimiento } from '../components/BannerEstadoEmprendimiento';
import { ChatPanel } from '../components/Chat/ChatPanel';
import { TarjetaEtiquetas } from '../components/PanelDiagnostico/TarjetaEtiquetas';
import { TarjetaRanking } from '../components/PanelDiagnostico/TarjetaRanking';
import { TarjetaSugerencia } from '../components/PanelDiagnostico/TarjetaSugerencia';
import { ToastNotification } from '../components/Common/ToastNotification';
import { SkeletonCard } from '../components/Common/SkeletonCard';

interface VistaEmprendedorProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const VistaEmprendedorContenido: React.FC<VistaEmprendedorProps> = ({ isDarkMode, toggleDarkMode }) => {
  const { cargando, errorGlobal, limpiarError, reintentar } = useEmprendimiento();
  const [tabMovil, setTabMovil] = useState<'chat' | 'diagnostico'>('chat');

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Barra superior con Stepper */}
      <StepperEtapas isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />

      {/* Banner contextual de estado */}
      <BannerEstadoEmprendimiento />

      {/* Contenido principal: Grilla de 12 columnas en escritorio; 2 pestañas en móvil */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-20 md:pb-6">
        {cargando ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <SkeletonCard rows={6} />
            </div>
            <div className="lg:col-span-7 space-y-6">
              <SkeletonCard rows={2} />
              <SkeletonCard rows={3} />
              <SkeletonCard rows={2} />
            </div>
          </div>
        ) : (
          <>
            {/* Vista Móvil (< 768px) */}
            <div className="md:hidden">
              {tabMovil === 'chat' ? (
                <div className="flex flex-col">
                  <ChatPanel />
                </div>
              ) : (
                <div className="space-y-4 flex flex-col">
                  <TarjetaEtiquetas />
                  <TarjetaRanking />
                  <TarjetaSugerencia />
                </div>
              )}
            </div>

            {/* Vista Escritorio (>= 768px, intacta) */}
            <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Columna Izquierda: Chat (5 columnas en desktop) */}
              <div className="lg:col-span-5 flex flex-col">
                <ChatPanel />
              </div>

              {/* Columna Derecha: Panel de Diagnóstico (7 columnas) */}
              <div className="lg:col-span-7 space-y-6 flex flex-col">
                <TarjetaEtiquetas />
                <TarjetaRanking />
                <TarjetaSugerencia />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Barra inferior fija en móvil (< 768px) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 pb-[env(safe-area-inset-bottom)]"
      >
        <button
          type="button"
          onClick={() => setTabMovil('chat')}
          className={`min-h-[48px] flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
            tabMovil === 'chat'
              ? 'text-teal-700 dark:text-teal-400 border-t-2 border-teal-600 dark:border-teal-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Chat
        </button>
        <button
          type="button"
          onClick={() => setTabMovil('diagnostico')}
          className={`min-h-[48px] flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
            tabMovil === 'diagnostico'
              ? 'text-teal-700 dark:text-teal-400 border-t-2 border-teal-600 dark:border-teal-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          Mi diagnóstico
        </button>
      </nav>

      {/* Notificación no bloqueante de errores */}
      <ToastNotification
        error={errorGlobal}
        onCerrar={limpiarError}
        onReintentar={reintentar}
      />
    </div>
  );
};

export const VistaEmprendedor: React.FC<VistaEmprendedorProps> = (props) => {
  return (
    <EmprendimientoProvider>
      <VistaEmprendedorContenido {...props} />
    </EmprendimientoProvider>
  );
};

export default VistaEmprendedor;
