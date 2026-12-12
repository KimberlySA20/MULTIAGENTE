import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import { MentorNavbar } from '../../components/Mentor/MentorNavbar';
import { MigasMentor } from '../../components/Mentor/MigasMentor';
import { EncabezadoCasoMentor } from '../../components/Mentor/EncabezadoCasoMentor';
import { TablaRankingMentor } from '../../components/Mentor/TablaRankingMentor';
import { TarjetaExplicabilidad } from '../../components/Mentor/TarjetaExplicabilidad';
import { ModuloRackAjusteScore } from '../../components/Mentor/ModuloRackAjusteScore';
import { ModuloRackDecisionMentor } from '../../components/Mentor/ModuloRackDecisionMentor';
import { ModalVerChat } from '../../components/Mentor/ModalVerChat';
import { SkeletonCard } from '../../components/Common/SkeletonCard';
import { ToastNotification } from '../../components/Common/ToastNotification';
import type { DolorRankingMentor } from '../../types/mentor';
import { useAuth } from '../../context/AuthContext';
import { useMentor } from '../../context/MentorContext';
import {
  calcularExplicabilidad,
  enviarAjusteScoreMentor,
  registrarDecisionMentor,
} from '../../services/mentorService';

interface DetalleEmprendimientoMentorProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const DetalleEmprendimientoMentor: React.FC<DetalleEmprendimientoMentorProps> = ({
  isDarkMode,
  toggleDarkMode,
}) => {
  const { id } = useParams<{ id: string }>();
  const { usuario } = useAuth();
  const { casos, cargando, error, recargar, limpiarError } = useMentor();
  const [dolorParaChat, setDolorParaChat] = useState<DolorRankingMentor | null>(null);
  const [errorAccion, setErrorAccion] = useState<{ codigo: string; mensaje: string } | null>(null);
  const [tabMovil, setTabMovil] = useState<'dolores' | 'ajustar' | 'decision'>('dolores');

  const casoActivo = casos.find((c) => c.id === id) || null;
  const explicabilidad = calcularExplicabilidad(casoActivo);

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
    setErrorAccion(null);
    const resp = await enviarAjusteScoreMentor({
      emprendimientoId: casoActivo.id,
      mentorId: mentorIdUuid,
      dolorId,
      importanciaSugerida: imp,
      satisfaccionSugerida: sat,
      motivo,
    });

    if (!resp.exito) {
      setErrorAccion(resp.error ?? { codigo: 'AJUSTE_ERROR', mensaje: 'No se pudo enviar el ajuste de score.' });
      return false;
    }

    await recargar();
    return true;
  };

  const handleRegistrarDecision = async (
    instruccion: string,
    decision: 'avanzar_aei' | 'nueva_prueba' | 'reformular'
  ): Promise<boolean> => {
    if (!casoActivo) return false;
    setErrorAccion(null);
    const resp = await registrarDecisionMentor({
      emprendimientoId: casoActivo.id,
      mentorId: mentorIdUuid,
      nota: instruccion,
      decision,
    });

    if (!resp.exito) {
      setErrorAccion(resp.error ?? { codigo: 'DECISION_ERROR', mensaje: 'No se pudo registrar la decisión.' });
      return false;
    }

    await recargar();
    return true;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <MentorNavbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {cargando && !casoActivo ? (
          <div className="space-y-4">
            <SkeletonCard rows={2} />
            <SkeletonCard rows={5} />
          </div>
        ) : !casoActivo ? (
          <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Emprendimiento no encontrado
            </p>
            <Link
              to="/mentor"
              className="inline-flex items-center px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
            >
              Volver a mis emprendimientos
            </Link>
          </div>
        ) : (
          <>
            {/* ==================== VISTA MÓVIL (< 768px) ==================== */}
            <div className="md:hidden space-y-4">
              {/* Encabezado compacto y fijo */}
              <div className="sticky top-14 z-20 -mx-4 px-4 py-3 bg-[#F8FAFC]/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2">
                  <Link
                    to="/mentor"
                    className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Volver
                  </Link>
                  <h1 className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {casoActivo.nombre}
                  </h1>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {casoActivo.fichaOperativa.fundador || 'Sin datos'} · Etapa: {casoActivo.progresoFase}
                  {casoActivo.fichaOperativa.creadoEn
                    ? ` · ${new Date(casoActivo.fichaOperativa.creadoEn).toLocaleDateString('es-CR', {
                        day: 'numeric',
                        month: 'short',
                      })}`
                    : ''}
                </p>

                {casoActivo.dolores[0] && casoActivo.dolores[0].score > 0 && (
                  <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2 truncate">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="truncate">
                      {casoActivo.dolores[0].dolor} · <strong className="text-emerald-600 dark:text-emerald-400">Score {casoActivo.dolores[0].score}</strong>
                    </span>
                  </div>
                )}

                {/* Segmented Control (3 pestañas) */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  {[
                    { id: 'dolores', label: 'Dolores' },
                    { id: 'ajustar', label: 'Ajustar score' },
                    { id: 'decision', label: 'Decisión' },
                  ].map((tab) => {
                    const activo = tabMovil === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTabMovil(tab.id as 'dolores' | 'ajustar' | 'decision')}
                        className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                          activo
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contenido de la pestaña activa en móvil */}
              {tabMovil === 'dolores' && (
                <div className="space-y-4">
                  {casoActivo.dolores.length === 0 ? (
                    <div className="p-6 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
                      Aún no hay dolores registrados.
                    </div>
                  ) : (
                    casoActivo.dolores.map((d) => (
                      <article
                        key={d.id}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {d.dolor}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                              d.nivel === 'Alto'
                                ? 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                                : d.nivel === 'Medio'
                                ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
                                : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {d.nivel}
                          </span>
                        </div>

                        {/* 3 cajas iguales */}
                        <div className="grid grid-cols-3 gap-2">
                          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-center">
                            <span className="block text-xs text-slate-500 dark:text-slate-400">IMP.</span>
                            <span className="block text-xl font-bold text-slate-900 dark:text-white">{d.importancia}</span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-center">
                            <span className="block text-xs text-slate-500 dark:text-slate-400">SAT.</span>
                            <span className="block text-xl font-bold text-slate-900 dark:text-white">{d.satisfaccion}</span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-center">
                            <span className="block text-xs text-emerald-700 dark:text-emerald-300">SCORE</span>
                            <span className="block text-xl font-bold text-emerald-700 dark:text-emerald-300">{d.score}</span>
                          </div>
                        </div>

                        <p className="text-sm italic text-slate-600 dark:text-slate-300">
                          "{d.citaChat}"
                        </p>

                        <button
                          type="button"
                          onClick={() => setDolorParaChat(d)}
                          className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2"
                        >
                          <MessageSquare className="w-4 h-4" />
                          Ver chat
                        </button>
                      </article>
                    ))
                  )}
                  <TarjetaExplicabilidad explicabilidad={explicabilidad} />
                </div>
              )}

              {tabMovil === 'ajustar' && (
                <ModuloRackAjusteScore
                  dolores={casoActivo.dolores}
                  onEnviarSugerencia={handleEnviarSugerencia}
                />
              )}

              {tabMovil === 'decision' && (
                <ModuloRackDecisionMentor
                  onRegistrarDecision={handleRegistrarDecision}
                />
              )}
            </div>

            {/* ==================== VISTA ESCRITORIO (>= 768px, intacta) ==================== */}
            <div className="hidden md:block space-y-6">
              <MigasMentor nombreEmprendimiento={casoActivo.nombre} />

              {/* Encabezado a todo el ancho */}
              <EncabezadoCasoMentor caso={casoActivo} />

              {/* Dos columnas en escritorio (~60% / ~40%) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Columna izquierda (~60%): Ranking + Cálculo del score */}
                <div className="lg:col-span-7 space-y-6">
                  <TablaRankingMentor
                    nombreEmprendimiento={casoActivo.nombre}
                    dolores={casoActivo.dolores}
                    onAbrirChat={(dolor) => setDolorParaChat(dolor)}
                  />

                  <TarjetaExplicabilidad explicabilidad={explicabilidad} />
                </div>

                {/* Columna derecha (~40%): Ajuste de score + Decisión del mentor */}
                <div className="lg:col-span-5 space-y-6">
                  <ModuloRackAjusteScore
                    dolores={casoActivo.dolores}
                    onEnviarSugerencia={handleEnviarSugerencia}
                  />

                  <ModuloRackDecisionMentor
                    onRegistrarDecision={handleRegistrarDecision}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <ModalVerChat
        dolor={dolorParaChat}
        nombreEmprendimiento={casoActivo?.nombre ?? ''}
        onCerrar={() => setDolorParaChat(null)}
      />

      <ToastNotification
        error={errorAccion || error}
        onCerrar={() => {
          setErrorAccion(null);
          limpiarError();
        }}
        onReintentar={recargar}
      />
    </div>
  );
};

export default DetalleEmprendimientoMentor;
