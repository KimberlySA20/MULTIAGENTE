import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle2, Info } from 'lucide-react';

export interface ItemNotificacion {
  id: string;
  titulo: string;
  detalle: string;
  tipo?: 'info' | 'exito';
}

interface NotificacionesDropdownProps {
  items: ItemNotificacion[];
}

export const NotificacionesDropdown: React.FC<NotificacionesDropdownProps> = ({ items }) => {
  const [abierto, setAbierto] = useState(false);
  const [leidas, setLeidas] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setAbierto(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const haySinLeer = items.length > 0 && !leidas;

  const toggleMenu = () => {
    setAbierto((prev) => {
      if (!prev) setLeidas(true);
      return !prev;
    });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggleMenu}
        aria-label="Notificaciones"
        className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors relative"
      >
        <Bell className="w-4 h-4" />
        {haySinLeer && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-teal-500" />
        )}
      </button>

      {abierto && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Notificaciones
            </span>
            <span className="text-[11px] text-slate-400">
              {items.length} {items.length === 1 ? 'aviso' : 'avisos'}
            </span>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {items.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No tenés notificaciones nuevas por el momento.
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="px-4 py-3 flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  {item.tipo === 'exito' ? (
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {item.titulo}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.detalle}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
