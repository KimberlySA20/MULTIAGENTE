import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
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

            {/* Encabezado a todo el ancho */}
            <EncabezadoCasoMentor caso={casoActivo} />

            {/* Dos columnas en escritorio (~60% / ~40%); apiladas en móvil */}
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
