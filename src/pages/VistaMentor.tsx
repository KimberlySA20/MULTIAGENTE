import React, { useState, useEffect, useCallback } from 'react';
import { MentorNavbar } from '../components/Mentor/MentorNavbar';
import { MentorSidebar } from '../components/Mentor/MentorSidebar';
import { PanelListaEmprendimientos } from '../components/Mentor/PanelListaEmprendimientos';
import { TablaRankingMentor } from '../components/Mentor/TablaRankingMentor';
import { TarjetaExplicabilidad } from '../components/Mentor/TarjetaExplicabilidad';
import { ModuloRackAjusteScore } from '../components/Mentor/ModuloRackAjusteScore';
import { ModuloRackDecisionMentor } from '../components/Mentor/ModuloRackDecisionMentor';
import { ModalVerChat } from '../components/Mentor/ModalVerChat';
import type { EmprendimientoResumenMentor, DolorRankingMentor } from '../types/mentor';
import { Cpu, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  obtenerVistaMentor,
  calcularExplicabilidad,
  enviarAjusteScoreMentor,
  registrarDecisionMentor,
} from '../services/mentorService';

interface VistaMentorProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const VistaMentor: React.FC<VistaMentorProps> = ({ isDarkMode, toggleDarkMode }) => {
  const { usuario } = useAuth();
  const [seccionSidebar, setSeccionSidebar] = useState<string>('diagnostico');
  const [casos, setCasos] = useState<EmprendimientoResumenMentor[]>([]);
  const [casoSeleccionadoId, setCasoSeleccionadoId] = useState<string>('');
  const [dolorParaChat, setDolorParaChat] = useState<DolorRankingMentor | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarCasos = useCallback(async () => {
    setCargando(true);
    setError(null);
    const resp = await obtenerVistaMentor();
    if (resp.exito && resp.datos) {
      setCasos(resp.datos);
      setCasoSeleccionadoId((prev) =>
        prev && resp.datos!.some((c) => c.id === prev) ? prev : (resp.datos![0]?.id ?? '')
      );
    } else {
      setError(resp.error?.mensaje || 'No se pudieron cargar los emprendimientos.');
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    cargarCasos();
  }, [cargarCasos]);

  const casoActivo = casos.find((c) => c.id === casoSeleccionadoId) || casos[0] || null;
  const explicabilidad = calcularExplicabilidad(casoActivo);

  const notificacionesMentor = casos
    .filter((c) => c.cambiosNota || c.estadoBadge === 'Listo para revisión')
    .map((c) => ({
      id: `notif-mentor-${c.id}`,
      titulo: c.nombre,
      detalle: c.cambiosNota || 'Resumen confirmado, listo para tu revisión.',
      tipo: (c.estadoBadge === 'Listo para revisión' ? 'exito' : 'info') as 'info' | 'exito',
    }));

  const mentorIdUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(usuario?.id ?? '')
      ? usuario!.id
      : '';

  const handleEnviarSugerencia = async (
    dolorId: string,
    imp: number,
    sat: number,
    motivo: string
  ): Promise<boolean> => {
    if (!casoActivo) return false;
    setError(null);
    const resp = await enviarAjusteScoreMentor({
      emprendimientoId: casoActivo.id,
      mentorId: mentorIdUuid,
      dolorId,
      importanciaSugerida: imp,
      satisfaccionSugerida: sat,
      motivo,
    });

    if (!resp.exito) {
      setError(resp.error?.mensaje || 'No se pudo enviar el ajuste de score.');
      return false;
    }

    await cargarCasos();
    return true;
  };

  const handleRegistrarDecision = async (
    instruccion: string,
    decision: 'avanzar_aei' | 'nueva_prueba' | 'reformular'
  ): Promise<boolean> => {
    if (!casoActivo) return false;
    setError(null);
    const resp = await registrarDecisionMentor({
      emprendimientoId: casoActivo.id,
      mentorId: mentorIdUuid,
      nota: instruccion,
      decision,
    });

    if (!resp.exito) {
      setError(resp.error?.mensaje || 'No se pudo registrar la decisión del mentor.');
      return false;
    }

    await cargarCasos();
    return true;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors">
      
      {/* Barra Superior */}
      <MentorNavbar
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        notificaciones={notificacionesMentor}
      />

      {/* Contenedor con Sidebar + Contenido */}
      <div className="flex-1 max-w-[1536px] w-full mx-auto flex">
        
        {/* Sidebar */}
        <MentorSidebar
          seccionActiva={seccionSidebar}
          setSeccionActiva={setSeccionSidebar}
        />

        {/* Contenido Principal */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
          
          {/* Cabecera Principal */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-slate-200/80 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider mb-1">
                <span>Diagnóstico Operativo</span>
                <span>›</span>
                <span>Supervisión Técnica</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Panel de Validación & Ranking de Dolores
              </h1>
            </div>

            {/* Badges de Algoritmo y Sync */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-medium border border-slate-200 dark:border-slate-700">
                <Cpu className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                IA Algoritmo: <span className="font-semibold">NLP-SHAP v2.4</span>
              </span>
              <button
                type="button"
                onClick={cargarCasos}
                disabled={cargando}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${cargando ? 'animate-spin' : ''}`} />
                {cargando ? 'Sincronizando...' : 'Actualizar datos'}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={cargarCasos}
                className="px-3 py-1 rounded-lg bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-900 font-medium text-xs"
              >
                Reintentar
              </button>
            </div>
          )}

          {cargando && casos.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-16 text-slate-500 dark:text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Cargando emprendimientos...</span>
            </div>
          ) : !casoActivo ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              No hay emprendimientos registrados todavía.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Columna Izquierda: Emprendimientos Asignados + Ficha Operativa */}
              <div className="lg:col-span-4">
                <PanelListaEmprendimientos
                  casos={casos}
                  casoSeleccionadoId={casoActivo.id}
                  onSeleccionarCaso={setCasoSeleccionadoId}
                />
              </div>

              {/* Columna Derecha: Ranking + Explicabilidad + RACK 2 + RACK 4 */}
              <div className="lg:col-span-8 space-y-6">
                {/* Tabla de Ranking de Dolores */}
                <TablaRankingMentor
                  nombreEmprendimiento={casoActivo.nombre}
                  dolores={casoActivo.dolores}
                  onAbrirChat={(dolor) => setDolorParaChat(dolor)}
                />

                {/* Tarjeta de Explicabilidad SHAP/LIME */}
                <TarjetaExplicabilidad explicabilidad={explicabilidad} />

                {/* RACK 2: Sugerir Ajuste de Score */}
                <ModuloRackAjusteScore
                  dolores={casoActivo.dolores}
                  onEnviarSugerencia={handleEnviarSugerencia}
                />

                {/* RACK 4: Comentario y Decisión del Mentor */}
                <ModuloRackDecisionMentor
                  onRegistrarDecision={handleRegistrarDecision}
                />
              </div>
            </div>
          )}

        </main>

      </div>

      {/* Modal / Drawer para consultar el respaldo en el chat */}
      <ModalVerChat
        dolor={dolorParaChat}
        nombreEmprendimiento={casoActivo?.nombre ?? ''}
        onCerrar={() => setDolorParaChat(null)}
      />

    </div>
  );
};

export default VistaMentor;
