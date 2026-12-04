# Benchmark UX/UI ("REA") — Elastimedias Ltda.
**Referencias seleccionadas:** Bauerfeind (VenoTrain) · Juzo · Marena Recovery  
**Objetivo:** Elevar la experiencia digital de `elastimedias.com` a un estándar clínico-editorial de clase mundial, combinando la precisión anatómica alemana (**Bauerfeind / Juzo**) con la calidez humana postquirúrgica (**Marena**), manteniendo la operación 100% conectada con **Base "El Coco"** y **Bold**.

---

## 1. Hallazgos Clave por Referencia

### A. Bauerfeind (VenoTrain) — Precisión Clínica y Confianza Técnica
- **Qué resuelve mejor:** Elimina la incertidumbre del paciente frente a la compresión médica. Deja claro desde arriba que **no se debe adivinar la talla como en ropa común** (`"No pidas por pedir"`).
- **Patrones UX a adoptar:**
  1. **Escala visual de compresión (`mmHg`):** Explicar de forma gráfica qué significa `15–20 mmHg` (preventiva/descanso), `20–30 mmHg` (médica moderada) y `30–40 mmHg` (alta terapéutica).
  2. **Nomenclatura clara de alturas/estilos:** Hasta la rodilla (`AD`), al muslo (`AG`), media pantalón (`AT`), con puntera abierta/cerrada.
  3. **Guía visual de puntos anatómicos de medición:** Tobillo (`cB`), pantorrilla (`cC`), muslo (`cG`) y largo (`lD`/`lG`), junto con el consejo clínico de tomar medidas en la mañana sin edema acumulado.

### B. Juzo — Puente entre "A Medida" (MTM) y "Por Talla" (RTW)
- **Qué resuelve mejor:** Atiende dos públicos distintos sin confundirlos: el paciente que busca una prenda estándar por talla y el paciente formulado (venoso, linfedema, quemaduras) que requiere confección anatómica a medida.
- **Patrones UX a adoptar:**
  1. **Buscador guiado por condición ("Triaje 3 pasos"):** Permite partir de la necesidad real (*Várices/calambres*, *Linfedema/cicatrización*, *Postquirúrgico*, *Prevención diaria*) y si cuenta con fórmula médica, para recomendarle automáticamente la línea y prenda adecuada.
  2. **Derivación natural a especialista:** Cuando la prenda es terapéutica o a medida, el CTA no es un carrito genérico, sino una cita guiada de valoración/toma de medidas (Ed. Comedal, Domicilio o Videollamada).

### C. Marena Recovery — Empatía Postquirúrgica y Estética Editorial Cálida
- **Qué resuelve mejor:** Rompe la frialdad hospitalaria. Un paciente recién operado o con una lesión busca tranquilidad, claridad y trato humano.
- **Patrones UX a adoptar:**
  1. **Paleta clínico-cálida:** Blancos limpios y tonos piedra/arena suaves (`#FAF8F5`, `#F3EFEA`) combinados con carbón profundo (`#0F172A`) y verde clínico (`#0F766E`).
  2. **Navegación por etapas de recuperación / uso:** Diferenciar claramente *Recuperación postquirúrgica inmediata*, *Control y moldeo*, y *Cicatrización / Presoterapia*.
  3. **Guía de medición junto al punto de acción y red de apoyo humano:** Tener botón de WhatsApp clínico visible dentro del propio flujo de medidas/checkout por si el paciente tiene fórmula médica o dudas de talla.

---

## 2. Sistema de Diseño & Arquitectura Propuesta para Elastimedias

1. **Barra Superior de Confianza + Header Limpio:** Ubicación real (Ed. Comedal, Cons. 1501), +23 años en Medellín, convenios FOMAG / UdeA, Carrito y WhatsApp directo.
2. **Hero Editorial Split (Estilo Marena + Bauerfeind):**
   - Mensaje directo de autoridad clínica + fotografía editorial/clínica limpia.
   - Doble puerta de entrada inmediata: *Agendar Toma de Medidas* vs. *Comprar Línea Comercial (Bold)*.
3. **Asistente Interactivo "Encuentra tu prenda ideal" (Estilo Juzo + Bauerfeind):**
   - 3 selecciones rápidas (*Necesidad*, *¿Tiene fórmula médica?*, *Zona del cuerpo*) que recomiendan el producto exacto del catálogo y muestran el gradiente `mmHg` adecuado.
4. **Escala Visual de Compresión (`15–20` / `20–30` / `30–40 mmHg`) + Comparador Clínico:**
   - Explica visualmente por qué el gradiente decreciente desde el tobillo supera a una media genérica de droguería.
5. **Catálogo Dual Enriquecido + Vista Detalle de Producto (PDP Modal):**
   - Imágenes reales extraídas de `elastimedias.com` + visuales de estudio generados con IA.
   - Modal de detalle clínico completo (*indicaciones, material Lycra Powernet, compresión, tiempos de confección 5–8 días, política de ajuste*).
6. **Guía Visual de Toma de Medidas integrada (Estilo Bauerfeind + Marena):**
   - Diagrama ilustrado con los puntos exactos de medición y consejos clínicos antes de agendar cita en Consultorio, Domicilio o Videollamada.

