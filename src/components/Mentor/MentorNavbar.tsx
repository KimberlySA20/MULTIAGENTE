import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, Sun, Moon, LogOut } from 'lucide-react';

interface MentorNavbarProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const MentorNavbar: React.FC<MentorNavbarProps> = ({
  isDarkMode,
  toggleDarkMode,
}) => {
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

  const iniciales = usuario?.nombreCompleto?.slice(0, 2).toUpperCase() || 'ME';

  return (
    <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-[1536px] mx-auto px-3 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-teal-600 dark:bg-teal-500 flex items-center justify-center text-white shadow-md shadow-teal-600/20">
            <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
          </div>
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-bold text-base md:text-[17px] tracking-tight text-slate-900 dark:text-white">
              PyME Flow
            </span>
            <span className="hidden min-[400px]:inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
              Plataforma Mentor
            </span>
          </div>
        </div>

        {/* Acciones y Perfil */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Badge Auditor (escritorio / tablet) */}
          <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
            Vista: Mentor <span className="font-bold">AUDITOR</span>
          </div>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Avatar y Cerrar sesión */}
          <div className="relative flex items-center gap-2 md:pl-2 md:border-l border-slate-200 dark:border-slate-800" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuMovilAbierto((prev) => !prev)}
              aria-label="Menú de usuario"
              className="min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 flex items-center justify-center rounded-full md:pointer-events-none"
            >
              {usuario?.avatarUrl ? (
                <img
                  src={usuario.avatarUrl}
                  alt={usuario.nombreCompleto}
                  className="w-8 h-8 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">
                  {iniciales}
                </div>
              )}
            </button>

            {/* Botón cerrar sesión directo en escritorio */}
            <button
              type="button"
              onClick={cerrarSesion}
              title="Cerrar sesión"
              className="hidden md:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {/* Menú desplegable en móvil */}
            {menuMovilAbierto && (
              <div className="md:hidden absolute right-0 top-12 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 p-2 space-y-1">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {usuario?.nombreCompleto || 'Mentor'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Vista: Mentor AUDITOR</p>
                </div>
                <button
                  type="button"
                  onClick={cerrarSesion}
                  className="w-full min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
