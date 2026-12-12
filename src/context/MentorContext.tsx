import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { EmprendimientoResumenMentor } from '../types/mentor';
import { obtenerVistaMentor } from '../services/mentorService';

interface MentorContextValue {
  casos: EmprendimientoResumenMentor[];
  cargando: boolean;
  error: { codigo: string; mensaje: string } | null;
  ultimaActualizacion: Date | null;
  recargar: () => Promise<void>;
  limpiarError: () => void;
}

const MentorContext = createContext<MentorContextValue | null>(null);

export const MentorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [casos, setCasos] = useState<EmprendimientoResumenMentor[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<{ codigo: string; mensaje: string } | null>(null);
  const [ultimaActualizacion, setUltimaActualizacion] = useState<Date | null>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const resp = await obtenerVistaMentor();
    if (resp.exito && resp.datos) {
      setCasos(resp.datos);
      setUltimaActualizacion(new Date());
    } else {
      setError(resp.error ?? { codigo: 'MENTOR_ERROR', mensaje: 'No se pudieron cargar los emprendimientos.' });
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const limpiarError = useCallback(() => setError(null), []);

  return (
    <MentorContext.Provider
      value={{
        casos,
        cargando,
        error,
        ultimaActualizacion,
        recargar,
        limpiarError,
      }}
    >
      {children}
    </MentorContext.Provider>
  );
};

export const useMentor = () => {
  const ctx = useContext(MentorContext);
  if (!ctx) {
    throw new Error('useMentor debe usarse dentro de un MentorProvider');
  }
  return ctx;
};
