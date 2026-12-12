import type { EmprendimientoResumenMentor } from '../types/mentor';

export type EtapaFiltro = 'Todas' | 'Fase 0' | 'AEI' | 'MVP' | 'APM';
export type EstadoFiltro = 'todos' | 'con_cambios' | 'listo_revisar' | 'sin_novedades';
export type OrdenFiltro = 'mayor_score' | 'mas_cambios' | 'nombre';

export interface FiltrosCartera {
  busqueda: string;
  etapa: EtapaFiltro;
  estado: EstadoFiltro;
  ordenar: OrdenFiltro;
}

export function obtenerEtapaAgrupada(progresoFase: string): Exclude<EtapaFiltro, 'Todas'> {
  const norm = (progresoFase || '').toLowerCase();
  if (norm === 'aei' || norm.includes('aei')) return 'AEI';
  if (norm === 'mvp' || norm.includes('mvp')) return 'MVP';
  if (norm === 'apm' || norm.includes('apm')) return 'APM';
  return 'Fase 0';
}

export function extraerCantidadCambios(cambiosNota?: string): number {
  if (!cambiosNota) return 0;
  const match = cambiosNota.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

export function filtrarYOrdenarCasos(
  casos: EmprendimientoResumenMentor[],
  filtros: FiltrosCartera
): EmprendimientoResumenMentor[] {
  const q = filtros.busqueda.trim().toLowerCase();

  const filtrados = casos.filter((caso) => {
    if (q) {
      const coincideNombre = caso.nombre.toLowerCase().includes(q);
      const coincideFundador = (caso.fichaOperativa.fundador || '').toLowerCase().includes(q);
      if (!coincideNombre && !coincideFundador) return false;
    }

    if (filtros.etapa !== 'Todas') {
      if (obtenerEtapaAgrupada(caso.progresoFase) !== filtros.etapa) return false;
    }

    const cambios = extraerCantidadCambios(caso.cambiosNota);
    const esListo = caso.estadoBadge === 'Listo para revisión';

    if (filtros.estado === 'con_cambios' && cambios === 0) return false;
    if (filtros.estado === 'listo_revisar' && !esListo) return false;
    if (filtros.estado === 'sin_novedades' && (cambios > 0 || esListo)) return false;

    return true;
  });

  return [...filtrados].sort((a, b) => {
    if (filtros.ordenar === 'mayor_score') {
      return b.score - a.score;
    }
    if (filtros.ordenar === 'mas_cambios') {
      return extraerCantidadCambios(b.cambiosNota) - extraerCantidadCambios(a.cambiosNota);
    }
    return a.nombre.localeCompare(b.nombre, 'es');
  });
}
