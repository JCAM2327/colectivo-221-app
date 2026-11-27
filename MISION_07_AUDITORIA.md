# Misión 07 — Auditoría y rediseño de consulta

## Diagnóstico anterior

La página iniciaba con un bloque de recorrido que ponía búsqueda, lista larga y mapa en paralelo. Luego mostraba un tablero de reportes, una segunda consulta de horarios y un formulario de eventos de paso. Esa jerarquía se parecía a una herramienta de administración y obligaba a recorrer varias secciones antes de responder la pregunta del pasajero. El buscador era una coincidencia literal por nombre, presentaba todas las paradas si estaba vacío y podía listar decenas de resultados. No explicaba qué hacer cuando una intersección no estaba en el catálogo.

El catálogo tiene 863 registros extraídos de un PDF de Moovit: tres variantes (MCo, SC y MCh), cada una en dos sentidos, con un orden propio. Los registros repetidos pueden representar paradas distintas según variante/recorrido; por eso la consulta conserva variante, sentido e ID. Las 863 paradas tienen `validadaCampo: false`; el origen y el orden tampoco demuestran ubicación actual ni distancia. El nombre de una intersección es la única referencia textual disponible.

## Datos disponibles y límites

- **Paradas:** 863 referencias de terceros; 0 validadas en campo y 0 con latitud/longitud en `domain/data/paradas.ts`.
- **Recorrido geográfico:** no existe geometría de calles ni secuencia de coordenadas. El orden de paradas no alcanza para trazar una polilínea.
- **Horarios programados:** servicios, fuentes y horarios son arrays vacíos en `domain/datos.ts`; no hay un horario verificado que mostrar.
- **Reporte ciudadano:** estado (recién pasó, está llegando, estoy arriba), hora de registro, sentido, parada textual y comentario opcional. Se conserva en `localStorage` de cada navegador, no se comparte entre usuarios. Es un aporte no verificado y no identifica un vehículo.
- **Observación de paso:** captura separada, también local, con hora indicada y parada del catálogo. Sigue pendiente/no verificada; no se asocia a un viaje ni se convierte en duración.
- **Estimación actual:** no hay ETA. Los reportes no son frecuencia ni tiempo de llegada.

## Mapa: causa y estado técnico

El mapa no falla por falta de inicialización del navegador: `SeccionMapa` carga `MapaRecorrido` con `next/dynamic` y `ssr: false`, y Leaflet/react-leaflet y sus estilos están instalados/importados. La aplicación muestra un estado vacío deliberado porque el catálogo no contiene coordenadas. Sin puntos confiables no puede centrar el mapa ni colocar paradas. Aunque en el futuro se carguen puntos, eso por sí solo no provee geometría de calles; por eso el componente solo coloca marcadores y no conecta paradas con líneas. La capa de teselas OpenStreetMap solo se usa cuando existan puntos; no se agregaron coordenadas ni una línea inventada. La interfaz mantiene la búsqueda textual utilizable y el mapa queda plegado como complemento.

## Nueva navegación y componentes

La pantalla principal plantea “¿Dónde esperás el colectivo 221?” y presenta, en este orden, sentido, búsqueda textual, selección de parada y consulta. El buscador ignora mayúsculas y tildes, acepta términos de cruces en distinto formato, limita la lista a ocho coincidencias y comunica cuando el cruce no aparece. Los resultados muestran nombre, orden de referencia y variante. No se crean paradas.

Al elegir una referencia, el panel diferencia: (A) ETA matemática no disponible; (B) horario programado no cargado/verificado; (C) último reporte ciudadano local, con estado y fecha de registro, o ausencia de reportes; (D) aviso sobre la calidad pendiente de validación. La consulta sigue útil aunque no exista ETA. Reportar queda como acción opcional y reutiliza la parada/sentido seleccionados. El mapa está dentro de una sección plegable.

Se actualizaron `page.tsx`, `FlujoConsulta.tsx`, `VistaRecorrido.tsx`, `SelectorSentido.tsx`, `ListadoParadas.tsx`, `PanelParadaSeleccionada.tsx` y la presentación de `MapaRecorrido.tsx`. Se quitaron del inicio el tablero agregado de reportes, el selector independiente de horarios vacíos y la captura de paso; siguen disponibles en sus módulos/código, fuera del camino principal. Se conservaron cambios locales que ya existían en `TableroLlegadas.tsx` y `ReporteForm.tsx`.

## Integración futura del motor

La interfaz de llegada ya separa categorías y deja un estado explícito para ETA. El servicio `services/motor.ts` puede proveer una estimación por segmento a partir de `ObservacionSegmento`; no debe usarse directamente como llegada a parada. El motor requiere al menos 3 observaciones válidas del mismo segmento, sentido y variante para una mediana exploratoria; con 5 o más calcula el rango empírico 10–90 %. Para componer ETA hacen falta además:

1. Catálogo, sentidos, variantes, orden y geometría/paradas validados.
2. Eventos recientes de posición o paso que permitan saber dónde está el mismo colectivo y en qué sentido/variante va.
3. Asociación verificable de observaciones consecutivas al mismo viaje, hora observada confiable y duraciones reales por segmento.
4. Almacenamiento compartido, validación/moderación de calidad y suficiente muestra real reciente.
5. Una capa de aplicación que recorra los segmentos restantes, sume duraciones estimadas y devuelva procedencia, hora de cálculo, cobertura y estado insuficiente cuando falte un segmento.
6. Evaluación temporal con resultados observados antes de presentar precisión al pasajero.

No se deben convertir reportes ni observaciones de paso actuales en duraciones: los eventos no están enlazados a un vehículo/viaje (`eventoId` es nulo). No se modificaron fórmulas ni umbrales del motor.

## Verificación y limitaciones

La verificación de código y build se registra en la entrega de esta misión. Los tests existentes cubren el motor y la validación de observaciones con casos sintéticos, no datos reales ni interacción de navegador. Sin coordenadas, horarios verificados o almacenamiento compartido, la aplicación informa referencias y aportes locales, pero no puede afirmar ubicación ni hora real de llegada.
