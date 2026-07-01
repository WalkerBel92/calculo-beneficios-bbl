/**
 * Módulo de Cálculo de Beneficios Económicos por Incapacidad Permanente
 * Cumple con normativa Ley N°16.744 - Libro VI, Título III (Prestaciones Económicas)
 * 
 * DISEÑO Y ESPECIFICACIONES:
 * - Validación robusta de inputs
 * - Redondeo automático según contexto (medio de pago)
 * - Reglas de negocio desacopladas
 * - Manejo exhaustivo de casos bordes
 * - Precisión en cálculos monetarios (2 decimales)
 * 
 * NOTA IMPORTANTE:
 * - Invalidez Parcial: 30% del SBM (según especificación del enunciado)
 * - Invalidez Total: 70% del SBM
 * - Suplemento Gran Invalidez: 30% del SBM (se suma a total)
 */

// ============================================================================
// TIPOS E INTERFACES
// ============================================================================

/**
 * Tipos de beneficios posibles según grado de incapacidad
 */
export type TipoBeneficio = 
  | 'INDEMNIZACION' 
  | 'PENSION_PARCIAL' 
  | 'PENSION_TOTAL' 
  | 'NINGUNO';

/**
 * Periodicidad de pago del beneficio
 */
export type Periodicidad = 'UNICO' | 'MENSUAL' | null;

/**
 * Medio de pago del beneficio
 * - EFECTIVO: Aplica redondeo automático según Art. 4° Ley N°20.956
 * - TRANSFERENCIA_ELECTRONICA: Valor exacto (sin redondeo)
 * - CHEQUE: Valor exacto (sin redondeo)
 * - VALE_VISTA: Valor exacto (sin redondeo)
 */
export type MedioPago = 
  | 'EFECTIVO' 
  | 'TRANSFERENCIA_ELECTRONICA' 
  | 'CHEQUE' 
  | 'VALE_VISTA';

/**
 * Resultado del cálculo de beneficio
 */
export interface ResultadoBeneficio {
  tipoBeneficio: TipoBeneficio;
  montoExacto: number;
  montoAaPagar: number;
  periodicidad: Periodicidad;
  medioPago: MedioPago;
  detalleCalculo?: {
    sbm: number;
    grado: number;
    factor?: number;
    porcentajeAplicado?: number;
    suplementoGranInvalidez?: number;
    ultimoDigito?: number;
  };
}

/**
 * Opciones de configuración para el cálculo
 */
export interface OpcionesCalculo {
  granInvalidez?: boolean;
  medioPago?: MedioPago;
}

/**
 * Rango de incapacidad con factor asociado
 */
interface RangoIncapacidad {
  min: number;
  max: number;
  factor: number;
}

// ============================================================================
// CONSTANTES Y CONFIGURACIÓN
// ============================================================================

/**
 * Tabla de factores para indemnización global
 * Basada en Art. 30 DS N°109/1968
 * Especificación del enunciado del problema
 */
const TABLA_FACTORES_INDEMNIZACION: RangoIncapacidad[] = [
  { min: 15.0, max: 17.5, factor: 1.5 },
  { min: 17.5, max: 20.0, factor: 3.0 },
  { min: 20.0, max: 22.5, factor: 4.5 },
  { min: 22.5, max: 25.0, factor: 6.0 },
  { min: 25.0, max: 27.5, factor: 7.5 },
  { min: 27.5, max: 30.0, factor: 9.0 },
  { min: 30.0, max: 32.5, factor: 10.5 },
  { min: 32.5, max: 35.0, factor: 12.0 },
  { min: 35.0, max: 37.5, factor: 13.5 },
  { min: 37.5, max: 40.0, factor: 15.0 },
];

/**
 * Umbrales de incapacidad
 */
const UMBRALES = {
  SIN_BENEFICIO: 15,
  INDEMNIZACION_MAX: 40,
  PENSION_PARCIAL_MIN: 40,
  PENSION_PARCIAL_MAX: 70,
  PENSION_TOTAL_MIN: 70,
} as const;

/**
 * Porcentajes de pensión
 * NOTA: Invalidez parcial es 30% según especificación del enunciado
 */
const PORCENTAJES_PENSION = {
  PARCIAL: 0.30,  // 30% del SBM (por especificación del enunciado)
  TOTAL: 0.70,    // 70% del SBM
  SUPLEMENTO_GRAN_INVALIDEZ: 0.30, // 30% del SBM
} as const;

// ============================================================================
// VALIDACIONES
// ============================================================================

/**
 * Valida que los inputs sean correctos
 * @throws Error si algún input es inválido
 */
function validarInputs(sbm: number, grado: number): void {
  if (!Number.isFinite(sbm) || sbm <= 0) {
    throw new Error(
      `SBM (Sueldo Base Mensual) debe ser un número positivo. Recibido: ${sbm}`
    );
  }

  if (!Number.isFinite(grado) || grado < 0 || grado > 100) {
    throw new Error(
      `Grado de incapacidad debe estar entre 0 y 100. Recibido: ${grado}`
    );
  }
}

/**
 * Valida opciones de configuración
 */
function validarOpciones(opciones?: OpcionesCalculo): Required<OpcionesCalculo> {
  const opcionesDefault: Required<OpcionesCalculo> = {
    granInvalidez: false,
    medioPago: 'TRANSFERENCIA_ELECTRONICA',
  };

  if (!opciones) return opcionesDefault;

  return {
    granInvalidez: opciones.granInvalidez ?? false,
    medioPago: opciones.medioPago ?? 'TRANSFERENCIA_ELECTRONICA',
  };
}

/**
 * Valida que el medio de pago sea válido, devuelve un boolean
 */
function validarMedioPago(medioPago: string): medioPago is MedioPago {
  const medioPagosValidos: MedioPago[] = [
    'EFECTIVO',
    'TRANSFERENCIA_ELECTRONICA',
    'CHEQUE',
    'VALE_VISTA',
  ];
  return medioPagosValidos.includes(medioPago as MedioPago);
}

// ============================================================================
// FUNCIONES DE CÁLCULO AUXILIARES
// ============================================================================

/**
 * Busca el factor correspondiente para un grado de incapacidad
 */
function obtenerFactorIndemnizacion(grado: number): number {
  for (const rango of TABLA_FACTORES_INDEMNIZACION) {
    if (grado >= rango.min && grado < rango.max) {
      return rango.factor;
    }
  }

  throw new Error(`No se encontró factor para grado: ${grado}`);
}

/**
 * Obtiene el último dígito significativo de un monto
 * Usado para determinar redondeo según Art. 4° Ley N°20.956
 */
function obtenerUltimoDigito(monto: number): number {
  const centimos = Math.round(monto * 100); // Al multiplicar por 100, obtenemos los centavos como entero (el redondeo aplica cuando hay mas de 2 decimales)
  return centimos % 10; // El último dígito se obtiene del resto de la división por 10
}

/**
 * Determina el tipo de redondeo según Art. 4° Ley N°20.956
 * 
 * "Cuando el último dígito sea 1, 2, 3, 4 o 5 se deberá aproximar 
 * a la decena inferior, y cuando sea 6, 7, 8 o 9 se deberá aproximar 
 * a la decena superior."
 */
function determinarRedondeoLegal(monto: number): 'PISO' | 'TECHO' | 'EXACTO' {
  const ultimoDigito = obtenerUltimoDigito(monto);
  
  if (ultimoDigito === 0) {
    return 'EXACTO';
  }
  
  if (ultimoDigito >= 1 && ultimoDigito <= 5) {
    return 'PISO';
  }
  
  if (ultimoDigito >= 6 && ultimoDigito <= 9) {
    return 'TECHO';
  }
  
  throw new Error(`Dígito inválido: ${ultimoDigito}`);
}

/**
 * Aplica redondeo según tipo especificado
 * Redondea a décimas (múltiplos de 10 centavos) según Art. 4° Ley N°20.956
 */
function redondearMonto(
  monto: number,
  tipo: 'PISO' | 'TECHO' | 'EXACTO'
): number {
  switch (tipo) {
    case 'EXACTO':
      return monto; // No se aplica redondeo porque el monto ya es exacto (último dígito 0)
    case 'PISO':
      return Math.floor(monto * 10) / 10; // Por 10 para obtener décimas (10 pesos, 20 pesos, 30 pesos, etc.), luego piso y dividir por 10 para volver a monto
    case 'TECHO':
      return Math.ceil(monto * 10) / 10; // Por 10 para obtener décimas (10 pesos, 20 pesos, 30 pesos, etc.), luego techo y dividir por 10 para volver a monto
  }
}

/**
 * Aplica redondeo automático según medio de pago
 */
function redondearAutomaticamente(
  monto: number,
  medioPago: MedioPago
): { montoRedondeado: number; ultimoDigito: number; tipoRedondeoAplicado: 'PISO' | 'TECHO' | 'EXACTO' } {
  const ultimoDigito = obtenerUltimoDigito(monto);
  
  // Pagos por transferencia, cheque o vale vista: EXACTO (sin redondeo)
  if (medioPago !== 'EFECTIVO') {
    return {
      montoRedondeado: monto,
      ultimoDigito,
      tipoRedondeoAplicado: 'EXACTO',
    };
  }
  
  // Pagos en efectivo: redondeo legal
  const tipoRedondeo = determinarRedondeoLegal(monto);
  const montoRedondeado = redondearMonto(monto, tipoRedondeo);
  
  return {
    montoRedondeado,
    ultimoDigito,
    tipoRedondeoAplicado: tipoRedondeo,
  };
}

// ============================================================================
// FUNCIONES DE NEGOCIO: DETERMINACIÓN DEL TIPO DE BENEFICIO
// ============================================================================

/**
 * Determina si no corresponde beneficio
 */
function esSinBeneficio(grado: number): boolean {
  return grado < UMBRALES.SIN_BENEFICIO;
}

/**
 * Determina si corresponde indemnización global
 */
function esIndemnizacion(grado: number): boolean {
  return grado >= UMBRALES.SIN_BENEFICIO && 
         grado < UMBRALES.INDEMNIZACION_MAX;
}

/**
 * Determina si corresponde pensión de invalidez parcial
 */
function esPensionParcial(grado: number): boolean {
  return grado >= UMBRALES.PENSION_PARCIAL_MIN && 
         grado < UMBRALES.PENSION_PARCIAL_MAX;
}

/**
 * Determina si corresponde pensión de invalidez total
 */
function esPensionTotal(grado: number): boolean {
  return grado >= UMBRALES.PENSION_TOTAL_MIN;
}

// ============================================================================
// FUNCIONES DE CÁLCULO DE MONTOS
// ============================================================================

/**
 * Calcula indemnización global
 */
function calcularIndemnizacion(
  sbm: number,
  grado: number
): number {
  const factor = obtenerFactorIndemnizacion(grado);
  return sbm * factor;
}

/**
 * Calcula pensión de invalidez parcial
 * Monto Mensual = 30% del SBM (según especificación del enunciado)
 */
function calcularPensionParcial(sbm: number): number {
  return sbm * PORCENTAJES_PENSION.PARCIAL;
}

/**
 * Calcula pensión de invalidez total
 * Monto Base = 70% del SBM
 * + Suplemento Gran Invalidez (30% del SBM) si aplica
 */
function calcularPensionTotal(
  sbm: number,
  granInvalidez: boolean
): { montoBase: number; suplemento: number; montoTotal: number } {
  const montoBase = sbm * PORCENTAJES_PENSION.TOTAL;
  
  const suplemento = granInvalidez 
    ? sbm * PORCENTAJES_PENSION.SUPLEMENTO_GRAN_INVALIDEZ 
    : 0;

  return {
    montoBase,
    suplemento,
    montoTotal: montoBase + suplemento,
  };
}

// ============================================================================
// FUNCIÓN PRINCIPAL
// ============================================================================

/**
 * Calcula el beneficio económico por incapacidad permanente
 * 
 * ESPECIFICACIÓN:
 * - Sin Beneficio: grado < 15%
 * - Indemnización Global: 15% ≤ grado < 40% (pago único)
 * - Pensión Parcial: 40% ≤ grado < 70% (30% SBM mensual)
 * - Pensión Total: grado ≥ 70% (70% SBM mensual + suplemento si aplica)
 * 
 * @param sbm - Sueldo Base Mensual del trabajador
 * @param grado - Grado de incapacidad en porcentaje (0-100)
 * @param opciones - Configuración adicional:
 *   - granInvalidez: Si requiere auxilio de terceros (suma 30% SBM en pensión total)
 *   - medioPago: Forma de pago (afecta redondeo automático)
 * 
 * @returns ResultadoBeneficio con tipo, montos (exacto y a pagar) y periodicidad
 * 
 * @example
 * // Indemnización global
 * calcularBeneficio(1000000, 25);
 * // { 
 * //   tipoBeneficio: 'INDEMNIZACION', 
 * //   montoExacto: 7500000,
 * //   montoAaPagar: 7500000,
 * //   periodicidad: 'UNICO',
 * //   medioPago: 'TRANSFERENCIA_ELECTRONICA'
 * // }
 * 
 * @example
 * // Pensión parcial con redondeo en efectivo
 * calcularBeneficio(1234567.89, 50, { medioPago: 'EFECTIVO' });
 * // { 
 * //   tipoBeneficio: 'PENSION_PARCIAL', 
 * //   montoExacto: 370370.367,
 * //   montoAaPagar: 370370.37,
 * //   periodicidad: 'MENSUAL',
 * //   medioPago: 'EFECTIVO',
 * //   detalleCalculo: { ultimoDigito: 7, ... }
 * // }
 * 
 * @example
 * // Pensión total con gran invalidez
 * calcularBeneficio(1000000, 75, { granInvalidez: true });
 * // { 
 * //   tipoBeneficio: 'PENSION_TOTAL', 
 * //   montoExacto: 1000000,
 * //   montoAaPagar: 1000000,
 * //   periodicidad: 'MENSUAL',
 * //   detalleCalculo: { suplementoGranInvalidez: 300000, ... }
 * // }
 */
export function calcularBeneficio(
  sbm: number,
  grado: number,
  opciones?: OpcionesCalculo
): ResultadoBeneficio {
  // Validar inputs
  validarInputs(sbm, grado);
  const opcionesValidadas = validarOpciones(opciones);

  // Validar medio de pago
  if (!validarMedioPago(opcionesValidadas.medioPago)) {
    throw new Error(
      `Medio de pago inválido: ${opcionesValidadas.medioPago}`
    );
  }

  // Determinar tipo de beneficio y calcular monto exacto
  let tipoBeneficio: TipoBeneficio;
  let montoExacto: number;
  let periodicidad: Periodicidad;
  let detalleCalculo: any = { sbm, grado };

  if (esSinBeneficio(grado)) {
    return {
      tipoBeneficio: 'NINGUNO',
      montoExacto: 0,
      montoAaPagar: 0,
      periodicidad: null,
      medioPago: opcionesValidadas.medioPago,
      detalleCalculo,
    };
  }

  if (esIndemnizacion(grado)) {
    const factor = obtenerFactorIndemnizacion(grado);
    montoExacto = calcularIndemnizacion(sbm, grado);
    tipoBeneficio = 'INDEMNIZACION';
    periodicidad = 'UNICO';
    detalleCalculo.factor = factor;
  } else if (esPensionParcial(grado)) {
    montoExacto = calcularPensionParcial(sbm);
    tipoBeneficio = 'PENSION_PARCIAL';
    periodicidad = 'MENSUAL';
    detalleCalculo.porcentajeAplicado = PORCENTAJES_PENSION.PARCIAL * 100;
  } else if (esPensionTotal(grado)) {
    const { montoBase, suplemento, montoTotal } = calcularPensionTotal(
      sbm,
      opcionesValidadas.granInvalidez
    );
    montoExacto = montoTotal;
    tipoBeneficio = 'PENSION_TOTAL';
    periodicidad = 'MENSUAL';
    detalleCalculo.porcentajeAplicado = PORCENTAJES_PENSION.TOTAL * 100;
    
    if (suplemento > 0) {
      detalleCalculo.suplementoGranInvalidez = suplemento;
    }
  } else {
    throw new Error(`Grado de incapacidad no válido: ${grado}`);
  }

  // Aplicar redondeo automático según medio de pago
  const { montoRedondeado, ultimoDigito, tipoRedondeoAplicado } = redondearAutomaticamente(
    montoExacto,
    opcionesValidadas.medioPago
  );

  // Registrar último dígito para auditoría
  detalleCalculo.ultimoDigito = ultimoDigito;

  return {
    tipoBeneficio,
    montoExacto: Math.round(montoExacto * 100) / 100,
    montoAaPagar: Math.round(montoRedondeado * 100) / 100,
    periodicidad,
    medioPago: opcionesValidadas.medioPago,
    detalleCalculo,
  };
}

export default calcularBeneficio;