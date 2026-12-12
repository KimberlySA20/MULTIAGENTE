import React, { useEffect } from 'react';
import type { DolorRankingMentor } from '../../types/mentor';
import { X, Bot } from 'lucide-react';

interface ModalVerChatProps {
  dolor: DolorRankingMentor | null;
  nombreEmprendimiento: string;
  onCerrar: () => void;
}

export const ModalVerChat: React.FC<ModalVerChatProps> = ({
  dolor,
  nombreEmprendimiento,
  onCerrar,
}) => {
  useEffect(() => {
    if (!dolor) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dolor, onCerrar]);

  if (!dolor) return null;

  // Mensajes de contexto representativos del caso (sin modificar)
  const mensajesContexto = [
    {
      emisor: 'asistente',
      hora: '10:14 AM',
      texto: `Hola, bienvenido a la Fase 0 de diagnóstico. Contame sobre los mayores desafíos que enfrentás en el día a día operativo con ${nombreEmprendimiento}.`,
    },
    {
      emisor: 'emprendedor',
      hora: '10:16 AM',
      texto: `El mayor problema que tenemos ahora mismo es que los clientes nos pagan a 60 y 90 días. ${dolor.citaChat}. Eso nos frena todo el crecimiento.`,
    },
    {
      emisor: 'asistente',
      hora: '10:17 AM',
      texto: `Entendido. Esto genera un desfase de caja severo. ¿Han probado implementar factoring, descuentos por pronto pago o recordatorios automáticos?`,
    },
    {
      emisor: 'emprendedor',
      hora: '10:19 AM',
      texto: `Intentamos enviar emails manuales pero se nos pasan las fechas porque todo lo llevamos desordenado. Nos consume muchísimo tiempo de seguimiento.`,
    },
  ];

  const inicialesEmprendedor = (nombreEmprendimiento || 'EM')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      onClick={onCerrar}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm transition-opacity animate-fade-in"
    >
      {/* Tarjeta / Modal centrado */}
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-[560px] w-full max-h-[88dvh] flex flex-col shadow-2xl overflow-hidden transition-colors"
      >
        {/* Cabecera */}
        <div className="px-5 pt-5 pb-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Evidencia detectada por IA
            </span>
            <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
              Respaldo en el chat — {dolor.dolor}
            </h3>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cuerpo con scroll interno */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-xs">
          {/* Caja de Evidencia (Cita Extraída) */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-500/60 dark:border-emerald-500/50">
            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-700/60 mb-2">
              CITA EXTRAÍDA
            </span>
            <p className="italic text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              "{dolor.citaChat}"
            </p>
          </div>

          {/* Burbujas de la conversación */}
          <div className="space-y-4">
            {mensajesContexto.map((msg, idx) => {
              const esAsistente = msg.emisor === 'asistente';

              return (
                <div
                  key={idx}
                  className={`flex gap-2.5 ${esAsistente ? 'items-start' : 'items-start flex-row-reverse'}`}
                >
                  {esAsistente ? (
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-400 mt-4">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-emerald-700 dark:bg-emerald-800 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-4">
                      {inicialesEmprendedor}
                    </div>
                  )}

                  <div className={`max-w-[85%] flex flex-col ${esAsistente ? 'items-start' : 'items-end'}`}>
                    <div className="flex items-center gap-2 mb-1 text-[10px] text-slate-500 dark:text-slate-400 px-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {esAsistente ? 'Asistente IA' : 'Emprendedor'}
                      </span>
                      <span>{msg.hora}</span>
                    </div>

                    <div
                      className={`px-3.5 py-2.5 rounded-2xl leading-relaxed border ${esAsistente
                        ? 'bg-slate-100 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-xs'
                        : 'bg-slate-200/80 dark:bg-slate-800 border-slate-300/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-tr-xs'
                        }`}
                    >
                      <p>{msg.texto}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pie con botón de cierre */}
        <div className="px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] md:pb-3.5 border-t border-slate-200/80 dark:border-slate-800/80 flex justify-end">
          <button
            type="button"
            onClick={onCerrar}
            className="min-h-[44px] md:min-h-0 px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
