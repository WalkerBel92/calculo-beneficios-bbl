  import {
  calcularBeneficio,
} from '../src/calcularBeneficio';

describe('Cálculo de Beneficios por Incapacidad Permanente - Ley N°16.744', () => {
  
  // =========================================================================
  // SUITE: SIN BENEFICIO
  // =========================================================================
  describe('Sin Beneficio (Grado < 15%)', () => {
    test('debe retornar NINGUNO para grado 0%', () => {
      const resultado = calcularBeneficio(1000000, 0);
      
      console.log('Sin Indemnización - Resultado para grado 0%:', resultado);

      expect(resultado.tipoBeneficio).toBe('NINGUNO');
      expect(resultado.montoExacto).toBe(0);
      expect(resultado.montoAaPagar).toBe(0);
      expect(resultado.periodicidad).toBeNull();
    });

    test('debe retornar NINGUNO para grado 14.99%', () => {
      const resultado = calcularBeneficio(1000000, 14.99);
      
      expect(resultado.tipoBeneficio).toBe('NINGUNO');
      expect(resultado.montoExacto).toBe(0);
      expect(resultado.montoAaPagar).toBe(0);
    });
  });

  // =========================================================================
  // SUITE: INDEMNIZACIÓN GLOBAL
  // =========================================================================
  describe('Indemnización Global (15% ≤ Grado < 40%)', () => {
    
    test('debe calcular indemnización para grado 15% (factor 1.5)', () => {
      const resultado = calcularBeneficio(1000000, 15);
      
      console.log('Con Indemnización - Resultado para grado 15%:', resultado);

      expect(resultado.tipoBeneficio).toBe('INDEMNIZACION');
      expect(resultado.montoExacto).toBe(1500000);
      expect(resultado.montoAaPagar).toBe(1500000);
      expect(resultado.periodicidad).toBe('UNICO');
      expect(resultado.detalleCalculo?.factor).toBe(1.5);
    });

    test('debe calcular indemnización para grado 17.5% (factor 3.0)', () => {
      const resultado = calcularBeneficio(500000, 17.5);
      
      expect(resultado.tipoBeneficio).toBe('INDEMNIZACION');
      expect(resultado.montoExacto).toBe(1500000);
      expect(resultado.detalleCalculo?.factor).toBe(3.0);
    });

    test('debe calcular indemnización para grado 20% (factor 4.5)', () => {
      const resultado = calcularBeneficio(2000000, 20);
      
      expect(resultado.montoExacto).toBe(9000000);
      expect(resultado.detalleCalculo?.factor).toBe(4.5);
    });

    test('debe calcular indemnización para grado 25% (factor 7.5)', () => {
      const resultado = calcularBeneficio(1000000, 25);
      
      expect(resultado.montoExacto).toBe(7500000);
      expect(resultado.detalleCalculo?.factor).toBe(7.5);
    });

    test('debe calcular indemnización para grado 30% (factor 10.5)', () => {
      const resultado = calcularBeneficio(1000000, 30);
      
      expect(resultado.montoExacto).toBe(10500000);
      expect(resultado.detalleCalculo?.factor).toBe(10.5);
    });

    test('debe calcular indemnización para grado 37.5% (factor 15.0)', () => {
      const resultado = calcularBeneficio(1000000, 37.5);
      
      expect(resultado.montoExacto).toBe(15000000);
      expect(resultado.detalleCalculo?.factor).toBe(15.0);
    });

    test('debe calcular indemnización para grado 39.99% (factor 15.0)', () => {
      const resultado = calcularBeneficio(1000000, 39.99);
      
      expect(resultado.tipoBeneficio).toBe('INDEMNIZACION');
      expect(resultado.detalleCalculo?.factor).toBe(15.0);
    });

    test('debe incluir detalles de cálculo para indemnización', () => {
      const resultado = calcularBeneficio(1000000, 25);
      
      expect(resultado.detalleCalculo).toBeDefined();
      expect(resultado.detalleCalculo?.sbm).toBe(1000000);
      expect(resultado.detalleCalculo?.grado).toBe(25);
      expect(resultado.detalleCalculo?.factor).toBe(7.5);
    });
  });

  // =========================================================================
  // SUITE: PENSIÓN PARCIAL (30% según especificación del enunciado)
  // =========================================================================
  describe('Pensión de Invalidez Parcial (40% ≤ Grado < 70%) - 30% SBM', () => {
    
    test('debe calcular pensión parcial para grado 40% (30% del SBM)', () => {
      const sbm = 1000000;
      const resultado = calcularBeneficio(sbm, 40);
      
      console.log('Pensión Parcial - Resultado para grado 40%:', resultado);

      expect(resultado.tipoBeneficio).toBe('PENSION_PARCIAL');
      expect(resultado.montoExacto).toBe(300000);
      expect(resultado.montoAaPagar).toBe(300000);
      expect(resultado.periodicidad).toBe('MENSUAL');
      expect(resultado.detalleCalculo?.porcentajeAplicado).toBe(30);
    });

    test('debe calcular pensión parcial para grado 45%', () => {
      const sbm = 2000000;
      const resultado = calcularBeneficio(sbm, 45);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_PARCIAL');
      expect(resultado.montoExacto).toBe(600000);
      expect(resultado.detalleCalculo?.porcentajeAplicado).toBe(30);
    });

    test('debe calcular pensión parcial para grado 69.99%', () => {
      const sbm = 1000000;
      const resultado = calcularBeneficio(sbm, 69.99);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_PARCIAL');
      expect(resultado.montoExacto).toBe(300000);
      expect(resultado.detalleCalculo?.porcentajeAplicado).toBe(30);
    });

    test('debe manejar SBM con decimales en pensión parcial', () => {
      const sbm = 1234567.89;
      const resultado = calcularBeneficio(sbm, 40);
      
      const esperado = sbm * 0.30;
      expect(resultado.montoExacto).toBeCloseTo(esperado, 2);
    });
  });

  // =========================================================================
  // SUITE: PENSIÓN TOTAL
  // =========================================================================
  describe('Pensión de Invalidez Total (Grado ≥ 70%) - 70% SBM', () => {
    
    test('debe calcular pensión total para grado 70% (70% del SBM)', () => {
      const sbm = 1000000;
      const resultado = calcularBeneficio(sbm, 70);
      
      console.log('Pensión Total - Resultado para grado 70%:', resultado);

      expect(resultado.tipoBeneficio).toBe('PENSION_TOTAL');
      expect(resultado.montoExacto).toBe(700000);
      expect(resultado.montoAaPagar).toBe(700000);
      expect(resultado.periodicidad).toBe('MENSUAL');
      expect(resultado.detalleCalculo?.porcentajeAplicado).toBe(70);
    });

    test('debe calcular pensión total para grado 75%', () => {
      const sbm = 2000000;
      const resultado = calcularBeneficio(sbm, 75);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_TOTAL');
      expect(resultado.montoExacto).toBe(1400000);
    });

    test('debe calcular pensión total para grado 100%', () => {
      const sbm = 1000000;
      const resultado = calcularBeneficio(sbm, 100);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_TOTAL');
      expect(resultado.montoExacto).toBe(700000);
    });

    test('debe manejar SBM con decimales en pensión total', () => {
      const sbm = 1234567.89;
      const resultado = calcularBeneficio(sbm, 70);
      
      const esperado = sbm * 0.70;
      expect(resultado.montoExacto).toBeCloseTo(esperado, 2);
    });
  });

  // =========================================================================
  // SUITE: SUPLEMENTO GRAN INVALIDEZ
  // =========================================================================
  describe('Suplemento por Gran Invalidez (30% SBM adicional)', () => {
    
    test('debe sumar 30% del SBM si granInvalidez es true', () => {
      const sbm = 1000000;
      const resultado = calcularBeneficio(sbm, 70, { granInvalidez: true });
      
      console.log('Pensión Total con Gran Invalidez - Resultado:', resultado);

      const base = sbm * 0.70;      // 700.000
      const suplemento = sbm * 0.30; // 300.000
      const total = base + suplemento; // 1.000.000
      
      expect(resultado.montoExacto).toBe(total);
      expect(resultado.montoExacto).toBe(1000000);
      expect(resultado.detalleCalculo?.suplementoGranInvalidez).toBe(suplemento);
    });

    test('debe NO sumar suplemento si granInvalidez es false', () => {
      const sbm = 1000000;
      const resultado = calcularBeneficio(sbm, 70, { granInvalidez: false });
      
      expect(resultado.montoExacto).toBe(700000);
      expect(resultado.detalleCalculo?.suplementoGranInvalidez).toBeUndefined();
    });

    test('debe calcular suplemento correctamente en pensión total con gran invalidez', () => {
      const sbm = 2000000;
      const resultado = calcularBeneficio(sbm, 85, { granInvalidez: true });
      
      const base = sbm * 0.70;
      const suplemento = sbm * 0.30;
      
      expect(resultado.montoExacto).toBe(base + suplemento);
      expect(resultado.montoExacto).toBe(sbm);
    });

    test('NO debe aplicar suplemento en pensión parcial', () => {
      const sbm = 1000000;
      const resultado = calcularBeneficio(sbm, 50, { granInvalidez: true });
      
      expect(resultado.montoExacto).toBe(300000);
      expect(resultado.detalleCalculo?.suplementoGranInvalidez).toBeUndefined();
    });

    test('NO debe aplicar suplemento en indemnización', () => {
      const sbm = 1000000;
      const resultado = calcularBeneficio(sbm, 30, { granInvalidez: true });
      
      expect(resultado.montoExacto).toBe(10500000);
      expect(resultado.detalleCalculo?.suplementoGranInvalidez).toBeUndefined();
    });
  });

  // =========================================================================
  // SUITE: REDONDEO AUTOMÁTICO SEGÚN MEDIO DE PAGO
  // =========================================================================
  describe('Redondeo Automático según Medio de Pago', () => {
    
    test('TRANSFERENCIA_ELECTRONICA: debe ser valor EXACTO (sin redondeo)', () => {
      const resultado = calcularBeneficio(1000000.99, 70, {
        medioPago: 'TRANSFERENCIA_ELECTRONICA',
      });
      
      console.log('TRANSFERENCIA_ELECTRONICA - Resultado:', resultado);

      expect(resultado.montoExacto).toBe(resultado.montoAaPagar);
    });

    test('CHEQUE: debe ser valor EXACTO (sin redondeo)', () => {
      const resultado = calcularBeneficio(1000000.99, 70, {
        medioPago: 'CHEQUE',
      });
      
      expect(resultado.montoExacto).toBe(resultado.montoAaPagar);
    });

    test('VALE_VISTA: debe ser valor EXACTO (sin redondeo)', () => {
      const resultado = calcularBeneficio(1000000.99, 70, {
        medioPago: 'VALE_VISTA',
      });
      
      expect(resultado.montoExacto).toBe(resultado.montoAaPagar);
    });

    test('EFECTIVO: debe aplicar redondeo automático (último dígito 1-5 → PISO)', () => {
      const sbm = 1000000.10; // Genera último dígito 3: 1000000.10 × 0.30 = 300000.03
      const resultado = calcularBeneficio(sbm, 40, {
        medioPago: 'EFECTIVO',
      });
      
      console.log('EFECTIVO - Resultado para grado 40% con redondeo PISO:', resultado);

      // Verificar que se aplicó redondeo PISO
      expect(resultado.detalleCalculo?.ultimoDigito).toBe(3);
      expect(resultado.montoAaPagar).toBe(300000);
    });

    test('EFECTIVO: debe aplicar redondeo automático (último dígito 6-9 → TECHO)', () => {
      const sbm = 1000000.90; // Genera último dígito 7: 1000000.90 × 0.30 = 300000.27
      const resultado = calcularBeneficio(sbm, 40, {
        medioPago: 'EFECTIVO',
      });
      
      console.log('EFECTIVO - Resultado para grado 40% con redondeo TECHO:', resultado);

      // Verificar que se aplicó redondeo TECHO
      expect(resultado.detalleCalculo?.ultimoDigito).toBe(7);
      expect(resultado.montoAaPagar).toBe(300000.3);
    });

    test('debe registrar último dígito para auditoría', () => {
      const resultado = calcularBeneficio(1234567.89, 70, {
        medioPago: 'EFECTIVO',
      });
      
      expect(resultado.detalleCalculo?.ultimoDigito).toBeDefined();
      expect(resultado.detalleCalculo?.ultimoDigito).toBeGreaterThanOrEqual(0);
      expect(resultado.detalleCalculo?.ultimoDigito).toBeLessThanOrEqual(9);
    });

    test('defecto debe ser TRANSFERENCIA_ELECTRONICA (sin redondeo)', () => {
      const resultado = calcularBeneficio(1000000.99, 70);
      
      expect(resultado.medioPago).toBe('TRANSFERENCIA_ELECTRONICA');
      expect(resultado.montoExacto).toBe(resultado.montoAaPagar);
    });
  });

  // =========================================================================
  // SUITE: VALIDACIONES Y CASOS BORDES
  // =========================================================================
  describe('Validaciones y Casos Bordes', () => {
    
    test('debe lanzar error si SBM es negativo', () => {
      expect(() => calcularBeneficio(-1000000, 50)).toThrow(
        /SBM.*debe ser un número positivo/
      );
    });

    test('debe lanzar error si SBM es cero', () => {
      expect(() => calcularBeneficio(0, 50)).toThrow(
        /SBM.*debe ser un número positivo/
      );
    });

    test('debe lanzar error si SBM no es un número finito', () => {
      expect(() => calcularBeneficio(Infinity, 50)).toThrow(
        /SBM.*debe ser un número positivo/
      );
    });

    test('debe lanzar error si grado es negativo', () => {
      expect(() => calcularBeneficio(1000000, -1)).toThrow(
        /Grado.*debe estar entre 0 y 100/
      );
    });

    test('debe lanzar error si grado es mayor a 100', () => {
      expect(() => calcularBeneficio(1000000, 101)).toThrow(
        /Grado.*debe estar entre 0 y 100/
      );
    });

    test('debe lanzar error si grado no es un número finito', () => {
      expect(() => calcularBeneficio(1000000, NaN)).toThrow(
        /Grado.*debe estar entre 0 y 100/
      );
    });

    test('debe aceptar valores exactos en límites (0 y 100)', () => {
      expect(() => calcularBeneficio(1000000, 0)).not.toThrow();
      expect(() => calcularBeneficio(1000000, 100)).not.toThrow();
    });

    test('debe manejar SBM muy pequeño', () => {
      const resultado = calcularBeneficio(0.01, 70);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_TOTAL');
      expect(resultado.montoExacto).toBeGreaterThan(0);
    });

    test('debe manejar SBM muy grande', () => {
      const sbm = 999999999999;
      const resultado = calcularBeneficio(sbm, 70);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_TOTAL');
      expect(resultado.montoExacto).toBeCloseTo(sbm * 0.70, 2);
    });

    test('debe lanzar error si medio de pago es inválido', () => {
      expect(() => 
        calcularBeneficio(1000000, 70, { medioPago: 'BITCOIN' as any })
      ).toThrow(/Medio de pago inválido/);
    });
  });

  // =========================================================================
  // SUITE: CONTINUIDAD ENTRE RANGOS
  // =========================================================================
  describe('Continuidad y Transición entre Rangos', () => {
    
    test('debe transicionar correctamente de 14.99% a 15%', () => {
      const sbm = 1000000;
      const sinBeneficio = calcularBeneficio(sbm, 14.99);
      const conBeneficio = calcularBeneficio(sbm, 15);
      
      expect(sinBeneficio.tipoBeneficio).toBe('NINGUNO');
      expect(conBeneficio.tipoBeneficio).toBe('INDEMNIZACION');
      expect(conBeneficio.montoExacto).toBeGreaterThan(sinBeneficio.montoExacto);
    });

    test('debe transicionar correctamente de 39.99% a 40%', () => {
      const sbm = 1000000;
      const indemnizacion = calcularBeneficio(sbm, 39.99);
      const pension = calcularBeneficio(sbm, 40);
      
      expect(indemnizacion.tipoBeneficio).toBe('INDEMNIZACION');
      expect(indemnizacion.periodicidad).toBe('UNICO');
      expect(pension.tipoBeneficio).toBe('PENSION_PARCIAL');
      expect(pension.periodicidad).toBe('MENSUAL');
    });

    test('debe transicionar correctamente de 69.99% a 70%', () => {
      const sbm = 1000000;
      const parcial = calcularBeneficio(sbm, 69.99);
      const total = calcularBeneficio(sbm, 70);
      
      expect(parcial.tipoBeneficio).toBe('PENSION_PARCIAL');
      expect(total.tipoBeneficio).toBe('PENSION_TOTAL');
      expect(total.montoExacto).toBeGreaterThan(parcial.montoExacto);
    });
  });

  // =========================================================================
  // SUITE: PRECISIÓN Y CASOS REALES
  // =========================================================================
  describe('Precisión y Casos Reales del Negocio', () => {
    
    test('Caso Real 1: Trabajador con incapacidad parcial moderada', () => {
      const sbm = 1500000;
      const grado = 25;
      
      const resultado = calcularBeneficio(sbm, grado);
      
      expect(resultado.tipoBeneficio).toBe('INDEMNIZACION');
      expect(resultado.montoExacto).toBe(sbm * 7.5);
      expect(resultado.periodicidad).toBe('UNICO');
    });

    test('Caso Real 2: Trabajador con invalidez parcial severa', () => {
      const sbm = 2000000;
      const grado = 55;
      
      const resultado = calcularBeneficio(sbm, grado);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_PARCIAL');
      expect(resultado.montoExacto).toBe(600000); // 30% de 2M
      expect(resultado.periodicidad).toBe('MENSUAL');
    });

    test('Caso Real 3: Trabajador con gran invalidez', () => {
      const sbm = 1000000;
      const grado = 95;
      
      const resultado = calcularBeneficio(sbm, grado, { granInvalidez: true });
      
      expect(resultado.tipoBeneficio).toBe('PENSION_TOTAL');
      expect(resultado.montoExacto).toBe(1000000); // 70% + 30% = 100%
      expect(resultado.periodicidad).toBe('MENSUAL');
    });

    test('Caso Real 4: Pensión parcial con redondeo por efectivo', () => {
      const sbm = 1234567.89;
      const grado = 50;
      
      const resultado = calcularBeneficio(sbm, grado, { 
        medioPago: 'EFECTIVO' 
      });
      
      expect(resultado.tipoBeneficio).toBe('PENSION_PARCIAL');
      const esperado = sbm * 0.30;
      expect(resultado.montoExacto).toBeCloseTo(esperado, 2);
      expect(resultado.detalleCalculo?.ultimoDigito).toBeDefined();
    });

    test('Caso Real 5: Indemnización por transferencia (valor exacto)', () => {
      const sbm = 1000000.99;
      const grado = 25;
      
      const resultado = calcularBeneficio(sbm, grado, {
        medioPago: 'TRANSFERENCIA_ELECTRONICA',
      });
      
      expect(resultado.tipoBeneficio).toBe('INDEMNIZACION');
      expect(resultado.montoExacto).toBe(resultado.montoAaPagar);
    });
  });

  // =========================================================================
  // SUITE: ESTRUCTURA DE RESPUESTA
  // =========================================================================
  describe('Estructura de Respuesta', () => {
    
    test('debe retornar estructura completa para NINGUNO', () => {
      const resultado = calcularBeneficio(1000000, 10);
      
      expect(resultado).toHaveProperty('tipoBeneficio');
      expect(resultado).toHaveProperty('montoExacto');
      expect(resultado).toHaveProperty('montoAaPagar');
      expect(resultado).toHaveProperty('periodicidad');
      expect(resultado).toHaveProperty('medioPago');
      expect(resultado).toHaveProperty('detalleCalculo');
    });

    test('debe retornar estructura completa para INDEMNIZACION', () => {
      const resultado = calcularBeneficio(1000000, 25);
      
      expect(resultado.tipoBeneficio).toBe('INDEMNIZACION');
      expect(typeof resultado.montoExacto).toBe('number');
      expect(typeof resultado.montoAaPagar).toBe('number');
      expect(resultado.periodicidad).toBe('UNICO');
      expect(resultado.detalleCalculo?.factor).toBeDefined();
      expect(resultado.medioPago).toBe('TRANSFERENCIA_ELECTRONICA');
    });

    test('debe retornar estructura completa para PENSION_PARCIAL', () => {
      const resultado = calcularBeneficio(1000000, 50);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_PARCIAL');
      expect(typeof resultado.montoExacto).toBe('number');
      expect(typeof resultado.montoAaPagar).toBe('number');
      expect(resultado.periodicidad).toBe('MENSUAL');
      expect(resultado.detalleCalculo?.porcentajeAplicado).toBe(30);
    });

    test('debe retornar estructura completa para PENSION_TOTAL', () => {
      const resultado = calcularBeneficio(1000000, 70);
      
      expect(resultado.tipoBeneficio).toBe('PENSION_TOTAL');
      expect(typeof resultado.montoExacto).toBe('number');
      expect(typeof resultado.montoAaPagar).toBe('number');
      expect(resultado.periodicidad).toBe('MENSUAL');
      expect(resultado.detalleCalculo?.porcentajeAplicado).toBe(70);
    });
  });

  // =========================================================================
  // SUITE: CONSISTENCIA Y AUDITABILIDAD
  // =========================================================================
  describe('Consistencia y Auditabilidad', () => {
    
    test('mismo caso siempre retorna mismo resultado', () => {
      const resultado1 = calcularBeneficio(1234567.89, 50, { 
        medioPago: 'EFECTIVO' 
      });
      const resultado2 = calcularBeneficio(1234567.89, 50, { 
        medioPago: 'EFECTIVO' 
      });
      
      expect(resultado1).toEqual(resultado2);
    });

    test('debe documentar montos exacto y a pagar para auditoría', () => {
      const resultado = calcularBeneficio(1000000.77, 70, {
        medioPago: 'EFECTIVO',
      });
      
      expect(resultado.montoExacto).toBeDefined();
      expect(resultado.montoAaPagar).toBeDefined();
      expect(resultado.detalleCalculo?.ultimoDigito).toBeDefined();
    });

    test('montos exacto y a pagar deben ser iguales en transferencia', () => {
      const resultado = calcularBeneficio(1000000.99, 70, {
        medioPago: 'TRANSFERENCIA_ELECTRONICA',
      });
      
      expect(resultado.montoExacto).toBe(resultado.montoAaPagar);
    });
  });
});