import { CONFIG } from '../config/constants';
import type { RespuestaServicio } from '../types';
import type {
  DolorRankingMentor,
  EmprendimientoResumenMentor,
  ExplicabilidadSHAP,
  NivelScore,
} from '../types/mentor';

const ETAPAS_LABEL: Record<string, string> = {
  contextualizacion: 'Fase 0 - Diagnóstico en curso',
  resumen_por_confirmar: 'Fase 0 - Resumen por confirmar',
  resumen_confirmado: 'Fase 0 - Resumen confirmado',
  aei: 'Fase AEI',
  mvp: 'Fase MVP',
  apm: 'Fase APM',
};

function normalizarNivel(nivel: unknown, score: number): NivelScore {
  if (nivel === 'Alto' || nivel === 'Medio' || nivel === 'Bajo') return nivel;
  if (score >= 12) return 'Alto';
  if (score >= 8) return 'Medio';
  return 'Bajo';
}

function mapearDolorMentor(d: any): DolorRankingMentor {
  const importancia = typeof d.importancia === 'number' ? d.importancia : 0;
  const satisfaccion = typeof d.satisfaccion === 'number' ? d.satisfaccion : 0;
  const score = typeof d.score === 'number' ? d.score : importancia + Math.max(importancia - satisfaccion, 0);

  return {
    id: String(d.id),
    dolor: String(d.dolor ?? d.nombre ?? 'Sin nombre'),
    importancia,
    satisfaccion,
    score,
    nivel: normalizarNivel(d.nivel, score),
    citaChat: String(d.citaChat ?? d.cita ?? 'Sin cita registrada'),
    chatMessageId: d.chatMessageId ? String(d.chatMessageId) : undefined,
  };
}

function mapearEmprendimientoMentor(raw: any): EmprendimientoResumenMentor {
  const dolores: DolorRankingMentor[] = Array.isArray(raw.dolores)
    ? raw.dolores.map(mapearDolorMentor)
    : [];

  const principal = dolores[0];
  const scorePrincipal = principal?.score ?? 0;
  const nivelPrincipal = principal?.nivel ?? 'Bajo';
  const cambios = typeof raw.cambios_desde_revision === 'number' ? raw.cambios_desde_revision : 0;
  const etapa = String(raw.etapa ?? 'contextualizacion');

  return {
    id: String(raw.id),
    nombre: String(raw.nombre ?? `Emprendimiento #${raw.id}`),
    dolorPrincipal: principal?.dolor ?? 'Sin dolores detectados aún',
    estadoBadge: etapa === 'resumen_confirmado' ? 'Listo para revisión' : cambios > 0 ? 'Con novedades' : '',
    score: scorePrincipal,
    nivelScore: nivelPrincipal,
    cambiosNota: cambios > 0 ? `Cambios desde tu última revisión: ${cambios}` : '',
    progresoFase: ETAPAS_LABEL[etapa] ?? `Etapa: ${etapa}`,
    porcentajeListo: etapa === 'resumen_confirmado' ? 100 : dolores.length > 0 ? 65 : 20,
    fichaOperativa: {
      razonSocial: String(raw.nombre ?? `Emprendimiento #${raw.id}`),
      sector: Array.isArray(raw.etiquetas) && raw.etiquetas.length > 0 ? raw.etiquetas.join(' · ') : 'Por definir',
      fundador: String(raw.fundador ?? 'Emprendedor'),
      colaboradores: 0,
      resumenModelo: principal
        ? `Principal dolor detectado: ${principal.dolor} (Score ${scorePrincipal}).`
        : 'Aún no hay diagnóstico registrado en el chat.',
    },
    dolores,
  };
}

/**
 * Extrae el arreglo de emprendimientos sin importar el nivel de anidación de Visione Flow
 * (ej. { data: { output: { data: [...] } } } o { data: [...] } o [...]).
 */
function extraerListaCruda(json: unknown): any[] {
  const raiz: any = Array.isArray(json) ? json[0] : json;
  if (!raiz || typeof raiz !== 'object') return [];

  if (Array.isArray(json)) return json;
  if (Array.isArray(raiz.data?.output?.data)) return raiz.data.output.data;
  if (Array.isArray(raiz.output?.data)) return raiz.output.data;
  if (Array.isArray(raiz.data)) return raiz.data;
  if (Array.isArray(raiz.output)) return raiz.output;
  return [];
}

/**
 * Calcula la explicabilidad SHAP/LIME dinámicamente a partir del dolor principal del caso activo.
 */
export function calcularExplicabilidad(caso: EmprendimientoResumenMentor | null): ExplicabilidadSHAP {
  const principal = caso?.dolores[0];
  if (!principal) {
    return {
      formula: 'Fórmula oportunidad = imp + máx(imp - sat, 0)',
      dolorPrincipal: 'Sin dolor principal todavía',
      descripcion: 'Cuando el emprendedor converse con el asistente y se detecten dolores, aquí verás el desglose del puntaje.',
      impactoImportancia: '+0.0',
      brechaSatisfaccion: '+0.0',
      confianzaModelo: 0,
    };
  }

  const brecha = Math.max(principal.importancia - principal.satisfaccion, 0);
  return {
    formula: 'Fórmula oportunidad = imp + máx(imp - sat, 0)',
    dolorPrincipal: principal.dolor,
    descripcion: `El modelo prioriza "${principal.dolor}" por su satisfacción actual (${principal.satisfaccion}/10) frente a una importancia de ${principal.importancia}/10, generando un puntaje de oportunidad de ${principal.score}.`,
    impactoImportancia: `+${(principal.importancia / 10).toFixed(1)}`,
    brechaSatisfaccion: `+${(brecha / 10).toFixed(1)}`,
    confianzaModelo: 90,
  };
}

/**
 * Flujo 5b: Obtiene la lista de emprendimientos y sus dolores reales desde Visione Flow / Supabase.
 */
export async function obtenerVistaMentor(
  emprendimientoId?: string
): Promise<RespuestaServicio<EmprendimientoResumenMentor[]>> {
  const url = CONFIG.WEBHOOK_MENTOR_VISTA_URL;
  if (!url) {
    return {
      exito: false,
      error: {
        codigo: 'WEBHOOK_NO_CONFIGURADO',
        mensaje: 'El flujo de vista del mentor no está configurado (VITE_WEBHOOK_MENTOR_VISTA_URL).',
      },
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CONFIG.WEBHOOK_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: emprendimientoId ? String(emprendimientoId) : 'all' }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        exito: false,
        error: {
          codigo: String(response.status),
          mensaje: `Error al cargar la vista del mentor (${response.status}).`,
        },
      };
    }

    const json = await response.json().catch(() => null);
    const listaCruda = extraerListaCruda(json);
    return {
      exito: true,
      datos: listaCruda.map(mapearEmprendimientoMentor),
    };
  } catch (err: any) {
    const timeout = err?.name === 'AbortError';
    return {
      exito: false,
      error: {
        codigo: timeout ? 'TIMEOUT' : 'NETWORK_ERROR',
        mensaje: timeout
          ? 'La consulta al servidor tardó demasiado.'
          : 'No se pudo conectar con el flujo del mentor.',
        detalle: err?.message,
      },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Helper compartido para enviar acciones del mentor (Flujo 5c) a Visione Flow.
 * Empaqueta el payload JSON dentro de `message` porque el Webhook de Visione Flow
 * descarta los campos raíz adicionales.
 */
async function postAccionMentor(payload: Record<string, unknown>): Promise<RespuestaServicio<unknown>> {
  const url = CONFIG.WEBHOOK_MENTOR_DECISION_URL;
  if (!url) {
    return {
      exito: false,
      error: {
        codigo: 'WEBHOOK_NO_CONFIGURADO',
        mensaje: 'El flujo de decisión del mentor no está configurado (VITE_WEBHOOK_MENTOR_DECISION_URL).',
      },
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CONFIG.WEBHOOK_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: JSON.stringify(payload) }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        exito: false,
        error: {
          codigo: String(response.status),
          mensaje: `El flujo del mentor respondió con error (${response.status}).`,
        },
      };
    }

    const datos = await response.json().catch(() => ({}));
    return { exito: true, datos };
  } catch (err: any) {
    const timeout = err?.name === 'AbortError';
    return {
      exito: false,
      error: {
        codigo: timeout ? 'TIMEOUT' : 'NETWORK_ERROR',
        mensaje: timeout
          ? 'La acción tardó demasiado en procesarse.'
          : 'No se pudo conectar con el flujo de decisión del mentor.',
        detalle: err?.message,
      },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Flujo 5c (Rack 2): Envía una sugerencia de ajuste de score para que la IA recalcule.
 */
export async function enviarAjusteScoreMentor(params: {
  emprendimientoId: string;
  mentorId: string;
  dolorId: string;
  importanciaSugerida: number;
  satisfaccionSugerida: number;
  motivo: string;
}): Promise<RespuestaServicio<unknown>> {
  if (!params.motivo.trim()) {
    return {
      exito: false,
      error: {
        codigo: 'MOTIVO_OBLIGATORIO',
        mensaje: 'El motivo del ajuste es obligatorio.',
      },
    };
  }

  return postAccionMentor({
    tipo: 'ajuste_score',
    origen: 'flujo5c',
    emprendimiento_id: Number(params.emprendimientoId) || params.emprendimientoId,
    mentor_id: params.mentorId,
    dolor_id: params.dolorId,
    importancia_sugerida: params.importanciaSugerida,
    satisfaccion_sugerida: params.satisfaccionSugerida,
    motivo: params.motivo.trim(),
  });
}

/**
 * Flujo 5c (Rack 4): Registra la nota metodológica y decisión del mentor.
 */
export async function registrarDecisionMentor(params: {
  emprendimientoId: string;
  mentorId: string;
  nota: string;
  decision: 'avanzar_aei' | 'nueva_prueba' | 'reformular';
}): Promise<RespuestaServicio<unknown>> {
  if (!params.nota.trim()) {
    return {
      exito: false,
      error: {
        codigo: 'NOTA_OBLIGATORIA',
        mensaje: 'La nota metodológica es obligatoria.',
      },
    };
  }

  return postAccionMentor({
    tipo: 'decision_mentor',
    origen: 'flujo5c',
    emprendimiento_id: Number(params.emprendimientoId) || params.emprendimientoId,
    mentor_id: params.mentorId,
    nota: params.nota.trim(),
    decision: params.decision,
  });
}
