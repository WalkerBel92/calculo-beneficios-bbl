# Cálculo de Beneficios Económicos por Incapacidad Permanente

Sistema de cálculo de prestaciones económicas conforme a la **Ley N°16.744 - Libro VI, Título III** (Prestaciones Económicas por Incapacidad Permanente).

## 📋 Descripción

Este módulo automatiza el cálculo de beneficios económicos para trabajadores con incapacidad permanente según su grado de invalidez:

- **Indemnización Global**: Pago único para grados 15% hasta < 40%
- **Pensión de Invalidez Parcial**: 30% del SBM mensual para grados 40% hasta < 70%
- **Pensión de Invalidez Total**: 70% del SBM mensual para grados ≥ 70%
- **Suplemento por Gran Invalidez**: +30% del SBM si el paciente requiere auxilio de terceros (solo aplica en Pensión Total)

## 🚀 Instalación del servicio

### Requisitos
- Node.js 14+
- npm o yarn

### Pasos

1. **Clonar o descargar** el proyecto:
```bash
cd calcular-beneficio
```

2. **Instalar dependencias**:
```bash
npm install
```

3. **Ejecutar tests** (validar que todo funciona):
```bash
npm test
```

4. **Compilar TypeScript** (si es necesario):
```bash
npm run build
```

### Estructura del Proyecto

```
calcular-beneficio/
├── src/
│   └── calcularBeneficio.ts      # Módulo principal
├── test/
│   └── calcularBeneficio.test.ts # Suite de tests (55 casos)
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## 🔧 Uso

### Importar la función

```typescript
import { calcularBeneficio } from './src/calcularBeneficio';
```

### Ejemplos básicos

```typescript
// Indemnización (grado 25%)
const resultado = calcularBeneficio(1000000, 25);
// → { tipoBeneficio: 'INDEMNIZACION', montoExacto: 7500000, ... }

// Pensión parcial con redondeo en efectivo
const resultado = calcularBeneficio(1234567.89, 50, { medioPago: 'EFECTIVO' });
// → { tipoBeneficio: 'PENSION_PARCIAL', montoExacto: 370370.37, ... }

// Pensión total con gran invalidez
const resultado = calcularBeneficio(1000000, 75, { granInvalidez: true });
// → { tipoBeneficio: 'PENSION_TOTAL', montoExacto: 1000000, ... }
```

## ✅ Sistema de Validaciones

El sistema valida en **orden secuencial**, deteniendo la ejecución ante el primer error:

### 1️⃣ Validación de SBM (Sueldo Base Mensual)

```typescript
validarInputs(sbm, grado)
```

**Reglas:**
- Debe ser un número finito
- Debe ser mayor a 0 (positivo)
- No acepta: valores negativos, cero, NaN, Infinity

**Ejemplos de rechazo:**
```typescript
calcularBeneficio(-1000000, 50)   // ❌ SBM negativo
calcularBeneficio(0, 50)          // ❌ SBM cero
calcularBeneficio(Infinity, 50)   // ❌ SBM infinito
```

### 2️⃣ Validación de Grado de Incapacidad

```typescript
validarInputs(sbm, grado)
```

**Reglas:**
- Debe ser un número finito
- Debe estar entre 0 y 100 (inclusive)
- No acepta: negativos, mayores a 100, NaN

**Ejemplos de rechazo:**
```typescript
calcularBeneficio(1000000, -1)     // ❌ Grado negativo
calcularBeneficio(1000000, 101)    // ❌ Grado > 100
calcularBeneficio(1000000, NaN)    // ❌ Grado NaN
```

### 3️⃣ Validación de Opciones de Configuración

```typescript
validarOpciones(opciones?: OpcionesCalculo)
```

**Valores por defecto:**
- `granInvalidez`: false
- `medioPago`: 'TRANSFERENCIA_ELECTRONICA'

**Utilidad:** Asegura que siempre haya valores válidos, aunque el usuario no proporcione opciones.

### 4️⃣ Validación de Medio de Pago

```typescript
validarMedioPago(opcionesValidadas.medioPago)
```

**Medios permitidos:**
- EFECTIVO
- TRANSFERENCIA_ELECTRONICA
- CHEQUE
- VALE_VISTA

**Ejemplo de rechazo:**
```typescript
calcularBeneficio(1000000, 70, { medioPago: 'BITCOIN' })
// ❌ Medio de pago inválido: BITCOIN
```

---

## 📊 Flujo de Ejecución

### Diagrama de flujo

```
┌─────────────────────────────────────────────────────────┐
│ ENTRADA: SBM, Grado, Opciones                           │
└────────────────────┬────────────────────────────────────┘
                     ↓
        ┌────────────────────────────┐
        │ Validar Inputs (SBM, Grado)│
        └────────────┬───────────────┘
                     ↓
        ┌────────────────────────────┐
        │ Validar Opciones           │
        │ (granInvalidez, medioPago) │
        └────────────┬───────────────┘
                     ↓
        ┌────────────────────────────┐
        │ Validar Medio de Pago      │
        └────────────┬───────────────┘
                     ↓
        ┌────────────────────────────┐
        │ Determinar Tipo de Beneficio│
        └────────────┬───────────────┘
                     ↓
        ╔═══════════════════════════════════════╗
        ║ ¿Grado < 15%?                         ║
        ║ ├─ SÍ → NINGUNO (0)                   ║
        ║ ├─ 15% ≤ Grado < 40%?                 ║
        ║ │   ├─ SÍ → INDEMNIZACION             ║
        ║ │   └─ NO → 40% ≤ Grado < 70%?        ║
        ║ │       ├─ SÍ → PENSION_PARCIAL       ║
        ║ │       └─ NO → PENSION_TOTAL         ║
        ╚═══════════════════════════════════════╝
                     ↓
        ┌────────────────────────────┐
        │ Calcular Monto Exacto      │
        │ (sin redondeo)             │
        └────────────┬───────────────┘
                     ↓
        ┌────────────────────────────┐
        │ Obtener Último Dígito      │
        │ (para determinar redondeo) │
        └────────────┬───────────────┘
                     ↓
        ┌────────────────────────────┐
        │ Aplicar Redondeo según     │
        │ Medio de Pago              │
        └────────────┬───────────────┘
                     ↓
┌──────────────────────────────────────────────┐
│ SALIDA: ResultadoBeneficio                   │
│ {                                            │
│   tipoBeneficio,                             │
│   montoExacto,                               │
│   montoAaPagar,                              │
│   periodicidad,                              │
│   medioPago,                                 │
│   detalleCalculo                             │
│ }                                            │
└──────────────────────────────────────────────┘
```

### Paso a paso detallado

1. **Validaciones básicas** → Se rechazan inputs inválidos
2. **Determinación del tipo de beneficio** → Se calcula el monto exacto
3. **Obtención del último dígito** → Se analiza para determinar redondeo
4. **Aplicación del redondeo** → Según medio de pago (Art. 4° Ley N°20.956)
5. **Retorno de resultado** → Estructura completa con auditoría

---

## 🧪 Suite de Tests (55 casos)

Los tests validan **todas** las reglas de negocio y casos bordes.

### 📚 Suites de Testing

#### 1. Sin Beneficio (Grado < 15%)
- ✓ Grado 0% → NINGUNO
- ✓ Grado 14.99% → NINGUNO
- ✓ Grado 14% → NINGUNO

**Lógica:** Si el grado es menor al 15%, no hay beneficio económico.

#### 2. Indemnización Global (15% ≤ Grado < 40%)
- ✓ Factor 1.5 para grado 15%
- ✓ Factor 3.0 para grado 17.5%
- ✓ Factor 4.5 para grado 20%
- ✓ Factor 7.5 para grado 25%
- ✓ Factor 10.5 para grado 30%
- ✓ Factor 15.0 para grado 37.5% y 39.99%
- ✓ Incluye detalles de cálculo

**Lógica:** Pago único = SBM × Factor (según tabla)

#### 3. Pensión de Invalidez Parcial (40% ≤ Grado < 70%)
- ✓ Grado 40% → 30% del SBM
- ✓ Grado 45% → 30% del SBM
- ✓ Grado 69.99% → 30% del SBM
- ✓ Maneja SBM con decimales
- ✓ Porcentaje aplicado = 30%

**Lógica:** Pensión mensual = SBM × 30%

#### 4. Pensión de Invalidez Total (Grado ≥ 70%)
- ✓ Grado 70% → 70% del SBM
- ✓ Grado 75% → 70% del SBM
- ✓ Grado 100% → 70% del SBM
- ✓ Maneja SBM con decimales
- ✓ Porcentaje aplicado = 70%

**Lógica:** Pensión mensual = SBM × 70%

#### 5. Suplemento por Gran Invalidez (30% SBM adicional)
- ✓ `granInvalidez: true` → +30% del SBM en pensión total
- ✓ `granInvalidez: false` → Sin suplemento
- ✓ Monto total = 70% + 30% = 100% del SBM
- ✓ NO aplica en pensión parcial
- ✓ NO aplica en indemnización

**Lógica:** Si aplica gran invalidez en pensión total, suma 30% del SBM

#### 6. Redondeo Automático según Medio de Pago
- ✓ TRANSFERENCIA_ELECTRONICA → Valor exacto (sin redondeo)
- ✓ CHEQUE → Valor exacto (sin redondeo)
- ✓ VALE_VISTA → Valor exacto (sin redondeo)
- ✓ EFECTIVO → Redondeo legal (Art. 4° Ley N°20.956)
- ✓ Default → TRANSFERENCIA_ELECTRONICA
- ✓ Registra último dígito para auditoría

**Lógica:**
- Si último dígito = 0 → EXACTO (no cambios)
- Si último dígito = 1-5 → PISO (redondea hacia abajo a décima)
- Si último dígito = 6-9 → TECHO (redondea hacia arriba a décima)

#### 7. Validaciones y Casos Bordes
- ✓ SBM negativo → Error
- ✓ SBM cero → Error
- ✓ SBM no finito (Infinity) → Error
- ✓ Grado negativo → Error
- ✓ Grado > 100 → Error
- ✓ Grado NaN → Error
- ✓ Acepta grados 0 y 100 (límites)
- ✓ SBM muy pequeño (0.01) → Funciona
- ✓ SBM muy grande (999999999999) → Funciona
- ✓ Medio de pago inválido → Error

#### 8. Continuidad y Transición entre Rangos
- ✓ Transición 14.99% → 15% (sin beneficio → indemnización)
- ✓ Transición 39.99% → 40% (indemnización → pensión parcial)
- ✓ Transición 69.99% → 70% (pensión parcial → pensión total)

**Lógica:** Valida que los límites sean correctos y los cambios sean coherentes.

#### 9. Precisión y Casos Reales del Negocio
- ✓ Caso Real 1: Incapacidad parcial moderada (25%)
- ✓ Caso Real 2: Invalidez parcial severa (55%)
- ✓ Caso Real 3: Gran invalidez (95% + suplemento)
- ✓ Caso Real 4: Pensión parcial con redondeo en efectivo
- ✓ Caso Real 5: Indemnización por transferencia (exacto)

#### 10. Estructura de Respuesta
- ✓ Retorna estructura completa para NINGUNO
- ✓ Retorna estructura completa para INDEMNIZACION
- ✓ Retorna estructura completa para PENSION_PARCIAL
- ✓ Retorna estructura completa para PENSION_TOTAL

#### 11. Consistencia y Auditabilidad
- ✓ Mismo caso siempre retorna mismo resultado
- ✓ Documenta montos exacto y a pagar
- ✓ En transferencia: montos exacto y a pagar son iguales

---

## 📈 Ejemplo input y output

```typescript
// Trabajador con SBM de $1.234.567.89
// Grado de incapacidad: 50%
// Medio de pago: EFECTIVO

const resultado = calcularBeneficio(1234567.89, 50, { 
  medioPago: 'EFECTIVO' 
});

// Output:
{
  tipoBeneficio: 'PENSION_PARCIAL',
  montoExacto: 370370.367,        // SBM × 30%
  montoAaPagar: 370370.4,         // Redondeado (techo, último dígito 7)
  periodicidad: 'MENSUAL',
  medioPago: 'EFECTIVO',
  detalleCalculo: {
    sbm: 1234567.89,
    grado: 50,
    porcentajeAplicado: 30,
    ultimoDigito: 7
  }
}
```

---

## 🔐 Reglas de Negocio

### Tabla de Factores para Indemnización

| Grado | Factor |
|-------|--------|
| 15.0 - 17.4% | 1.5 |
| 17.5 - 19.9% | 3.0 |
| 20.0 - 22.4% | 4.5 |
| 22.5 - 24.9% | 6.0 |
| 25.0 - 27.4% | 7.5 |
| 27.5 - 29.9% | 9.0 |
| 30.0 - 32.4% | 10.5 |
| 32.5 - 34.9% | 12.0 |
| 35.0 - 37.4% | 13.5 |
| 37.5 - 40.0% | 15.0 |

### Umbrales de Incapacidad

| Rango | Tipo de Beneficio | Monto |
|-------|-------------------|-------|
| < 15% | NINGUNO | 0 |
| 15% - 40% | INDEMNIZACION | SBM × Factor (pago único) |
| 40% - 70% | PENSION_PARCIAL | 30% SBM (mensual) |
| ≥ 70% | PENSION_TOTAL | 70% SBM (mensual) + suplemento |

### Redondeo Legal (Art. 4° Ley N°20.956)

**Para pagos en efectivo:**
- Último dígito 0 → EXACTO (sin cambios)
- Último dígito 1-5 → PISO (redondea a décima inferior)
- Último dígito 6-9 → TECHO (redondea a décima superior)

**Ejemplo:**
- $1.234.561 → $1.234.5 (PISO)
- $1.234.567 → $1.234.6 (TECHO)
- $1.234.570 → $1.234.5 (EXACTO)

---

## 🛠️ Comandos Disponibles

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests en modo watch (reinicia al cambiar archivos)
npm test -- --watch

# Ver cobertura de tests
npm test -- --coverage

# Compilar TypeScript a JavaScript
npm run build

# Ver versión de las dependencias
npm list
```

---

## � Mejoras Futuras Posibles

Potenciales optimizaciones y extensiones de funcionalidad:

### Mejoras en Precisión y Performance

1. **Biblioteca Decimal.js**
   - Reemplazar operaciones con `Number` por `Decimal.js`
   - Evitar errores de redondeo en punto flotante
   - Crítico para cálculos monetarios de gran precisión
   ```typescript
   import Decimal from 'decimal.js';
   const sbm = new Decimal('1234567.89');
   const pension = sbm.times(0.30);  // Precisión exacta
   ```

2. **Caché de Factores**
   - Pre-compilar la tabla de factores en una estructura optimizada
   - Búsqueda binaria en lugar de iteración lineal
   - Mejora performance para cálculos masivos

### Mejoras en Funcionalidad

3. **Validación de Retroactividad**
   - Agregar parámetro `fecha` para aplicar valores UF o IPC históricos
   - Permitir cálculos retroactivos con ajustes monetarios

4. **Auditoría Detallada**
   - Agregar campo `auditLog` con todas las decisiones tomadas
   - Timestamp de ejecución
   - Usuario que solicitó el cálculo

5. **Cálculo de Diferencias**
   - Nueva función `calcularDiferencia(resultado1, resultado2)` 
   - Comparar beneficios entre períodos
   - Util para revisiones y actualizaciones

6. **API REST**
   - Exponer la función mediante Express.js
   - Endpoint `POST /api/calcular-beneficio`
   - Manejo de errores con códigos HTTP

### Mejoras en Testing

7. **Property-Based Testing**
   - Usar bibliotecas como `fast-check`
   - Generar casos de prueba automáticamente
   - Cubrir más combinaciones de inputs

8. **Benchmarking**
   - Agregar métricas de performance
   - Monitorear tiempo de ejecución
   - Detectar regresiones de velocidad

### Mejoras en Documentación

9. **Documentación con TypeDoc**
   - Generar documentación HTML automática
   - Incluir ejemplos en los comentarios
   - Expresar en especificación OpenAPI

10. **Matriz de Decisión**
    - Crear tabla visual de todas las combinaciones de entrada
    - Mapear grado → beneficio → medio de pago → resultado
    - Facilitar debugging y validación

### Mejoras en Arquitectura

11. **Patrón Strategy**
    - Encapsular cada tipo de cálculo en una clase
    - Permitir extensión sin modificar código existente
    - Facilitar mantenimiento

    ```typescript
    interface BeneficioStrategy {
      calcular(sbm: number): number;
      aplicarRedondeo(monto: number, medioPago: MedioPago): number;
    }
    
    class IndemnizacionStrategy implements BeneficioStrategy { ... }
    class PensionParcialStrategy implements BeneficioStrategy { ... }
    class PensionTotalStrategy implements BeneficioStrategy { ... }
    ```

12. **Inyección de Dependencias**
    - Contenedor DI para gestionar instancias
    - Facilitar testing y configuración
    - Usar `inversify` o similar

13. **Logging Estructurado**
    - Implementar logger (Winston, Pino)
    - Registrar cálculos en BD para auditoría
    - Facilitar debugging en producción

### Mejoras en Mantenimiento

14. **Versionado de Reglas**
    - Permitir múltiples versiones de tablas de factores
    - Aplicar retroactivamente cambios legales
    - Mantener historial de normativas

15. **Configuration Management**
    - Externalizar constantes (factores, umbrales)
    - Cargar desde archivo JSON/YAML
    - Permitir reconfiguración sin recompila

16. **CI/CD**
    - Workflow GitHub Actions para tests automáticos
    - Publicar en NPM automáticamente
    - Ejecutar pruebas en múltiples versiones Node.js

### Mejoras en User Experience

17. **Error Messages Personalizados**
    - Mensajes de error claros en español
    - Sugerencias para corregir errores
    - Códigos de error estandarizados

18. **Modo Simulación**
    - Calcular "qué pasaría si..."
    - Permitir ajustar parámetros y ver resultados
    - Útil para planificación

### Mejoras en Compliance

19. **Trazabilidad**
    - Guardar cada cálculo en BD inmutable
    - Cumplir auditoría tributaria
    - Exportar reportes legales

20. **Certificación Digital**
    - Firmar digitalmente cada cálculo
    - Generar PDF certificado
    - Integración con SII

---

## �📝 Licencia

Este proyecto implementa la normativa de la **Ley N°16.744 - Libro VI, Título III** de Chile.

---

## 📞 Soporte

Para consultas sobre las reglas de cálculo, referirse a:
- Ley N°16.744 (Seguro de Invalidez y Muerte)
- Libro VI - Prestaciones Económicas
- Art. 30 DS N°109/1968
- Art. 4° Ley N°20.956 (Redondeo en efectivo)
