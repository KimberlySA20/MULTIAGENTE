import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MentorNavbar } from '../../components/Mentor/MentorNavbar';
import { MigasMentor } from '../../components/Mentor/MigasMentor';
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
import { User, Calendar, Layers } from 'lucide-react';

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
            <MigasMentor nombreEmprendimiento={casoActivo.nombre} />

            {/* Ficha mínima superior */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {casoActivo.nombre}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    Fundador: {casoActivo.fichaOperativa.fundador || 'Sin datos'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Etapa: {casoActivo.progresoFase}
                  </span>
                  {casoActivo.fichaOperativa.creadoEn && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Creado:{' '}
                      {new Date(casoActivo.fichaOperativa.creadoEn).toLocaleDateString('es-CR', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  )}
                </div>
              </div>

              {casoActivo.fichaOperativa.resumenModelo && (
                <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 max-w-md">
                  {casoActivo.fichaOperativa.resumenModelo}
                </div>
              )}
            </section>

            {/* Contenido principal del caso */}
            <div className="space-y-6">
              <TablaRankingMentor
                nombreEmprendimiento={casoActivo.nombre}
                dolores={casoActivo.dolores}
                onAbrirChat={(dolor) => setDolorParaChat(dolor)}
              />

              <TarjetaExplicabilidad explicabilidad={explicabilidad} />

              <ModuloRackAjusteScore
                dolores={casoActivo.dolores}
                onEnviarSugerencia={handleEnviarSugerencia}
              />

              <ModuloRackDecisionMentor
                onRegistrarDecision={handleRegistrarDecision}
              />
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
