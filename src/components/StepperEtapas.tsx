import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, LogOut, Bell } from 'lucide-react';
import { NotificacionesDropdown, type ItemNotificacion } from './Common/NotificacionesDropdown';
import { useEmprendimiento } from '../context/EmprendimientoContext';
import { useAuth } from '../context/AuthContext';

interface StepperEtapasProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const StepperEtapas: React.FC<StepperEtapasProps> = ({ isDarkMode, toggleDarkMode }) => {
  const { estado } = useEmprendimiento();
  const { usuario, cerrarSesion } = useAuth();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuMovilAbierto(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const notificaciones: ItemNotificacion[] = [];
  if (estado?.notaMentor) {
    notificaciones.push({
      id: `nota-${estado.notaMentor.id}`,
      titulo: `Mensaje de ${estado.notaMentor.mentorNombre}`,
      detalle: estado.notaMentor.texto,
      tipo: 'exito',
    });
  }
  if (estado?.estadoNotificacionMentor === 'confirmada') {
    notificaciones.push({
      id: 'aviso-confirmado',
      titulo: 'Resumen enviado al mentor',
      detalle: 'Tu mentor ya recibió el aviso para revisar tu diagnóstico.',
      tipo: 'exito',
    });
  }
  const pendientes = estado?.sugerencias.filter((s) => s.estado === 'pendiente').length ?? 0;
  if (pendientes > 0) {
    notificaciones.push({
      id: 'sugerencias-pendientes',
      titulo: `${pendientes} sugerencia(s) de la IA`,
      detalle: 'Revisá las sugerencias pendientes en tu panel de diagnóstico.',
      tipo: 'info',
    });
  }

  return (
    <header className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-[1280px] w-full mx-auto px-3 sm:px-6 h-14 md:h-auto md:py-3 flex items-center justify-between gap-2 sm:gap-3">
        {/* Lado izquierdo: Isotipo con paleta Executive Precision */}
        <div className="flex items-center gap-2.5 whitespace-nowrap">
          <div className="w-8 h-8 rounded-lg bg-[#4B7F84] text-[#10D8E4] flex items-center justify-center shadow-xs shrink-0">
            {/* Ícono de gráfica ascendente */}
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
              />
            </svg>
          </div>
          <h1 className="text-sm sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight">
            Plataforma Emprendedores
          </h1>
        </div>

        {/* Lado derecho: Rótulo Vista: Emprendedor, toggle sol/luna y botón avatar redondo */}
        <div className="flex items-center gap-2 sm:gap-3.5 text-xs sm:text-sm">

          {/* Rótulo de vista del usuario */}
          <div className="hidden min-[400px]:inline-flex text-slate-500 dark:text-slate-400 text-xs sm:text-[13.5px]">
            Vista: <span className="text-slate-700 dark:text-slate-200 font-medium ml-1">Emprendedor</span>
          </div>

          {/* Selector accesible de tema claro/oscuro con interruptor visual */}
          <button
            onClick={toggleDarkMode}
            type="button"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600 transition-all cursor-pointer shadow-2xs focus:outline-hidden focus:ring-2 focus:ring-[#4B7F84]"
            title={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label={`Alternar a modo ${isDarkMode ? 'claro' : 'oscuro'}`}
          >
            {isDarkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400 animate-spin-once" />
                <span className="text-[12px] font-medium hidden sm:inline">Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#4B7F84]" />
                <span className="text-[12px] font-medium hidden sm:inline">Oscuro</span>
              </>
            )}
          </button>

          {/* Notificaciones (escritorio) */}
          <div className="hidden md:block">
            <NotificacionesDropdown items={notificaciones} />
          </div>

          {/* Avatar circular + menú móvil */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuMovilAbierto((prev) => !prev)}
              className="min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 flex items-center justify-center rounded-full md:pointer-events-none"
              title="Perfil del emprendedor"
              aria-label="Perfil de usuario"
            >
              <div className="w-8 h-8 rounded-full bg-[#4B7F84] hover:bg-[#3D686C] text-white flex items-center justify-center shadow-xs transition-colors">
                <svg
                  className="w-4.5 h-4.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </button>

            {menuMovilAbierto && (
              <div className="md:hidden absolute right-0 top-12 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 p-2 space-y-1">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {usuario?.nombreCompleto || 'Emprendedor'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                    <Bell className="w-3 h-3" />
                    {notificaciones.length} {notificaciones.length === 1 ? 'notificación' : 'notificaciones'}
                  </p>
                </div>
                {notificaciones.map((n) => (
                  <div key={n.id} className="px-3 py-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                    <p className="font-semibold">{n.titulo}</p>
                    <p className="text-slate-400 line-clamp-2">{n.detalle}</p>
                  </div>
                ))}
                {usuario && (
                  <button
                    type="button"
                    onClick={cerrarSesion}
                    className="w-full min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Cerrar sesión
                  </button>
                )}
              </div>
            )}
          </div>

          {usuario && (
            <button
              type="button"
              onClick={cerrarSesion}
              title={`Cerrar sesión (${usuario.nombreCompleto})`}
              aria-label="Cerrar sesión"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
