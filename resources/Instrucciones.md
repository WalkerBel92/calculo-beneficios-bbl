# Instrucciones:
1. Resuelve el problema planteado abajo.
2. Entregable: Un archivo .ts (o Gist) con la solución y los tests unitarios.
3. Tiempo estimado: 20-30 minutos.
4. Ten tu código listo para compartir pantalla y discutirlo durante la entrevista.

## Referencia:
Se adjunta normativa vigente para revisión, validación de procesos y reglas de negocios, así como la generación de casos bordes. (archivo 'Compendio Libro VI - Prestaciones Económicas.md')

# El Problema
Contexto de Negocio: La ACHS paga beneficios económicos por incapacidad permanente (accidentes o enfermedades profesionales). El tipo de beneficio y monto depende del grado de incapacidad (%) y del Sueldo Base Mensual (SBM) del trabajador.

## Reglas de Negocio:

1. Sin Beneficio:
- Si el grado es menor al 15%, no corresponde pago.

2. Indemnización Global (Pago Único):
- Si el grado es mayor o igual a 15% y menor a 40%.
- Monto = SBM * Factor.
- Tabla de Factores:
  - 15.0% a 17.5% → Factor 1.5
  - 17.5% a 20.0% → Factor 3.0
  - 20.0% a 22.5% → Factor 4.5
  - 22.5% a 25.0% → Factor 6.5
  - 25.0% a 27.5% → Factor 7.5
  - 27.5% a 30.0% → Factor 9.0
  - 30.0% a 32.5% → Factor 10.5
  - 32.5% a 35.0% → Factor 12.0
  - 35.0% a 37.5% → Factor 13.5
  - 37.5% a <40% → Factor 15.0

3. Pensión de Invalidez Parcial (Mensual):
- Si el grado es mayor o igual a 40% y menor a 70%.
- Monto Mensual = 30% del SBM.

4. Pensión de Invalidez Total (Mensual):
- Si el grado es mayor o igual a 70%.
- Monto Mensual = 70% del SBM.
- Suplemento Gran Invalidez: Si el paciente requiere auxilio de terceros (flag granInvalidez), se suma un 30% del SBM al monto base.

## Requerimiento Técnico:
Implementa una función calcularBeneficio(sbm, grado, opciones) que retorne una estructura con:
- tipoBeneficio: 'INDEMNIZACION' | 'PENSION_PARCIAL' | 'PENSION_TOTAL' | 'NINGUNO'
- monto: número (valor calculado)
- periodicidad: 'UNICO' | 'MENSUAL' | null

## Bonus:
Genera al menos los tests unitarios que consideres necesarios