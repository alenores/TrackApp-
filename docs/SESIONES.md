# Registro de sesiones

Formato definido en `MANTENIMIENTO.md`. Más reciente arriba.

---

## Sesión 2026-11-26 — La pantalla de rescate lleva sola al inicio

### Estado al inicio
Ale abrió la app desde el ícono, con el Wi-Fi de casa, y vio una sola vez el
cartel «Esta pantalla no está en el celular». No se pudo repetir.

### Lo que se hizo
Diagnóstico: probable reapertura de la última pantalla (que solo anda con
internet) más un microcorte del Wi-Fi. La pantalla de rescate ahora salta sola
al inicio, sin aviso; el cartel queda solo si falta el inicio mismo. Probado en
la versión de producción con el servidor apagado, en los dos casos.

### Decisiones tomadas
Decisión 085: sin aviso; cartel solo si no hay inicio guardado; el botón pasa a
«Probar de nuevo». Ale aprobó expresamente publicarlo en producción.

### Documentos actualizados
AGENTS (Navegar sin señal); decisión 085; SESIONES.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Probarlo en el celular real en modo avión.

---

## Sesión 2026-11-18 — Autoría correcta sin buscar en otros niveles

### Estado al inicio
La caché compartida ya estaba publicada en 712ab93. El control posterior mostró
seis mensajes de autoría vacía al abrir dos veces la Salida 21. La búsqueda hacía
cuatro pedidos por apertura y terminaba mostrando NASA. Ale pidió determinar
primero si había un error propio, y corregirlo si se confirmaba.

### Lo que se hizo
Se reprodujo en la pantalla local compilada de la versión publicada. Las imágenes
eran de nivel 14 y la consulta de autoría enviaba 12. Manteniendo la misma sesión
y límites, Google devolvió vacío en 12 y autoría completa en 14: causa propia
comprobada en ese caso. No se culpa al proveedor por ese resultado.

Se corrigió el componente común: nivel canónico obtenido con la API pública de
cobertura de MapLibre y las mismas opciones de la fuente; una consulta por vista;
sin descenso a otros niveles para conseguir cualquier autoría. El máximo de Google
se convierte a la escala de cámara conservando la regla de no alejar automáticamente.
Un pedido vacío sigue pendiente con el aviso existente. No se alteraron el depósito
ni la caché de imágenes, las navegaciones sin conexión, la autenticación o el servidor.

### Decisiones tomadas
Ale autorizó corregir una causa propia después de diagnosticarla. No se da por
cumplida la atribución solo por intentar una consulta. No se usa NASA de una escala
distinta como reemplazo del autor real. Ale aprobó expresamente publicar esta corrección en producción, mediante GitHub y Vercel.

### Documentos actualizados
Decisión 084; ARQUITECTURA; RIESGOS; SESIONES. La decisión 083 registra ahora la
publicación ya comprobada de la mejora anterior en 712ab93.

### Deuda o inconsistencias detectadas
La diferencia de escalas explica el caso reproducido, no cualquier posible respuesta
vacía de Google. No se atribuye a este ajuste un gasto concreto ni una fracción del
pico histórico del 2 de noviembre.

### Verificación
TypeScript y build correctos; lint sin errores ni advertencias nuevas. 140 archivos
y 1185 pruebas correctas. La revisión independiente no encontró bloqueantes.
Prueba real en localhost:3039, Salida 21:

| Acción | Consultas de autoría | Nivel de imágenes / autoría | Resultado |
|---|---:|---|---|
| Primera apertura | 1 (antes 4) | 14 / 14 | Airbus, CNES, Landsat/Copernicus y Maxar visibles |
| Reapertura | 1 | Sin descargas repetidas / 14 | Misma autoría correcta |
| Acercar otro nivel | 1 | 15 / 15 | Autoría disponible; HTTP 200 |

Las imágenes repetidas siguieron en cero al reabrir: se conserva la mejora anterior.
No se guardaron ni editaron datos de la cuenta. No se repitió la prueba física offline:
este ajuste actúa solo en Google con señal y conserva intacta la navegación local
comprobada manualmente por Ale en la sesión anterior.

### Pendientes para la próxima
Verificar el commit fusionado y el mapa real en producción antes de confirmar el cierre de esta publicación autorizada.

---
## Sesión 2026-11-18 — Reutilizar imágenes de Google entre mapas

### Estado al inicio
El consumo del 2 de noviembre orientó la investigación a TrackApp. Ale confirmó
uso intenso y legítimo del mapa ese día. Se reprodujeron descargas idénticas al
recrear el mapa: 12 en Marcas al volver del editor y 40 al reabrir una Salida.
La memoria de cada mapa funcionaba mientras seguía abierto; faltaba reutilizar
las imágenes entre instancias y leer lo ya guardado antes de salir a internet.

### Lo que se hizo
Se implementó el servicio compartido para todos los usos de Google: memoria del
documento, depósito persistente, vencimiento original, pedidos simultáneos
compartidos y limpieza segura al salir. El servidor conserva autenticación y
no-store; pasa solo los metadatos necesarios para calcular la vigencia.

Prueba real en la copia compilada, usando la misma cuenta y Google existente:

| Recorrido | Antes, en producción | Después, en la copia |
|---|---:|---:|
| Volver del editor a Marcas, misma vista | 12 imágenes repetidas | 0 |
| Cerrar y reabrir el mapa de Salida 21 | 40 imágenes repetidas | 0 |
| Recargar el documento y abrir ese mapa | Sin medición anterior equivalente | 0 |

El mapa completo se comprobó visualmente en las tres pruebas. Las primeras vistas
necesitaron 12 y 40 imágenes respectivamente. En Salidas siguen existiendo un
pedido de sesión y cuatro de créditos al abrir; cero imágenes repetidas no
significa cero pedidos de todo tipo. La medición se realizó con un servidor local
temporal que contó rutas sin consultas ni claves; no se añadió instrumentación
al código publicado. No se guardaron ni editaron datos de la cuenta.

Validación: TypeScript y compilación correctos; lint sin errores (16 advertencias
preexistentes); 140 archivos y 1174 pruebas correctas. Tres pruebas previas fallaban
por faltar matchMedia en su entorno: se agregó solo ese mock, con las aserciones
originales intactas y sin modificar el comportamiento de la app.

### Decisiones tomadas
Ale autorizó la mejora y el uso de la clave existente únicamente en configuración
privada de esta copia para probar. No se creó ninguna clave ni se cambiaron permisos.
Ale aprobó expresamente publicar la mejora por GitHub y Vercel. La mejora respeta la vigencia que entrega Google; no amplía la cobertura offline
ni descarga zonas por adelantado. No se publica sin aprobación de Ale.

### Documentos actualizados
Nueva decisión 083; decisión 080; ARQUITECTURA; SESIONES.

### Deuda o inconsistencias detectadas
No se atribuye un porcentaje exacto del pico histórico a este defecto ni se promete
una reducción mensual fija. Hay que contrastar el consumo real después de publicar.
La prueba automatizada confirma que el protocolo offline no pide imágenes a la red.
Ale completó la comprobación manual en localhost:3038/mapa-libre: desconectó
internet, recargó con el icono Actualizar del navegador y confirmó que los caminos
siguieron visibles. Esto verifica la pantalla y sus caminos guardados tras la
recarga sin conexión; no mide cobertura fotográfica de Google ni mapas propios
no descargados. La copia se preparó en un origen nuevo para evitar documentos de
desarrollo guardados en el puerto inicial; no se modificó la app por ese entorno.

### Pendientes para la próxima
Contrastar el consumo real de TrackApp después de publicar, por separado del de
Vías de Escalada Córdoba. No se promete una reducción mensual fija.

---
## Sesión 2026-11-03 — Editar puntos en PC con el mouse

### Estado al inicio
Para mover, agregar o quitar puntos había que cambiar de herramienta. En PC
era tedioso. Agregar no alargaba el Camino más allá del extremo.

### Lo que se hizo
En PC (borrador y editar Camino): se sacaron esos tres botones. Arrastrar
mueve; clic izquierdo agrega o alarga en recta; clic derecho quita. En
celular quedó como estaba, con las tres herramientas.

### Decisiones tomadas
Gestos de mouse solo en PC; celular sin cambio (Ale).

### Documentos actualizados
`docs/decisiones/077-caminos-desde-una-salida.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Que Ale pruebe en PC alargar un extremo y quitar con clic derecho.

---

## Sesión 2026-11-03 — Unir tramos del borrador

### Estado al inicio
Al traer de afuera o desde una salida, la app partía la línea en muchos
pedazos y no se podían volver a juntar. Además, al crear un Camino se le
ponía sola una descripción con el nombre del archivo o de la salida.

### Lo que se hizo
Cada tarjeta del borrador (menos la última) tiene «Unir al siguiente tramo»:
pega con la de abajo, sin mirar si coincide con un Camino. Al crear, la
descripción queda vacía: ya no se inventa origen ni nombre de archivo.

### Decisiones tomadas
Unir es solo pegar pedazos del borrador. Sin descripción automática (Ale).

### Documentos actualizados
`docs/decisiones/077-caminos-desde-una-salida.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Que Ale una varios pedazos en un borrador real y cree un solo Camino.

---

## Sesión 2026-11-03 — Ficha de Camino siempre completa

### Estado al inicio
En Marcas, un Camino de otra actividad abría una ficha corta de «referencia»,
sin datos ni Editar.

### Lo que se hizo
La ficha quedó siempre completa. En Marcas, Editar y Eliminar siguen el
permiso, aunque el Camino no sea de la actividad principal. Se sacó la ficha
corta. El dibujo del mapa sigue mostrando los otros Caminos con menos
protagonismo.

### Decisiones tomadas
En Marcas (y la misma ficha) no hay ficha corta de referencia (Ale).

### Documentos actualizados
`docs/decisiones/075-actividades-de-la-consulta-sin-recordar.md`,
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Que Ale toque en Marcas un Camino de trekking con Mountain bike al frente.

---

## Sesión 2026-11-03 — Mapa siempre de frente

### Estado al inicio
En el celular se podía inclinar el mapa con dos dedos; en la PC no.

### Lo que se hizo
Se apagó la inclinación y el giro en todos lados: el mapa queda de frente,
igual en celular y en PC. Para mirar el terreno de costado queda Google Earth.

### Decisiones tomadas
Mapa siempre de frente; no se imita Google Earth (Ale).

### Documentos actualizados
`docs/decisiones/082-mapa-siempre-de-frente.md`, `docs/DISENO_EXTERIOR.md`,
`AGENTS.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Que Ale pruebe con dos dedos en el celular y con el mouse en la PC.

---

## Sesión 2026-11-02 — Curvas en Google como en el satelital

### Estado al inicio
En Consultas, el botón de curvas solo aparecía con el mapa satelital. En
Google las curvas iban siempre prendidas, sin forma de apagarlas.

### Lo que se hizo
Google quedó igual que el satelital: el mismo botón prende y apaga las
curvas, con el naranja de la foto y el velo cuando están prendidas. El
mapa simple sigue con las curvas siempre.

### Decisiones tomadas
En Google las curvas no van siempre: el usuario las prende o las apaga
(Ale).

### Documentos actualizados
`docs/decisiones/013-curvas-de-nivel-sobre-los-dos-mapas.md`,
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Que Ale lo mire en Consultas con Google y Satelital.

---

## Sesión 2026-11-02 — Íconos nuevos también en el mapa

### Estado al inicio
En el formulario se veían bien la camita y los tipos nuevos; en el mapa,
refugio seguía con la casita y laguna (y los demás nuevos) solo un puntito
de color.

### Lo que se hizo
Se dibujaron los íconos para la hoja del mapa (camita, lago/laguna, juntura,
escalada, posible escalada, quebrada, objeto), se regeneró la hoja y se
conectaron en el mapa. La base ya tenía los valores nuevos.

### Decisiones tomadas
Ninguna nueva: completa lo pedido el mismo día.

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Subir.

---

## Sesión 2026-11-02 — Íconos de punto: camita, agua, escalada y secciones

### Estado al inicio
El selector «Qué es» mezclaba todos los tipos sin orden. Faltaban lago,
laguna, juntura, escalada, posible escalada, quebrada y objeto. Refugio se
veía como una casita.

### Lo que se hizo
Refugio pasó a camita. Se sumaron los tipos nuevos con sus colores (azul,
naranja, gris, marrón). El selector quedó en cuatro bloques con una línea
sutil: agua, parada, escalada y orientación. Quedó el script de la base para
habilitar los valores nuevos.

### Decisiones tomadas
Pedido de Ale, 2026-11-02: secciones, camita de refugio, y los tipos nuevos
(lago/laguna mismo dibujo; juntura = cruce azul; objeto = cajita gris;
quebrada = valle en V marrón).

### Documentos actualizados
`docs/GLOSARIO.md`, `docs/SCHEMA.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna: el script de la base ya se corrió.

### Pendientes para la próxima
Ninguno de esa tanda.

---

## Sesión 2026-11-02 — El mapa solo se mueve si lo pedís

### Estado al inicio
En Marcas, guardar un punto, filtrar, bajar el panel o volver de editar podía
sacar el zoom y el foco. El tilde de grupos ya no movía; el resto sí.

### Lo que se hizo
Regla: el mapa solo se mueve si el usuario pide ir a un lugar (mostrar,
buscar, coordenada, GPS, abrir una salida o navegar). Filtrar, tildar, bajar
el panel, editar y volver dejan el mismo centro y zoom. Editar un punto o
Camino ya no encuadra la marca al abrir.

### Decisiones tomadas
Pedido de Ale, 2026-11-02: distinguir pedido de traslado de cualquier otra acción.

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Subir.

---

## Sesión 2026-11-02 — Tilde de Marcas no mueve el mapa

### Estado al inicio
En Marcas, al tildar o destildar Caminos, puntos o trazos, el mapa saltaba y
perdía el zoom y el lugar que se estaba mirando.

### Lo que se hizo
El tilde solo prende o apaga el dibujo. El mapa se queda donde estaba. Elegir
una marca en la lista sigue viajando hasta ella.

### Decisiones tomadas
Pedido de Ale, 2026-11-02.

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno.

---

## Sesión 2026-11-02 — Nombre de Google Earth al traer

### Estado al inicio
Al importar un KML el nombre de cada línea no llegaba al crear Camino o trazo.

### Lo que se hizo
El nombre del archivo se ofrece prellenado al crear Camino o trazo, y se puede
editar. Los puntos ya lo usaban.

### Decisiones tomadas
Ninguna nueva.

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno.

---

## Sesión 2026-11-02 — Ícono de actividad redondo en Caminos

### Estado al inicio
El ícono de actividad sobre el Camino era un cuadrado redondeado, fácil de
confundir con un punto.

### Lo que se hizo
Una sola actividad: círculo. Varias: rectángulo con bordes bien redondeados.

### Decisiones tomadas
Pedido de Ale, 2026-11-02.

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Subir el paquete pendiente.

---

## Sesión 2026-11-02 — Soltar elección y enfocar la parte

### Estado al inicio
Al elegir una parte no se podía volver a ver todos los colores; al elegir desde
el panel el mapa no viajaba hasta esa parte.

### Lo que se hizo
Un clic fuera de la línea (sin arrastrar) suelta la elección. Al elegir desde
el panel, el mapa viaja y enfoca esa parte.

### Decisiones tomadas
Extiende la 077.

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Subir el paquete de cambios del borrador y colores.

---

## Sesión 2026-11-02 — Clasificar al crear desde el borrador

### Estado al inicio
Al crear un Camino desde archivo o salida no se podía poner condición ni
complejidad; Descartar no pedía confirmación.

### Lo que se hizo
Al crear se eligen condición y complejidad ahí: desde archivo, «por explorar»
viene marcado; desde salida, ninguna condición (hay que elegirla). Complejidad
sin elegir. Descartar pide confirmación. Tarjeta elegida con borde naranja;
acciones de las otras deshabilitadas.

### Decisiones tomadas
Extiende la 077.

### Documentos actualizados
`docs/decisiones/077-caminos-desde-una-salida.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Subir colores de íconos + referencia + estos cambios.

---

## Sesión 2026-11-02 — Puntos y trazos de referencia en el borrador

### Estado al inicio
En Traer de afuera y Desde una salida solo se veían Caminos de referencia.

### Lo que se hizo
También se ven los puntos y trazos ya marcados, solo de referencia, para
orientarse al revisar el borrador.

### Decisiones tomadas
Extiende la 077.

### Documentos actualizados
`docs/decisiones/077-caminos-desde-una-salida.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-02 — Colores de los íconos de punto

### Estado al inicio
Todos los puntos se veían verdes (o rosa de lejos), sin distinguir el tipo.

### Lo que se hizo
Cada tipo tiene su color: azul (arroyo, fuente, cascada, puente), blanco y
gris (iglesia, casa, campamento, refugio), marrón (cumbre, tranquera),
amarillo (estacionamiento). En el mapa, en las listas y en la elección.

### Decisiones tomadas
Ninguna nueva: pedido de Ale sobre lectura visual.

### Documentos actualizados
`docs/GLOSARIO.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-02 — Traer de afuera con el mismo borrador

### Estado al inicio
Al traer un KML no se veía qué líneas ya coincidían con Caminos existentes; se
podía sumar de nuevo lo que ya estaba.

### Lo que se hizo
«Traer de afuera» usa el mismo borrador que «Desde una salida»: verde si
coincide, color de salidas si es nuevo; partir, descartar y crear de a un
pedazo. En Traer, además se puede sumar un trazo. Los puntos se eligen aparte.
Colores: mismos que en Desde una salida (sin inventar un color nuevo).

### Decisiones tomadas
Extiende 077 y actualiza 052 / glosario.

### Documentos actualizados
`docs/decisiones/077-caminos-desde-una-salida.md`,
`docs/decisiones/052-marcas-y-mapas-en-el-menu.md`, `docs/GLOSARIO.md`,
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-02 — Referencia al editar la línea

### Estado al inicio
Al editar un Camino (sección Línea) el mapa solo mostraba ese Camino: no se
veían los demás ni los puntos para ubicarse.

### Lo que se hizo
Al editar, los demás Caminos, puntos y trazos se ven de referencia (finos /
informativos). No se editan desde ahí. El que se está corrigiendo sigue
encima, con sus puntos.

### Decisiones tomadas
Extiende la 074: editar un Camino también deja las marcas de referencia.

### Documentos actualizados
`docs/decisiones/074-elegir-un-punto-sin-perder-la-vista.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-02 — Pantallita del Camino en Consultas

### Estado al inicio
En Consultas, al pasar el mouse por un Camino no se veía nombre ni clasificación.

### Lo que se hizo
Al pasar el mouse por un Camino aparece nombre, descripción y la condición /
complejidad de esa parte para la actividad elegida.

### Decisiones tomadas
Ninguna nueva: mejora de lectura en Consultas (y Marcas, mismo mapa).

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-02 — Etiqueta al pasar y tarjeta al frente

### Estado al inicio
Al tocar un tramo en el mapa había que buscar a mano la tarjeta en el panel.

### Lo que se hizo
Al pasar el cursor por un tramo aparece qué parte es. Al tocarlo, la tarjeta
de esa parte sube sola en el panel.

### Decisiones tomadas
Extiende la 077.

### Documentos actualizados
`docs/decisiones/077-caminos-desde-una-salida.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-02 — Borrador encima y parte elegida visible

### Estado al inicio
En Caminos desde una salida, el GPS quedaba tapado por los Caminos viejos y
al elegir una parte el cambio en el mapa casi no se notaba.

### Lo que se hizo
El borrador va por encima de los Caminos existentes. Al elegir una parte, esa
lleva un halo naranja y las demás se atenúan.

### Decisiones tomadas
Cambia la 077: borrador encima; parte elegida bien marcada.

### Documentos actualizados
`docs/decisiones/077-caminos-desde-una-salida.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-02 — Caminos más finos al alejarse

### Estado al inicio
En Consultas y Marcas, al alejarse el grosor de los Caminos no bajaba y
armaban una mancha de líneas.

### Lo que se hizo
El grosor de los Caminos cambia con el zoom: de lejos se afina, de cerca
queda como antes. Incluye tentativos, de otra actividad y los de un Circuito.

### Decisiones tomadas
Ninguna nueva: mejora de lectura del mapa.

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-01 — Salir del borrador y parte elegida al cortar

### Estado al inicio
Desde una salida, al guardar un Camino el cartel de salir decía «sin
guardar» aunque ya estaba guardado. Al cortar, no quedaba elegida la parte nueva.

### Lo que se hizo
Si ya está todo guardado o descartado, se sale sin cartel. Si falta algo, el
aviso dice qué se pierde y qué queda. Al cortar, queda elegida la parte nueva.

### Decisiones tomadas
Extiende la 077: parte nueva elegida al cortar; cartel de salir solo cuando
hace falta.

### Documentos actualizados
`docs/decisiones/077-caminos-desde-una-salida.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-01 — Zoom cercano al pegar la coordenada

### Estado al inicio
Al pegar la coordenada y confirmar, el mapa a veces se alejaba hasta verse
casi el continente.

### Lo que se hizo
Al abrir el editor sobre el punto elegido, el acercamiento no baja de cerca
(nivel 15) ni pasa del tope satelital. Pegar la coordenada muestra el lugar,
no el mundo.

### Decisiones tomadas
Sigue la 074: el punto se ve de cerca; no se conserva un zoom lejano.

### Documentos actualizados
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-01 — Coordenada al elegir punto y foco en satelital

### Estado al inicio
Punto nuevo en Marcas solo se elegía tocando Google; al pasar al satelital
propio a veces se perdía el centro o el zoom.

### Lo que se hizo
En la pantalla de elegir ubicación se puede pegar la coordenada y confirmar.
Al tocar o confirmar, el editor abre centrado en el punto y con el zoom que el
satelital propio aguanta (si Google estaba más cerca, se baja al tope).

### Decisiones tomadas
Extiende la 074: pegar coordenada vale igual que tocar; el centro es el punto
elegido y el zoom no pasa del tope satelital.

### Documentos actualizados
`AGENTS.md`, `docs/DISENO_EXTERIOR.md`,
`docs/decisiones/074-elegir-un-punto-sin-perder-la-vista.md`,
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-01 — Conservar el foco al agrandar el mapa

### Estado al inicio
Condición Tentativo ya con script corrido en la base.

### Lo que se hizo
Al abrir o cerrar el mapa en grande, ya no se reencuadra el contenido: quedan
el mismo centro y el mismo zoom. El foco no se pierde.

### Decisiones tomadas
Cambia la 020: al agrandar/achicar se conserva la vista, no se reencuadra.

### Documentos actualizados
`AGENTS.md`, `docs/decisiones/020-la-ruta-sobre-su-zona-y-sus-sectores.md`,
`docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

---

## Sesión 2026-11-01 — Condición Tentativo en Caminos

### Estado al inicio
Columna `titulo` de puntos ya aplicada en la base.

### Lo que se hizo
Las partes de un Camino ganan la condición **Tentativo**: posible camino
todavía sin comprobar bien. En el mapa se ve entrecortada como «por explorar»,
pero más fina y con signos «?». También en el editor, la miniatura, el gráfico
de alturas y el resumen de Circuitos.

### Decisiones tomadas
Extiende la 033: quinta condición de paso `tentativo`.

### Documentos actualizados
`docs/GLOSARIO.md`, `docs/DISENO_EXTERIOR.md`,
`docs/decisiones/033-partes-de-una-ruta.md`, `docs/SESIONES.md`,
`scripts/supabase-paso-tentativo.sql`.

### Deuda o inconsistencias detectadas
Hay que correr el script de la condición tentativo en la base.

### Pendientes para la próxima
Ninguno de este tema una vez aplicado el script.

---

## Sesión 2026-11-01 — Título y descripción en puntos

### Estado al inicio
Trabajo local sobre lo ya publicado de Marcas/Consultas/Zonas.

### Lo que se hizo
Los puntos pasan a tener título y descripción por separado. En el mapa, al
acercarse, solo se ve el título. La descripción completa queda para la ficha.
En Atención, la ficha lleva contorno rojo y un «?» rojo junto al título; se
sacó la tarjeta que decía «Atención».

### Decisiones tomadas
Extiende la 078 (cómo se muestra Atención en la ficha) y la regla del mapa
sobre el texto debajo del ícono: es el título, no la descripción.

### Documentos actualizados
`AGENTS.md`, `docs/SCHEMA.md`, `docs/GLOSARIO.md`, `docs/DISENO_EXTERIOR.md`,
`docs/decisiones/078-casa-y-atencion-en-puntos.md`, `docs/SESIONES.md`,
`scripts/supabase-titulo-de-puntos.sql`.

### Deuda o inconsistencias detectadas
Hay que correr el script de la columna `titulo` en la base de TrackApp si
todavía no está aplicada.

### Pendientes para la próxima
Ninguno de este tema una vez aplicada la columna en la base.

---

## Sesión 2026-11-01 — Editar Camino sin perder el lugar

### Estado al inicio
Local alineado con GitHub y producción.

### Lo que se hizo
Al editar un Camino desde Marcas, el mapa ya no pasaba a Simple ni se alejaba
para mostrar el Camino entero. Ahora abre en Satelital y conserva el mismo
centro y zoom que se estaban mirando; al volver, también. Con prueba.
También al agregar a mano (Camino, punto o trazo): abre en Satelital y deja
visibles las marcas que ya existen, de referencia. Con prueba.
La ficha del punto en Marcas muestra autor y fecha como en navegación, con
los tres puntitos según permiso. Editar un punto existente también abre en
Satelital y conserva el lugar.
El borde de las zonas en el mapa deja el verde (se perdía en el satelital) y
pasa al mismo celeste de los sectores.
Consultas ofrece Google, Simple y Satelital: Simple/Satelital solo lo bajado
(sin caché de Google). El detalle de una zona al mirar usa Google. Navegación
sin cambios.

### Decisiones tomadas
Extiende la 074: editar Camino conserva la vista y abre en satelital.
Agregar a mano también abre en satelital y muestra las marcas ya guardadas.

### Documentos actualizados
`AGENTS.md`, `docs/decisiones/074-elegir-un-punto-sin-perder-la-vista.md`,
`docs/DISENO_EXTERIOR.md`, `docs/SESIONES.md`.

### Deuda o inconsistencias detectadas
Ninguna.

### Pendientes para la próxima
Ninguno de este tema.

## Sesión 2026-11-01 — Contraste de pasos y tres puntitos del punto

- Decisión 081: en navegación, el satelital usa siempre apariencia de noche sin
  botón de modo. Calles, rutas, senderos y huellas usan el color del texto;
  los senderos conservan la línea intermitente (ya no marrón).
- En la ficha del punto, los tres puntitos quedan en la misma fila que el autor,
  a la derecha; la fecha debajo. El GPS de precisión no figura.

## Sesión 2026-11-01 — Tope de acercamiento

- Pedido de Ale: la app dejaba acercarse hasta que la pantalla quedaba de un
  color. Ahora el satelital propio llega hasta 16 y el simple hasta 18 (los
  mapas bajan detalle hasta 15). Google sigue con su tope por zona. Con prueba.
- Nota: con el satelital en 16, lo guardado de Google a más acercamiento
  (decisión 080) no se llega a ver.
- Pedido de Ale: desde el acercamiento 15 cada punto muestra su descripción
  corta debajo del ícono; tocarla la esconde hasta salir de ese mapa. Mirado
  sobre la foto con sol y de noche. Con prueba.
- Pedido de Ale: la escala del mapa en las dos navegaciones, debajo del
  selector de tipo de mapa. Siempre un largo redondo. Con prueba.
- Pedido de Ale: la ficha de un punto lleva en el encabezado el ícono con su
  nombre, y después descripción, foto, autor (foto y nombre) y fecha
  día/mes/año. Se sacaron «Tuya», el GPS y el aviso de «sin foto ni
  comentario». El autor se trae junto con los puntos; los guardados antes no
  lo tienen hasta que la app se pone al día con señal.

## Sesión 2026-10-31 (tarde) — Google guardado mientras vale

- Decisión 080 de Ale, riesgo asumido: lo que se mira de Google en Consultas
  queda guardado solo el tiempo que Google indica, y las navegaciones lo dibujan
  encima del mapa bajado mientras vale. Sin avisos ni sorpresas: donde no hay,
  se ve el mapa de siempre.
- Con prueba automática: no se guarda más tiempo que el de Google, navegando
  no sale a internet, y cerrar sesión las borra.
- Regla de Google en AGENTS ajustada; R34 abierto como riesgo asumido.

## Sesión 2026-10-31 — Sombreado del terreno

- Ale decidió sumar el sombreado: «con que mejore un poco, ya es un caso de
  éxito; no nos comparamos con Google Earth» (decisión 079 y regla en AGENTS).
- Cada sector baja ahora el sombreado del terreno (acercamientos 12 a 14), en
  los dos mapas. Lo arma el servidor con la altura de 5 m de IDECOR, completa
  con la de 30 m, suaviza y guarda de a medio metro. Navegando se lee solo del
  celular. Va debajo de arroyos, senderos y nombres.
- El borde del sector quedó limpio sin franja extra: donde falta el pedazo,
  el mapa no sombrea.
- Mirándolo con el motor del mapa aparecieron líneas en las uniones y una malla
  fina: eran cómo se le pedía el dato a IDECOR. Corregidos, con prueba.
- Medido: ≈ 1,3 MB más por sector de 6 × 4 km.
- Si IDECOR no contesta, el sector baja igual con el sombreado de 30 m, avisa
  con el motivo y ofrece «Reintentar sombreado» (Ale; R33 resuelto).
- Probado por Ale en el celular: en sectores de 12 × 12 km los pedazos de lejos
  fallaban siempre (IDECOR tarda más de 30 s) y el sombreado sobre la foto no
  se notaba. Ahora los de lejos se arman en el celular con los de cerca, y a
  IDECOR se le piden como mucho 3 a la vez entre todas las descargas.
- Pendiente: que Ale toque «Reintentar sombreado» en sus sectores y lo mire
  sobre la foto.

## Sesión 2026-10-30 — Nitidez del satelital sin conexión

- Ale preguntó si el satelital bajado podía verse como Google Earth. Se midió
  en Los Gigantes: hoy es Sentinel-2 de 10 m y bajar más acercamientos no
  agrega nada. Esri tiene 0,34 m ahí, pero su licencia no deja guardarla para
  una app como TrackApp; las pagas se descartan por caras y OpenAerialMap no
  tiene nada. Sin cambios en la foto.
- Ale rechazó el aviso en Descargas sobre el detalle de la foto.
- Prueba de sombreado con la altura de 5 m de IDECOR: mejora a distancia de
  sector y poco de cerca. Las líneas rectas vienen del dato de IDECOR y se
  limpian suavizando apenas; pesa ≈ 0,3 MB por sector. El de 30 m, que ya se
  baja, mejora poco. Queda a decisión de Ale.
- Todo documentado con imágenes en la decisión 079, para no volver a
  investigarlo. La 007 decía que las curvas saldrían de IDECOR 5 m; salen de
  Mapterhorn 30 m (013). Se corrigió la 007.
- Sin cambios de código.

## Sesión 2026-10-24 — Casa y Atención en los puntos

- Tipo de punto nuevo, Casa, con chimenea y ventana para no confundirse con el
  refugio (decisión 078). Al traer de afuera, «casa» y «vivienda» se reconocen
  como Casa; «Refugio Casa Vieja» sigue siendo refugio.
- Marca nueva en los puntos, Atención: contorno rojo del ícono en todos los
  mapas y en las listas, y «Atención» en la ficha. Se pone al crear o editar en
  Mapas, con señal; navegando no aparece y una edición sin señal no la toca.
  Administrador en todos los puntos, Premium en los suyos. No afecta nada más.
- Base: valor `casa`, columna `atencion` con su permiso por columna (sin él la
  base rechazaba el guardado) y una regla que impide Atención en lo de
  OpenStreetMap. Probado con el rol del administrador y deshecho.

## Sesión 2026-10-22 — Caminos desde una salida

- Módulo nuevo (decisión 077): Marcas → «+» → «Desde una salida». La línea
  del GPS de una salida se abre como borrador; la app marca en verde lo que va
  sobre Caminos existentes (pasillo de 20 m) y dibuja esos Caminos encima,
  finos, para ver las dos líneas. El usuario corta, descarta, corrige puntos y
  elige qué partes son Caminos nuevos; propone pegar puntas a un Camino vecino.
- Antes de diseñar se probó con datos reales: la salida Challenger contra
  «Tramo Challenger» coincide dos veces (ida y vuelta) con pasillos de 15 a
  40 m; con 10 m se cortaba en pedazos.
- El mapa compartido suma una capa para dibujar Caminos por encima de otra
  línea. La bajada del archivo GPS de una salida quedó compartida (una vez por
  apertura).
- Corrección de Ale: crear un Camino no se distinguía de editar el GPS. Ahora
  la parte se vuelve la tarjeta «Camino nuevo» con nombre, actividades propias,
  puntas, Cancelar (con confirmación) y Guardar; uno a la vez.
- Ale guardó «Cuesta del Perro - Refugio CAC» y no lo veía en Marcas: quedó
  bien guardado, pero solo con Trekking, y Marcas abre con su actividad
  principal (Mountain bike), así que queda oculto hasta elegir Trekking.
- Pedido de Ale: en Marcas las actividades de Caminos quedan siempre a la vista,
  también con la tarjeta cerrada. En Marcas y Consultas, si la actividad deja
  Caminos afuera, se avisa: «1 Camino de otras actividades no se muestra».

## Sesión 2026-10-22 — Buscar y filtrar sin volver a la base

- Salidas: el buscador por título va arriba de la lista («Buscar salida») y
  achica mientras se escribe. A su derecha, el ícono de filtrar abre actividad,
  esfuerzo, participantes y fechas. «Qué hicieron» pasó a «Actividad» y «Quién
  fue» a «Participantes». El calendario quedó solo, arriba a la derecha.
- Decisión de Ale (ampliación de la 054): buscar, filtrar o tocar un botón no
  le pregunta a la base. Salidas se trae entera una vez por apertura, con los
  usuarios; lista, ficha, cargar, editar y calendario leen de ahí. El archivo
  GPS se baja una vez. Los editores de Camino y de Circuito, y editar desde los
  tres puntos, también leen una vez. Comprobado en la app: escribir, filtrar,
  abrir una salida y volver no hicieron pedidos.
- Circuitos: buscador por nombre, filtro por actividad, creado por, largo
  (desde/hasta en km) y esfuerzo, todo en el celular, también sin señal. Cada
  Circuito muestra quién lo creó, en la tarjeta y en el detalle; el dato viaja
  con el paquete del celular. En el celular el «+» flota abajo a la derecha.
- Corrección de Ale: Participantes no se quedaba como botones, se busca. En
  la ventana de filtros se escribe el nombre y aparecen los que coinciden con
  su foto; los elegidos quedan como etiquetas con foto y cruz. Lo mismo en
  «Creado por» de Circuitos. Busca sobre los usuarios ya traídos.
- Tipo de punto nuevo: Campamento, con una carpa (el mismo dibujo de los
  campings del mapa). Se habilitó en la base en la misma tanda y se probó un
  guardado real con el rol de usuario, deshecho al final. Al traer archivos,
  «camping», «acampe» o «carpa» lo reconocen, antes que el nombre del lugar
  («Camping La Cumbrecita» no queda como Cumbre).

## Sesión 2026-10-22 - Publicar actividades personales y selección de Caminos

### Estado al inicio
Ale confirmó el desarrollo local y pidió subirlo a producción.
### Lo que se hizo
Se prepara la publicación conjunta de las actividades del perfil, la selección múltiple de Consultas y Marcas, los Caminos secundarios neutros y los íconos de actividades. La migración de actividad principal ya está aplicada y verificada. Se comprobaron nuevamente tipos y lint sin errores y las 976 pruebas pasaron. Ale confirmó explícitamente el destino público alenores/TrackApp- y la actualización de producción. Versión publicada: 424f7b108ebee50fa658916f0fc48cbf0a037ca4. Vercel confirmó READY en producción, despliegue dpl_EpTzwTJLSgpQJx6JJGjzgYVJYf9L; dominio track-app-hazel.vercel.app. Compilación y comprobación de precarga sin errores. La subida se realizó mediante el conector de GitHub porque la terminal no tiene salida a internet. La referencia local de Git sigue en 5f7f610: el entorno permite leer .git pero no escribirlo; los cambios locales de Salidas y sus piezas compartidas no forman parte de esta publicación.
### Decisiones tomadas
Publicación en producción autorizada expresamente por Ale.
### Documentos actualizados
Registro de sesión.
### Deuda o inconsistencias detectadas
La revisión visual con sesión iniciada queda pendiente por el bloqueo del entorno local informado anteriormente.
### Pendientes para la próxima
Revisar el resultado con la cuenta iniciada en PC y celular.


## Sesión 2026-10-22 - Actividades personales como inicio de los mapas

### Estado al inicio
El perfil guardaba actividades pero no una principal. Consultas y Marcas comenzaban sin selección.
### Lo que se hizo
Se incorporó actividad_principal al perfil, validada contra sus actividades. Se guarda junto con ellas y se impide anunciar éxito si no se actualizó ningún perfil. El armazón entrega la configuración ya leída; los mapas no hacen consultas adicionales. Los selectores separan actividades propias de las otras. La elección del mapa sigue siendo temporal. Validación: tipos sin errores, lint sin errores (avisos previos), 974 pruebas generales más 2 nuevas de interacción aprobadas. En la base se verificaron escritura y lectura de la principal, rechazo de una principal ajena y aislamiento entre perfiles usando el rol autenticado; transacción revertida al terminar.
### Decisiones tomadas
Una o varias actividades por usuario. Al abrir cada consulta se elige solo la principal del perfil. Para perfiles anteriores con actividades se usa la primera guardada, confirmado por Ale.
### Documentos actualizados
Decisión 076, esquema, usuarios y diseño exterior; decisión 075 marcada como sustituida parcialmente.
### Deuda o inconsistencias detectadas
La revisión visual y el guardado completo desde navegador están bloqueados: Next no arranca por EPERM al resolver C:/Users/Usuario, incluso en la copia de verificación. La regla anterior de Consultas en AGENTS continúa pendiente de alineación: documento protegido. Los avisos de seguridad de funciones preexistentes no fueron introducidos por esta migración.
### Pendientes para la próxima
Revisión visual, prueba con sesión de usuario y publicación cuando se autorice.


## Sesión 2026-10-22 - Cada consulta empieza sin actividades

### Estado al inicio
La selección múltiple en desarrollo recuperaba preferencias anteriores.
### Lo que se hizo
Se retiraron la persistencia y la migración de elecciones previas. Se permite selección vacía y se muestra cómo elegir actividades. Se verificó que una nueva consulta no recupera la selección anterior.
### Decisiones tomadas
Consultas y Marcas empiezan de cero, sin actividad automática; decisión expresa de Ale.
### Documentos actualizados
Diseño exterior y decisión 075.
### Deuda o inconsistencias detectadas
La revisión visual del conjunto anterior sigue pendiente. La regla antigua de Consultas en AGENTS debe alinearse con la decisión 075; el entorno impide editar ese documento protegido.
### Pendientes para la próxima
Completar la revisión visual y la publicación cuando corresponda.


## Sesión 2026-10-22 — Publicación del conjunto completo

### Estado al inicio

Ale pidió subir a producción todos los cambios desarrollados con Codex,
incluidos los de otros chats. La versión principal reúne las mejoras de Marcas,
la elección inicial del punto en Google, la conservación de la vista, el
acercamiento del enlace a Google, los triangulitos y las acciones de la ficha.
Vercel ya tenía activa esa versión de código; faltaban las últimas reglas.

### Lo que se hizo

Se revisó el conjunto completo contra la versión activa de Vercel y se
comprobaron los tipos, la calidad del código y las 963 pruebas automáticas.
Se incluye el cambio local pendiente que retira la regla de tratar todos los
datos de la base como descartables, además de quitar el boceto obligatorio.
Se prepara y envía la versión principal completa a producción.
Los adjuntos temporales de los chats no forman parte de la aplicación.

### Decisiones tomadas

Publicación del conjunto completo, autorizada expresamente por Ale.

### Documentos actualizados

Reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Los controles de calidad conservan 16 avisos previos, sin errores.

### Pendientes para la próxima

Revisión visual de Ale con la cuenta iniciada en PC y celular.

---

## Sesión 2026-10-22 — Quitar el boceto obligatorio

### Estado al inicio

Las reglas exigían un boceto aprobado antes de implementar cualquier cambio visual.

### Lo que se hizo

Se quitó esa obligación de las reglas del proyecto.

### Decisiones tomadas

Ale indicó que los bocetos previos ya no son necesarios como requisito de trabajo.

### Documentos actualizados

Reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Ninguno por este cambio de reglas.

---

## Sesión 2026-10-22 — Igualar el acercamiento al abrir Google Maps

### Estado al inicio

Ale confirmó que el enlace abría el lugar correcto, pero demasiado alejado.
Se enviaba el mismo número de zoom aunque los motores usan escalas distintas.

### Lo que se hizo

El enlace convierte el zoom sumando un nivel antes de redondearlo y limitarlo
al máximo admitido por Google. La prueba verifica la igualdad de escala y
conserva la comprobación del centro, en computadora y celular.

### Decisiones tomadas

Ale aprobó esta conversión. La app usa el zoom actual en cualquier acercamiento.
El destino sigue siendo Google Maps. No se publica.

### Documentos actualizados

Decisión 072 y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Revisión visual de Ale del acercamiento corregido en el servidor local.

---

## Sesión 2026-10-22 — Agregar marcas sin perder el lugar

### Estado al inicio

Al agregar una marca se invertían mapa y datos en PC, y los editores abrían
sin el centro ni el zoom del mapa de Marcas. Un punto nuevo no tenía coordenada.

### Lo que se hizo

Al elegir Punto, se toca primero su ubicación sobre Google. El formulario
recibe la coordenada y la cámara exacta y continúa sobre el mapa propio.
Trazo y Camino nuevo también reciben la vista de Marcas. Los formularios,
la importación y la edición mantienen datos a la izquierda en PC, conservando
el orden del celular. Se agregaron pruebas para la coordenada, la cámara,
la cancelación y el regreso a la lista.

### Decisiones tomadas

Decisión 074: excepción acotada para elegir un punto sobre Google. Ale aprobó
el boceto y pidió implementar sin más bocetos. No se publica.

### Documentos actualizados

Reglas de agentes, diseño para exterior, decisiones 050 y 074, y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Revisión visual en PC y celular con la cuenta de Ale.

---

## Sesión 2026-10-22 — Habilitar Sitio y Estacionamiento en la base

### Estado al inicio

Ale mostró el rechazo al guardar un punto de tipo Sitio. Los registros de la
base confirmaron el rechazo de `sitio`; el catálogo tenía doce tipos y faltaban
tanto `sitio` como `estacionamiento`, aunque la interfaz ya ofrecía ambos.

### Lo que se hizo

Con aprobación de Ale, se aplicó en producción la migración
`20261022121659_habilitar_iconos_estacionamiento_y_sitio`, usando el cambio
ya preparado en `scripts/supabase-iconos-estacionamiento-y-sitio.sql`.
Una consulta posterior confirmó que la base acepta ambos valores y que
los catorce tipos están habilitados. La migración quedó registrada.
Ale confirmó desde su celular que pudo guardar puntos de ambos tipos:
primero Estacionamiento y después Sitio. La prueba corresponde al tipo de
punto, independientemente de la ubicación elegida.

### Decisiones tomadas

Se habilitaron los dos tipos que faltaban, sin modificar la aplicación.
Antes de dar por terminado un tipo nuevo, comprobar que la base real lo acepta.

### Documentos actualizados

Esquema de la base y este registro. Queda resuelto el pendiente del 2026-10-15
de habilitar ambos tipos y probar su guardado desde el celular.

### Deuda o inconsistencias detectadas

El esquema documentaba ambos tipos antes de estar habilitados en producción.
Se aclararon las fechas de incorporación a la interfaz y a la base.
La revisión de seguridad posterior conserva los avisos previos a este cambio.

### Pendientes para la próxima

Ninguno de este arreglo: la base acepta ambos tipos y Ale confirmó que
los dos se guardan correctamente desde su celular.

---

## Sesión 2026-10-22 — Actividades en Marcas sin perder el lugar

### Estado al inicio

Ale confirmó que tocar cualquier actividad en Marcas movía el mapa y cambiaba
el zoom. La pantalla volvía a encuadrar todas las marcas al cambiar un filtro.

### Lo que se hizo

Cambiar la actividad, elegir «Todas» o repetir la seleccionada deja intacta
la orden de cámara. Elegir una marca sigue llevando el mapa hasta ella.
Se agregó una prueba de regresión en PC y celular.

### Decisiones tomadas

Decisión 073, solicitada y confirmada por Ale. El cambio queda local.

### Documentos actualizados

Diseño para exterior y decisión 073.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Revisión visual de Ale. El navegador disponible muestra el aviso de falta
de conexión. No se publicó.

---

## Sesión 2026-10-22 — Abrir Google Maps desde Marcas

### Estado al inicio

Ale quería comparar en Google Maps el territorio que miraba en Marcas,
con un ícono fuera del mapa y sin mostrar coordenadas.

### Lo que se hizo

Se agregó el acceso junto al título de Marcas en PC y celular. El enlace
se actualiza con el centro real al mover el mapa y abre otra pestaña con
esa zona; también pasa el acercamiento redondeado. Se comprueba el enlace
con dos centros distintos, en las dos distribuciones de pantalla.

### Decisiones tomadas

Decisión 072, aprobada por Ale. Mantener todos los cambios locales.

### Documentos actualizados

Diseño para exterior, glosario y decisión 072.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Revisión visual de Ale y prueba desde su celular. No se publicó.

---

## Sesión 2026-10-21 — Lápiz en la ficha del Camino

### Estado al inicio

En Marcas, para editar un Camino había que volver a la lista, abrir los tres puntos y elegir Editar.

### Lo que se hizo

Abajo de la ficha del Camino hay un lápiz y, al lado, un tachito. El lápiz abre la misma pantalla de editar. El tachito pide confirmación y elimina el Camino igual que en los tres puntos. Solo lo ve quien puede cambiar ese Camino.

### Decisiones tomadas

Ale, 2026-10-21. Decisión 071.

### Documentos actualizados

Decisión 071.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Probarlo en el celular.

---

## Sesión 2026-10-21 — Triangulitos en a pie con equipo

### Estado al inicio

«A pie con equipo» se dibujaba con puntitos. De lejos se confundía con «por explorar».

### Lo que se hizo

Esa condición pasa a una línea continua con triangulitos chicos, del mismo estilo que las X de «sin paso». El cambio está en el mapa, en el botón de la condición, en el gráfico de alturas y en la forma del Circuito vista desde arriba.

### Decisiones tomadas

Ale, 2026-10-21: triangulitos muy chicos en lugar de la línea cortada. Decisión 070.

### Documentos actualizados

Decisión 070, glosario y diseño para exterior.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Mirarlo en el celular, de día y de noche, de cerca y de lejos.

---

## Sesión 2026-10-20 — Google al traer un archivo

### Estado al inicio

Al traer un archivo, la vista previa usaba el mapa propio. Ahí no se dibuja: se decide si cada línea o punto se suma.

### Lo que se hizo

Esa vista previa pasa a mostrar Google, igual que las consultas. La línea queda como vino en el archivo. Corregirla sigue en el editor, con el mapa propio.

Los Caminos y el trazo que se sigue al navegar llevan un envoltorio claro y continuo sobre la foto y de noche. En el mapa simple de día no lleva borde: se ve el color del Camino solo. El gris de noche quedó un poco más marcado para no confundirse con el borde claro.

### Decisiones tomadas

Ale, 2026-10-20: Google en esa pantalla, porque solo se confirma. No se marcan puntos ni se mueve la línea.

### Documentos actualizados

Decisión 050 y la regla de producto.

### Deuda o inconsistencias detectadas

Ninguna.

---

## Sesión 2026-10-18 — Barra más baja, círculo aparte

### Estado al inicio

En el celular la barra era alta. «Navegación libre» ocupaba dos renglones y el círculo verde iba apoyado sobre la tarjeta.

### Lo que se hizo

La barra quedó más baja. El ícono de cada entrada queda pegado a su palabra. El del medio no lleva texto: es el círculo verde, suelto, y la barra se abre en una curva para que entre los dos se vea el fondo. Asoma hacia arriba un 40 % del círculo, con un aire fino alrededor.

### Decisiones tomadas

Ale, 2026-10-18: sin las palabras «Navegación libre» en la barra, íconos más cerca del texto, y el círculo como una pieza aparte, con aire alrededor.

### Documentos actualizados

Este registro.

### Deuda o inconsistencias detectadas

Ninguna.

---

## Sesión 2026-10-18 — Barra del celular

### Estado al inicio

En el celular las cinco entradas pesaban igual y la barra usaba el mismo color que las tarjetas.

### Lo que se hizo

La barra flota, separada del borde. La brújula de Navegación libre queda en el medio, verde y un poco más arriba. El fondo de la barra es un gris un paso distinto del de las tarjetas, en sol y en noche.

### Decisiones tomadas

Ale, 2026-10-18: la brújula manda, y la barra no se confunde con una tarjeta.

### Documentos actualizados

Este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Mirarla en un celular real, en sol y en noche.

---

## Sesión 2026-10-18 — Editar y eliminar chicos en el detalle

### Estado al inicio

En el detalle de un Circuito y de una Salida, Editar y Eliminar ocupaban
todo el ancho.

### Lo que se hizo

Pasaron a dos círculos abajo: lápiz para editar y tacho rojo para eliminar.
El tacho sigue pidiendo confirmación.

### Decisiones tomadas

Ale, 2026-10-18: así no se tocan sin querer.

### Documentos actualizados

Reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Ninguna.

---

## Sesión 2026-10-18 — El recorrido de una salida

### Estado al inicio

En el detalle, la miniatura del recorrido era chica. Al abrir el mapa, la
línea salía gris con sol y clara de noche. No había gráfico de alturas.

### Lo que se hizo

La miniatura quedó el doble de grande. Con sol, la línea del mapa es naranja.
Debajo de la miniatura se ve el gráfico de alturas si el archivo GPS las trae.

### Decisiones tomadas

Ale, 2026-10-18. Decisión 069.

### Documentos actualizados

Decisión 069 y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Mirarlo en el celular, en una salida que tenga archivo GPS con alturas.

---

## Sesión 2026-10-18 — Circuitos en el mapa se lee en tres partes

### Estado al inicio

Al navegar un Circuito, la ventana mezclaba el sector, un ícono de mapa y
el Circuito que se estaba haciendo, con tilde, en el mismo bloque.

### Lo que se hizo

El sector se elige por su nombre. El Circuito que se está haciendo queda
aparte, sin tilde. Los demás del sector van abajo, y recién ahí aparecen
Todos y Ninguno. El mapa de adentro se sacó.

### Decisiones tomadas

Ale, 2026-10-18: tres partes, sin texto de ayuda, y sin un mapa para llegar
a otro sector. Decisión 068.

### Documentos actualizados

Decisión 068, el ajuste en la 025, glosario y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Mirarlo en una zona con varios sectores y en una con uno solo.

---

## Sesión 2026-10-18 — Información al navegar un Circuito

### Estado al inicio

Al navegar un Circuito, un círculo abría una ventana titulada Alturas. El
gráfico se entendía; los colores y las líneas de abajo, no.

### Lo que se hizo

Esa ventana pasó a llamarse Información. Adentro van el nombre del Circuito,
la forma vista desde arriba con los colores de cada tramo, el largo y dónde
estás, y el gráfico de alturas como estaba. La ayuda de colores se abre solo
al tocar el círculo de ayuda.

### Decisiones tomadas

Ale, 2026-10-18: el título dice qué muestra la ventana, no el nombre del
Circuito. La miniatura es la línea vista desde arriba. La ayuda no queda
siempre a la vista. Decisión 067.

### Documentos actualizados

Decisión 067, diseño exterior, glosario, reglas de la app y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Abrirlo en el celular, con sol y de noche, en un Circuito con tramos de
distinto color.

---

## Sesión 2026-10-18 — El aviso de mapa es un círculo

### Estado al inicio

Al navegar un Circuito, si faltaba un tramo de mapa, arriba a la izquierda
quedaba escrito «Sin mapa descargado», aunque el mapa simple sí estuviera.

### Lo que se hizo

Esa pastilla pasó a ser un círculo ámbar con «!». El texto se ve al tocarlo
y se cierra al tocar afuera. Si falta un tramo, el texto dice eso.

### Decisiones tomadas

Ale, 2026-10-18: el cartel fijo era invasivo y nombraba de más. Decisión 066.

### Documentos actualizados

Decisiones 014, 025 y 066, y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Mirarlo en el celular, en un Circuito con el simple bajado y un tramo sin mapa.

---

## Sesión 2026-10-17 — La mira roja cuando el GPS falla

### Estado al inicio

Si el GPS fallaba, un cartel rojo quedaba fijo sobre el mapa. La mira del
botón no aparecía.

### Lo que se hizo

En los cuatro fallos la mira queda en el mapa y se pone roja. Sin permiso o
sin ubicación, el cartel aparece y se puede cerrar. Si tarda o deja de
responder, el cartel sale solo al tocar la mira.

### Decisiones tomadas

Ale, 2026-10-17: cartel solo en los dos fallos graves, y siempre se puede
cerrar. La mira roja avisa los cuatro.

### Documentos actualizados

Reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Mirarlo en el celular: sin permiso, con la ubicación apagada, y tocando la
mira roja cuando el GPS tarda.

---

## Sesión 2026-10-17 — El inicio no inventa una pantalla

### Estado al inicio

Al abrir, hasta saber si había señal, aparecía un aviso con accesos a
Circuitos y Navegación libre. Un momento después, si había señal, esa
pantalla desaparecía y se abría Salidas.

### Lo que se hizo

Esa pantalla se eliminó. Mientras se averigua la señal solo se ve que la app
está pensando. Con señal abre Salidas. Sin señal abre Circuitos.

### Decisiones tomadas

Ale, 2026-10-17: sin señal el inicio es Circuitos. Mientras piensa, una
animación, no una pantalla aparte. Decisión 065.

### Documentos actualizados

Decisión 065, reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Abrirlo con señal y en modo avión, y mirar que no vuelva el aviso.

---

## Sesión 2026-10-17 — Escape cierra la cruz

### Estado al inicio

En la computadora, la cruz de cerrar no respondía a Escape en todos lados. Donde
sí respondía, si había dos ventanas abiertas Escape cerraba las dos.

### Lo que se hizo

Escape quedó igual que la cruz: cierra la pantalla, el panel o la ventana que
está adelante. Si hay otra detrás, se queda. También la cruz de salir de la
navegación.

El atrás del celular cierra solo la ventana que está adelante. Si hay una
confirmación encima de otra ventana, la de atrás se queda.

### Decisiones tomadas

Ale, 2026-10-17: en la computadora, Escape activa la cruz de cerrar. Decisión 064.

### Documentos actualizados

Decisión 064, diseño exterior, reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Probarlo en la computadora con una ventana, con una ventana encima de otra, y
navegando con la ficha de un Camino abierta.

---

## Sesión 2026-10-17 — Ficha de Camino y cruces de sin paso

### Estado al inicio

De lejos, las X de un Camino sin paso no se achicaban y se armaba una mancha
negra sobre la línea. Al tocar un Camino, la ficha ponía el nombre arriba y
los datos seguidos, como un texto corrido. Consultas y la navegación libre
compartían esa ficha; al navegar un Circuito, tocarlo no la abría.

### Lo que se hizo

Las X se achican al alejarse y las que se pisarían no se dibujan. La ficha
dice Consulta Camino arriba y cada dato va aparte. La misma se abre en
Consultas, en la navegación libre y al tocar un Camino dentro de un Circuito.

### Decisiones tomadas

Ale, 2026-10-17: misma ficha en los tres lugares; encabezado Consulta Camino;
datos separados; las X siguen el acercamiento del mapa. Decisión 063.

### Documentos actualizados

Decisión 063, diseño exterior y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Mirarlo en el mapa, de lejos y de cerca, y abrir la ficha en los tres lugares.

---

## Sesión 2026-10-17 — Ventanas: título, actividades y la elección de marca

### Estado al inicio

En las ventanas, el título quedaba más arriba que la cruz de cerrar. En la
navegación, el aviso de actividades tenía un texto de ayuda debajo del título
y el botón Listo no se veía como confirmación. Al marcar, elegir punto o
trazo abría la pantalla siguiente al toque, sin mostrar cuál se había tocado.

### Lo que se hizo

El título y la cruz de todas las ventanas quedan a la misma altura. El texto
de ayuda de actividades se sacó y Listo quedó en verde. Al elegir punto o
trazo, esa opción se marca en verde un instante y recién ahí se abre la
pantalla de marcar.

### Decisiones tomadas

Ale, 2026-10-17: título y cruz alineados; sin texto de ayuda en actividades;
Listo en verde; un instante para ver si se eligió punto o trazo.

### Documentos actualizados

Decisión 061 y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Mirarlo en el celular: la cruz a la altura del título, y que al tocar punto o
trazo se note cuál fue antes de que cambie la pantalla.

---

## Sesión 2026-10-16 — El GPS viejo no tapa el mapa

### Estado al inicio

Si el celular quedaba guardado un rato, al abrirlo aparecía un cartel amarillo
grande. Decía que el GPS no daba novedades y no se entendía qué había que hacer.

### Lo que se hizo

Ese cartel ya no aparece. La mira del botón de centrar es azul, como el punto
del mapa. Cuando la posición queda vieja, la mira pasa a amarillo y vuelve al
azul en cuanto el celular dice de nuevo dónde estás.

### Decisiones tomadas

Ale, 2026-10-16: el aviso es el color de la mira, no un cartel.

### Documentos actualizados

Reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Probar en el celular, con la pantalla bloqueada un par de minutos, que la mira
pase a amarillo y que no aparezca el cartel.

---

## Sesión 2026-10-16 — Panel de marcar y actividades en la navegación

### Estado al inicio

Punto nuevo y trazo nuevo, dentro de las navegaciones, tenían un panel con
fondo y título propios, sin la cabecera ni los colores del resto. El círculo
de Caminos en la navegación libre abría un recuadro suelto que solo dejaba
elegir una actividad.

### Lo que se hizo

El formulario de marcar usa el mismo panel que el resto: cabecera arriba,
colores del panel, y el contenido se desplaza debajo. Sirve para punto y
trazo, en las dos navegaciones.

La ventana de actividades es la misma que las demás. Al abrirla vienen las
cinco prendidas. Se puede dejar una, algunas o todas, y tiene que quedar al
menos una. En el mapa se ven los Caminos de las que quedaron prendidas. Si
un Camino sirve para varias de esas, muestra la clasificación de la primera.
La elección queda recordada en el celular. Consultas no cambia.

### Decisiones tomadas

Decisión 062. Ajusta la 036 solo en la navegación libre.

### Documentos actualizados

Decisión 062, un apunte en la 036, diseño exterior, reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna.

### Pendientes para la próxima

Probar en el celular, con sol y de noche, el panel de marcar y la ventana de
actividades. No está publicado.

---

## Sesión 2026-10-16 — Marcar un punto ya no queda cortado

### Estado al inicio

Desde la navegación libre, el lapicito, el «+» y después un punto abrían un
formulario más alto que el celular. No se podía bajar y quedaba cortado en el
borde de la pantalla. Lo mismo iba a pasar con un trazo, y en la navegación de
un Circuito.

### Lo que se hizo

Ese formulario ahora se desplaza hasta Guardar, sin salirse de la pantalla. El
dedo ya no se frena encima de él. Sirve para punto y trazo, en las dos
navegaciones.

En la navegación libre, el botón «Actividad» pasó a ser un círculo con el
ícono de Caminos, el mismo de Marcas. El texto ancho tapaba el mapa.

La pantalla de marcar, en las dos navegaciones, cierra con una X y con el
botón de atrás. Al lado de la X está el ícono de centrar en el GPS, el mismo
de siempre. Al abrir, el mapa que queda arriba se centra donde estás. Un
punto queda ahí salvo que se toque otro lugar. Un trazo se dibuja recién al
apretar «Comenzar a dibujar»: el panel se achica y quedan deshacer, cancelar
y finalizar.

### Decisiones tomadas

Decisión 061. El trazo no arranca en el GPS. Finalizar vuelve al formulario;
se guarda con Guardar.

### Documentos actualizados

Decisión 061, diseño exterior y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Mirarlo en el celular: navegación libre y la de un Circuito, punto y trazo,
hasta llegar a Guardar.

---

## Sesión 2026-10-15 — Ríos y huellas sobre el satelital

### Estado al inicio

En la navegación, el satelital mostraba la foto, los nombres y las curvas. Los
ríos y las huellas, que en el mapa simple se leen bien, no se dibujaban encima
de la foto.

### Lo que se hizo

En la navegación libre y en la de un Circuito, sobre la foto van ríos, arroyos,
senderos y huellas. El color de la tierra no se pinta. Al marcar un rectángulo
la foto sigue pelada.

### Decisiones tomadas

Decisión 060. Las huellas y las calles van oscuras con sol y claras de noche,
porque el color del mapa simple desaparece sobre la foto.

### Documentos actualizados

Decisión 060, glosario, diseño exterior, la decisión de cómo llega el mapa y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Mirarlo en el celular, con un mapa satelital ya bajado, de día y de noche.

---

## Sesión 2026-10-15 — Líneas de zonas y sectores en Marcas

### Estado al inicio

En Marcas, las zonas tildadas dibujaban su borde y no había forma de apagarlo
ni de ver los sectores.

### Lo que se hizo

Arriba del panel de Marcas quedaron los tres circulitos: nada, zonas, o zonas
y sectores. Al abrir se ven las zonas tildadas. La navegación libre no cambia.

### Decisiones tomadas

Decisión 059.

### Documentos actualizados

Decisión 059, decisión 056, diseño exterior, reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Probarlo en el celular, con la cuenta iniciada.

---

## Sesión 2026-10-15 — Curvas naranjas sobre el satelital

### Estado al inicio

Las curvas de nivel iban en violeta en los dos mapas. Sobre la foto satelital
no se distinguían del terreno.

### Lo que se hizo

En la navegación libre y en la de un Circuito, con el satelital y las curvas
prendidas, las líneas y los números van en naranja clarito. En el mapa simple
siguen en violeta.

### Decisiones tomadas

Actualización de la decisión 013. Ale, 2026-10-15.

### Documentos actualizados

Decisión 013 y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Mirarlas al sol, sobre pasto seco, por si el naranja clarito se pierde igual.

---

## Sesión 2026-10-15 — Estacionamiento y Sitio en los puntos

### Estado al inicio

Al marcar un punto se elegía entre doce tipos: refugio, arroyo, cumbre,
puente, pueblo, cartel, fuente, iglesia, cruce, mirador, cascada y tranquera.

### Lo que se hizo

Se sumaron dos tipos: **Estacionamiento** y **Sitio**. Aparecen al elegir qué
es el punto, en la lista y en el mapa, con su dibujo.

### Decisiones tomadas

Ale pidió esas dos categorías. El botón dice «Sitio», en singular, como el
resto (Refugio, Tranquera).

### Documentos actualizados

Glosario, esquema de la base y este registro.

### Deuda o inconsistencias detectadas

La base tiene que aceptar los dos nombres nuevos. Si no, al guardar uno de
esos puntos va a rechazarlo.

### Pendientes para la próxima

Confirmar en la base que ya acepta estacionamiento y sitio, y probar marcar
uno de cada uno.

---

## Sesión 2026-10-15 — Líneas de zonas y resultados en Consultas

### Estado al inicio

En Consultas, los circulitos de líneas (nada, zonas, zonas y sectores) iban
arriba del panel, aparte del casillero de Zonas. Los resultados de la
búsqueda quedaban debajo de esos circulitos, sueltos.

### Lo que se hizo

Destildar Zonas apaga las líneas. Con Zonas prendida, adentro se elige si se
ven solo las zonas o también los sectores. Los resultados quedan justo debajo
del cuadro de buscar, juntos en un recuadro. Al marcar un punto, un Camino o
un trazo, los tres circulitos siguen igual.

### Decisiones tomadas

Decisión 058.

### Documentos actualizados

Decisión 058, decisión 056, glosario, diseño exterior, reglas de agentes y
este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Probarlo en el celular, con la cuenta iniciada.

---

## Sesión 2026-10-15 — La lista de Marcas sigue al mapa

### Estado al inicio

En Marcas, la lista mostraba todas las zonas, Caminos, puntos y trazos, aunque
el mapa estuviera acercado a un solo lugar.

### Lo que se hizo

La lista de Marcas queda con lo que entra en el mapa que se está mirando. Al
acercarse o moverse, lo de afuera deja de listarse. El mapa sigue mostrando
lo tildado. Consultas no cambia.

### Decisiones tomadas

Decisión 057.

### Documentos actualizados

Decisión 057, glosario, diseño exterior, decisión 052, reglas de agentes y
este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Probarlo en el celular, con la cuenta iniciada.

---

## Sesión 2026-10-15 — Casillas de cada marca más claras

### Estado al inicio

En Marcas, la casilla de una zona y la de toda la categoría Zonas se veían iguales.

### Lo que se hizo

La casilla de cada marca quedó en verde suave. La de la categoría sigue en verde lleno.

### Decisiones tomadas

Pedido de Ale, 2026-10-15. Quedó anotado en el diseño exterior.

### Documentos actualizados

Diseño exterior y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Mirarlo en el celular, en modo sol y en modo noche.

---

## Sesión 2026-10-15 — Líneas y buscador al marcar

### Estado al inicio

Consultas mostraba siempre el perímetro de las zonas y no las líneas de los
sectores. Al marcar un punto, un Camino o un trazo el mapa no tenía lupa ni
forma de prender esas líneas.

### Lo que se hizo

- Tres opciones de líneas, las mismas en Consultas y al marcar. Consultas
  abre con las zonas. Marcar abre sin líneas. Los sectores se suman solo
  junto con las zonas.
- En punto nuevo, Camino nuevo y trazo nuevo, una lupa junto a ubicarme y ver
  en grande. Al escribir filtra lo que ya está cargado. Los pueblos se buscan
  al apretar un botón, y el mapa viaja hasta el lugar elegido.

### Decisiones tomadas

Decisión 056.

### Documentos actualizados

Decisión 056, glosario, diseño exterior, reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Probar la lupa y las líneas en el celular, con la cuenta iniciada.

---

## Sesión 2026-10-15 — Buscador en Consultas

### Estado al inicio

Consultas mostraba los filtros de Caminos, Zonas y Detalles. Adentro de
Caminos estaba la ayuda de colores y líneas.

### Lo que se hizo

- Se sacó esa ayuda de la sección Caminos.
- Arriba del panel, en la computadora y en el celular, hay un buscador de
  zonas, Caminos y Detalles. No distingue mayúsculas ni tildes. Cada carácter
  vale más en una zona, después en un Camino y al final en un detalle.
- Al elegir un resultado, el mapa se acerca. Si esa capa estaba apagada, se
  prende. En el celular el panel baja para ver el mapa.
- Ese acercamiento, y el de elegir una marca en Marcas, es un viaje: el mapa
  se traslada y se acerca de a poco, para que se vea de dónde venía. Abrir el
  mapa y cambiar filtros siguen siendo un salto.
- Al salir de una página sin guardar, el cartel pregunta si querés salir. Los
  botones dicen Cancelar y Confirmar. Vale para un Camino nuevo y para marcar
  en el cerro.

### Decisiones tomadas

Decisión 055.

### Documentos actualizados

Decisión 055, glosario, diseño exterior, reglas de agentes y este registro.

### Deuda o inconsistencias detectadas

Ninguna nueva.

### Pendientes para la próxima

Ninguno de este cambio.

---

## Sesión 2026-10-14 — Pantallas de casa y señal al volver del mapa

### Lo que se hizo

- Detalle de una Salida: el nombre queda arriba, con volver a la izquierda, y
  la fecha justo debajo de la foto. Los números van en dos filas (el largo
  arriba, el resto repartido) y la miniatura del mapa, centrada, con la
  descarga adentro, abajo a la izquierda. Editar y Eliminar quedaron abajo.
- Cargar y editar una Salida se ven igual. Si los números salen del archivo,
  se muestran y no se pueden escribir. Las actividades usan las mismas
  insignias del resto de la app. Cualquier fecha ocupa solo el ancho de una
  fecha.
- Detalle de un Circuito: mismo título y, abajo, Editar y Eliminar. Técnica,
  al cargar y al editar, son diez círculos: se toca uno y se rellenan los de
  la izquierda.
- En el editor de un Camino, Datos, Línea y Partes separan Guardar con una
  línea y lo dejan a la derecha.
- Al ampliar un mapa, la cruz queda arriba a la derecha. En la navegación
  libre y en la de un Circuito no está.
- Al editar un punto o un trazo, Eliminar queda debajo de Guardar.
- Al cerrar el mapa del cerro se vuelve a preguntar si hay señal, para que
  Salidas no quede como si siguieras sin internet.

### Decisiones tomadas

Ale confirmó estos arreglos para producción el 2026-10-14. Las listas siguen
con los tres puntos.

### Documentos actualizados

Reglas de agentes y este registro.

### Pendiente

Probar en el celular que, al salir de la navegación con señal, Salidas vuelve
a abrirse.

---

## Sesión 2026-10-13/14 — Fichas, carteles y editor de Camino

### Lo que se hizo

- Ficha de una marca: sin botones grandes; editar y eliminar en los tres
  puntos, solo para quien puede. Ficha del Camino como cartel que tapa todo
  (antes en el celular quedaba más alta que la pantalla y sin salida). En
  Mapas, en la computadora, las fichas se abren al costado del mapa.
- Todos los carteles con los colores del panel que sube. El de salir de la
  navegación pasó a la pieza única de emergentes.
- Los tres puntos se abren encima de todo: ninguna tarjeta los recorta.
- Editor de Camino: pestañas Datos, Línea y Partes (pieza nueva de pestañas);
  un solo «Guardar» por sección; actividades con insignias; Línea se edita al
  entrar, con íconos propios; partir arriba de Partes; condición y
  complejidad con su dibujo de línea y su color; sin paso no lleva
  complejidad; fecha de comprobación de hoy si no tiene; avisos junto a su
  botón; contador de caracteres chico.
- Foto: recortar, cambiar y quitar en los tres puntos de la foto, una sola
  forma de quitarla. Editar una marca: sin «Cerrar», encuadre del trazo,
  nombre en el título, botones de dibujo con íconos, íconos en «Qué es».

### Pendiente

- Probar en un celular real la ficha del Camino en la navegación libre.

---

## Sesión 2026-10-13 — Marcas, y Mapas con sus entradas en el menú

### Estado al inicio

Mapas tenía cinco pestañas arriba (Zonas, Mapa, Caminos, Anotaciones y
Descargas). Caminos y Anotaciones eran dos secciones para lo mismo, un Camino
solo se creaba trayendo un archivo, y las tranqueras dependían de que alguien
tocara un botón en cada sector.

### Lo que se hizo

- Charla de definición con Ale; todo quedó en la decisión 052.
- Mapas pasó a tener cuatro entradas en el menú: Consultas, Marcas, Zonas y
  Descargas. En PC se despliegan en la barra lateral; en el celular, tocar
  Mapas sube un panel para elegir.
- Pieza compartida de lista y mapa: lado a lado en PC, panel que sube desde
  abajo en el celular con los gestos de Vías de Escalada. La emergente ganó
  forma de hoja con los mismos gestos.
- Consultas: mapa con todo y filtros simples. Marcas: lista agrupada con
  tildes, filtros recordados, «+» para agregar a mano o traer de afuera, y
  editar o eliminar en los tres puntos. Se puede dibujar un Camino a mano.
- Tranqueras y alambrados se traen solos de OpenStreetMap al crear una zona,
  sin repetir, y quedan fijos (en la app, en la navegación y en el servidor).
- Se sacaron la pantalla de anotaciones del sector, su botón de OpenStreetMap
  y las pestañas viejas. Borrar una zona o un sector ya no borra marcas.
- Mapas es solo con conexión: sale del menú sin señal y no se guarda en el
  celular.
- «Anotación» se cambió por «marca» en todo lo que se ve en pantalla.
- Pruebas nuevas: lista de marcas, tranqueras de OpenStreetMap, menú de Mapas,
  Mapas sin señal y calentado sin zonas.

### Decisiones tomadas

Decisión 052. Ale salteó el boceto para este cambio: se revisa en la app.

### Documentos actualizados

Reglas de agentes, arquitectura, diseño exterior, glosario, decisión 052 y
este registro.

### Deuda o inconsistencias detectadas

- La prohibición de cambiar tranqueras y alambrados está en la app y en el
  servidor, pero todavía no como regla de la base.
- Quedaron funciones viejas de importar a un sector, sin uso, en
  `lib/anotaciones/importar.ts`.
- Con dos emergentes una encima de otra, el botón físico de atrás cierra las
  dos: es como funciona hoy el historial compartido.
- Hoy una zona no se puede agrandar después de creada; si un día se puede,
  hay que volver a pedir tranqueras y alambrados al agrandarla.

### Pendientes para la próxima

Probar los gestos del panel en un celular real, crear una zona de prueba para
medir cuánto pesan sus tranqueras y alambrados, y revisar todo con la cuenta
de Ale en modo sol y noche.

---

## Sesión 2026-10-12 — Menú y acciones consistentes

### Estado al inicio

Salidas, Circuitos, Mapas y perfiles mostraban entradas y acciones con formas
distintas. Circuitos era la pantalla de entrada, y varios detalles exigían
tocar un botón «Ver» dentro de una tarjeta.

### Lo que se hizo

- Se puso Salidas al principio y se compartió el orden e ícono del menú en
  celular y computadora.
- La entrada local abre Salidas con conexión y, sin señal, deja accesos a
  Circuitos y Navegación libre.
- Se compartieron botones redondos de volver y agregar, el menú de tres puntos
  y la indicación discreta de apertura de tarjetas. Se aplicaron a las
  pantallas de Salidas, Circuitos, Mapas, Caminos, anotaciones y perfil.
- Los botones para navegar un Circuito usan el ícono de Navegación libre.
- Las eliminaciones conservan su confirmación y sus controles de permisos.
- Se agregaron pruebas del orden del menú, de la entrada sin señal y de las
  acciones ocultas hasta abrir los tres puntos.

### Decisiones tomadas

Salidas es el inicio cuando hay conexión. La entrada sigue disponible sin
señal y muestra accesos directos a las navegaciones. Decisión 051.

### Documentos actualizados

Reglas de agentes, arquitectura, diseño exterior, glosario, decisión 051 y
este registro.

### Deuda o inconsistencias detectadas

Queda por comprobar la interfaz con sesión iniciada en modo sol y noche, y
probar las dos navegaciones en un celular real con modo avión. Los avisos de
mapas perdidos siguen en Circuitos mientras Salidas encabeza el menú.

### Pendientes para la próxima

Revisión visual con la cuenta del dueño y prueba real en el celular.

## Sesión 2026-10-11 — Activación de Google para TrackApp

### Estado al inicio

La integración estaba publicada, pero sin proyecto, facturación ni clave de
Google. Las consultas mostraban el satelital propio.

### Lo que se hizo

- Se creó un proyecto Google Cloud independiente de Vías de Escalada Córdoba.
- Ale completó personalmente la verificación de pago de la prueba gratuita.
- Se habilitó Map Tiles API. Google creó una clave y se limitó su uso a esa API.
- La clave quedó como secreto de producción en Vercel. Se reconstruyó la versión
  publicada y el despliegue terminó listo.
- La página de cuotas mostró 100.000 solicitudes de imágenes 2D por día y marcó
  ese límite como no ajustable. La prueba gratuita indica que no cobra
  automáticamente.
- La primera prueba real mostró que Google rechazaba los créditos con 400. El
  registro reveló que la app enviaba `sesion` donde Google exige `session`.
  Se corrigió y se añadió una prueba automática; pasaron TypeScript, lint sin
  errores y 813 pruebas.
- En producción se comprobó la imagen real, el logo y los créditos en Mapas y
  en el detalle de un Circuito, en modo sol y noche. El editor conservó los
  mapas propios; navegación libre no ofreció Google.

### Decisiones tomadas

Se mantuvo el proyecto de Google separado para TrackApp. No se cambió el
proveedor offline ni el diseño aprobado.

### Documentos actualizados

Riesgos, decisión 050 y este registro.

### Deuda o inconsistencias detectadas

No se pudo fijar el cupo diario previsto. Sigue pendiente la respuesta
contractual de Google sobre los dos proveedores en la misma app.

### Pendientes para la próxima

Probar las dos navegaciones en modo avión en un celular. Revisar el consumo
antes de activar un plan de pago por uso.

---

## Sesión 2026-10-09 — Google satelital solo en consultas

### Estado al inicio

Producción y el proyecto local estaban en la misma versión. El mapa offline
usaba los proveedores ya elegidos; consultas y editores compartían el fondo
propio en vivo. No había una clave de Google configurada.

### Lo que se hizo

- Ale aprobó el boceto de consulta con Google, edición con el mapa propio y
  navegación con los descargados.
- Las consultas de Mapas, zona, Circuito y Salida pueden mostrar la imagen
  satelital oficial de Google con sus créditos por área visible. El logotipo
  proviene del paquete oficial de Google y distingue su imagen de los datos de
  TrackApp. Editores y las dos navegaciones no ofrecen Google.
- Un puente con cuenta iniciada mantiene la clave en el servidor. Sin clave,
  la consulta conserva el satelital propio; si Google activado falla, muestra
  el motivo y vuelve a ese fondo.
- El motor offline publicado tiene la regla de Google `NetworkOnly` antes de
  guardar imágenes. Las pruebas comprueban acceso, `no-store`, coordenadas
  válidas y que Google no aparezca en la navegación.
- Pasaron TypeScript, lint sin errores, compilación y 812 pruebas automáticas.

### Decisiones tomadas

Decisión 050. La cuenta de Google y la prueba de imágenes reales siguen
pendientes. Ale necesita los pasos de activación.

### Documentos actualizados

AGENTS, arquitectura, glosario, riesgos, decisión 050, notas del boceto y este
registro.

### Deuda o inconsistencias detectadas

El uso de Google en una app que también incluye otro proveedor no cuenta con
confirmación contractual de Google. La aplicación no pudo probarse con imágenes
reales ni con un celular en modo avión durante esta sesión.

### Pendientes para la próxima

Crear y limitar el proyecto de Google Maps Platform, configurar la clave de
Map Tiles API, hacer la prueba visual real en sol y noche y probar navegación en
modo avión en un celular.

---

## Sesión 2026-10-08 (tarde) — Alturas, Circuitos completos y retiro de Rutas

### Estado al inicio

Caminos y Circuitos funcionaban, pero sin largo y desnivel del Circuito, sin
los datos que tenía Rutas y sin alturas: las líneas de Google Earth no las traen.

### Lo que se hizo

- Boceto aprobado por Ale (`docs/bocetos/circuitos-datos-y-alturas.html`).
- Cada Camino guarda una altura cada 25 m, medida con el relieve del terreno
  al guardar, y su desnivel positivo y negativo. La ficha del Camino muestra
  largo, desnivel y el gráfico de alturas; al señalarlo se marca el punto en el
  mapa. Las alturas viajan al celular con la línea.
- Cada Circuito suma técnica, esfuerzo, qué llevar, complicaciones y
  comentario, y las alturas de sus partes propias. Largo y desnivel se calculan
  con lo vigente de los Caminos, en el sentido del Circuito.
- La ficha del Circuito sigue el boceto: mapa, gráfico pintado con los colores
  de los Caminos, resumen, datos y el bloque de mapas con simple y satelital por
  sector. La lista muestra largo, desnivel, técnica y esfuerzo.
- La navegación del Circuito tiene el botón «Alturas» con «Estás acá» y lo que
  falta hasta el final.
- La lista de Circuitos vuelve a avisar los mapas perdidos y los Circuitos sin
  mapa, con los sectores que cruza la línea de verdad.
- Se corrigió que un Circuito sobre un Camino importado de Google Earth no se
  podía guardar (tercer número de altura en cero).
- Rutas se retiró: el inicio es la lista de Circuitos; la navegación del
  Circuito hace todo lo que hacía la de Rutas (registrar la Salida, anotar,
  «Circuitos en el mapa») más «Alturas»; la Salida queda vinculada al
  Circuito; la navegación libre quedó con Caminos; en cada zona, «Circuitos
  en el mapa»; la puesta al día dejó de bajar Rutas y libera sus líneas; las
  direcciones viejas llevan al inicio. Se borraron pantallas, acciones y piezas
  propias de Rutas y se descartó el prototipo de «partes de una ruta».
- Migraciones aplicadas: `caminos_alturas`, `circuitos_datos` y
  `salidas_circuito`. Pasaron TypeScript, ESLint y todas las pruebas. Se probó
  en la app con un Camino, un Circuito y una Salida de prueba («Prueba
  Claude…»), en modo sol y noche.

### Decisiones tomadas

Decisión 049: Caminos y Circuitos reemplazan a Rutas; alturas y desnivel.

### Documentos actualizados

AGENTS, decisión 049, esquema, glosario, notas del boceto y este registro.

### Deuda o inconsistencias detectadas

- Falta probar en un celular real, con GPS y en modo avión: «Estás acá»,
  registro con puntos y anotaciones desde la navegación del Circuito.
- La redirección de `/rutas` y `/navegacion/…` necesita reiniciar el servidor
  de prueba o publicar para verse.
- Piezas compartidas siguen en carpetas llamadas «rutas» (actividades, lectura
  de archivos GPS, indicadores, referencia de colores, bloque y aviso de
  mapas): conviene moverlas a carpetas neutras.
- La lista de Circuitos no tiene filtro (Rutas sí tenía).
- La base recuerda los mapas por cuenta, no por aparato: en un navegador donde
  nunca se bajaron, el aviso los cuenta como perdidos.
- Quedan en la base el Camino, el Circuito y un borrador de Salida de prueba,
  más un Camino de prueba retirado.

## Sesión 2026-10-08 — Circuitos guardados y navegación

### Estado al inicio

Estaban preparados el dibujo punto por punto, las capas diferenciadas del mapa,
el resumen permanente y las decisiones de producto. Faltaban el guardado, las
pantallas y la copia para navegar sin señal.

### Lo que se hizo

- Se creó la tabla de Circuitos y la historia de correcciones de Caminos, con
  permisos por categoría. La migración se aplicó a la base de TrackApp.
- Se integraron lista, editor, detalle y navegación de Circuitos. El editor
  dibuja libremente y sigue un Camino cuando dos puntos caen sobre él.
- El detalle muestra el resumen permanente, las clasificaciones vigentes, los
  Caminos retirados y las separaciones. También avisa si faltan mapas o parte
  del Circuito queda fuera de los sectores descargables.
- La puesta al día prepara la línea y el resumen para el celular. La pantalla
  de navegar solo lee lo guardado, con GPS y avisos si la posición envejece.
- Se corrigió el salto de escala al marcar el primer punto. Se comprobó el
  editor visualmente en modo sol y noche. Pasaron TypeScript, ESLint y 765
  pruebas automáticas.

### Decisiones tomadas

Se implementaron las decisiones 034 y 042–048 ya aprobadas por Alejandro. No
se introdujo una nueva decisión de producto.

### Documentos actualizados

AGENTS, arquitectura, esquema, glosario, usuarios, decisiones 042, 047 y 048,
y este registro.

### Deuda o inconsistencias detectadas

Queda verificar la navegación de un Circuito real en un celular con modo avión
y probar crear/editar/consultar con cuentas reales de las tres categorías. No
se crearon Circuitos de prueba en la base de producción.

### Pendientes para la próxima

Hacer la prueba guiada con Alejandro, en particular un Circuito que tome un
Camino y otro con una parte libre. El módulo anterior de Rutas sigue
conviviendo hasta definir su retiro.

## Sesión 2026-10-07 — Inicio del diseño de Circuitos en paralelo

### Estado al inicio

Mapas/Caminos estaba publicado y Ale comprobó que la importación muestra las
siete líneas de su KML. Seguían pendientes las pruebas completas de guardado,
edición, permisos y modo avión. Circuitos todavía no existía.

### Lo que se hizo

- Se documentó el vínculo dinámico entre Circuitos y Caminos y el aviso previo
  cuando se corrige la línea de un Camino.
- Se documentó que un Circuito con partes sin unir puede guardarse, siempre
  con aviso «Partes sin unir» y sin dibujar un enlace supuesto.
- Se preparó un encargo técnico detallado y limitado para que Claude estudie
  Circuitos en paralelo, sin tocar la app ni la base.
- Se preparó un primer boceto local del editor de Circuitos, todavía sin
  aprobación: combina partes de Caminos y partes dibujadas, muestra las
  separaciones y simula una corrección de Camino.
- Ale encontró ese primer boceto difícil de entender y visualmente anticuado.
  Se reemplazó por una segunda propuesta guiada en tres pasos: entender,
  armar sobre el mapa y revisar el Circuito. Sigue sin aprobación.
- Ale corrigió el concepto central: el Circuito se dibuja marcando puntos
  directamente, sin elegir Camino ni alternar herramientas. Si dos puntos
  seguidos caen sobre un Camino, la línea sigue su forma; un punto fuera hace
  salir de él. Se reemplazó el segundo boceto por uno centrado en esa única
  acción y se separaron visualmente las notas para Ale de la pantalla propuesta.
- Ale revisó esa tercera versión y la aprobó: «ahora sí está correcto, bien
  simple. Confirmado».
- Ale confirmó que un Camino retirado sigue visible dentro del Circuito que
  lo utiliza, con un aviso antes de salir. Quedó en la decisión 045.
- Se implementó por separado la lógica de dibujo: toques libres o sobre un
  Camino, seguimiento de su forma entre dos toques consecutivos y salida hacia
  un punto libre. Seis pruebas automáticas pasan; tipos y lint no dan errores.
  Todavía no se conectó a ninguna pantalla ni se guardan Circuitos.
- Ale aclaró que las partes propias del Circuito son recorridos elegidos, no
  Caminos pendientes de evaluar. Se preparó en el mapa real su línea continua
  neutra y la conservación del color y las marcas al tomar partes de Caminos.
  También se preparó el filtro por actividades y el cartel al pasar el mouse.
  Once pruebas de Circuitos pasan; los tipos y el estilo no tienen errores.
  El editor y el guardado de Circuitos siguen pendientes.

### Decisiones tomadas

Ale confirmó las dos reglas anteriores. Las decisiones de selección, orden,
relación con Salidas y otras respuestas de uso siguen pendientes.
Después corrigió la terminología: la pantalla debe decir «Circuito» y «Partes
sin unir», sin introducir «plan» como nombre alternativo.
Confirmó el dibujo directo del Circuito descrito en la decisión 044.
Confirmó el boceto visual correspondiente antes de implementar la pantalla.
Confirmó la visibilidad y el aviso por un Camino retirado en la decisión 045.
Confirmó el aspecto y las actividades descritos en la decisión 046.
Claude alcanzó a terminar su informe técnico con la terminología anterior.
Codex revisó que fuera solo un informe, corrigió allí esas menciones y dejó
registrada la corrección editorial sin aprobar propuestas técnicas.

### Documentos actualizados

Decisiones 034, 042 y 043; plan de separación; encargo técnico e informe de
Claude, boceto del editor y sus notas, glosario, diseño exterior, decisiones 044,
045 y 046, arquitectura y este registro.

### Deuda o inconsistencias detectadas

La pantalla vieja Rutas y algunas descripciones históricas del plan todavía
reflejan el concepto anterior. No se renombrarán ni migrarán por inercia.

### Pendientes para la próxima

Resolver las decisiones de producto que faltan para guardar, actualizar y
navegar Circuitos. Conectar la lógica de dibujo a la pantalla aprobada cuando
su contrato de datos esté definido. Completar la prueba independiente de
Caminos.

## Sesión 2026-10-07 — Caminos integrados en Mapas

### Estado al inicio

La tabla de Caminos estaba aplicada y su lógica de guardado preparada. Faltaban
la pantalla de importación y edición, las capas del mapa, la lectura desde el
paquete del celular y la restricción efectiva de Anotaciones para Normal.

### Lo que se hizo

- Se integraron Caminos en Mapas y navegación libre, con clasificación por
  actividad, condición de paso y complejidad de cada parte. Todos permanecen
  visibles; la actividad principal se recuerda en el celular.
- Se incorporó la importación de KML, KMZ y GPX para decidir cada línea y punto,
  con vista previa en el mapa y sin conservar el archivo original.
- Se agregó el editor para clasificar, partir y corregir un Camino. La línea
  permite mover, agregar y quitar puntos sin cambiar las clasificaciones.
- Se incorporaron las líneas de Caminos al paquete del celular y se aplicaron
  las reglas de la base que limitan Anotaciones a Administrador y Premium.
- Pasaron tipos, lint y 739 pruebas automáticas. Una lectura aislada del KML de
  Ascochinga confirmó siete líneas y ningún punto; no creó contenido en la app.
- Se inspeccionaron las pantallas de Mapas y de importación en modo sol y noche.
  La herramienta de navegador impidió elegir el KML local en el formulario,
  por lo que no se probó el flujo completo de importación en pantalla.
- Ale probó el KML en la versión publicada: aparecen siete líneas y ningún
  punto. Su captura mostró un aviso falso de mapa vacío sobre una línea visible;
  se corrigió la condición del aviso y el texto de la vista previa.

### Decisiones tomadas

Ale confirmó que corregir una línea también debe permitir agregar y quitar
puntos, además de moverlos.

### Documentos actualizados

Reglas de agentes, glosario, usuarios, arquitectura, esquema, riesgos y plan.

### Deuda o inconsistencias detectadas

El riesgo R32 continúa abierto hasta probar los permisos con cuentas reales de
las tres categorías. Tampoco se completó aún la prueba real en modo avión.

### Pendientes para la próxima

Completar la prueba integral de importación y edición en pantalla, la prueba
con tres cuentas y la navegación libre en modo avión antes de considerarlo
apto para una salida al cerro. Circuitos se desarrolla en otra etapa.

## Sesión 2026-10-06 — Boceto de Caminos aprobado e integración iniciada

### Estado al inicio

Ale revisó el boceto interactivo de Mapas/Caminos y pidió la opinión de Codex
para seguir. La lógica y el guardado estaban preparados, pero sin tabla aplicada,
sin integración visual ni descarga para navegar.

### Lo que se hizo

- Ale aprobó el boceto y Codex confirmó que corresponde a las decisiones de
  producto. La revisión independiente de Codex fue estática; la herramienta de
  navegador no permitió abrir visualmente ese archivo local.
- Se reforzó la propuesta de seguridad de la tabla: ni siquiera el
  Administrador podrá editar o recuperar un Camino retirado. La propuesta aún
  no se aplicó a la base.
- Se empezó a incorporar Caminos al paquete del celular: sus datos livianos
  quedan en el paquete, y las líneas en un depósito grande con versiones para
  que una puesta al día cortada no invalide la línea anterior.
- Pasaron la revisión de tipos, lint y las 729 pruebas del proyecto, incluidas
  las 98 de lógica de Caminos y las del nuevo depósito. Falta verificar el flujo
completo porque la tabla aún no existe y las pantallas no están conectadas.

### Decisiones tomadas

El boceto visual de Mapas/Caminos quedó aprobado para implementarse. Circuitos
sigue como etapa posterior.

### Documentos actualizados

Notas del boceto, plan de Mapas/Caminos, arquitectura y este registro.

### Deuda o inconsistencias detectadas

La regla vieja del mapa general en `AGENTS.md` todavía describe solo zonas y
puntos. La decisión nueva de Ale incluye Caminos y trazos; se actualizará esa
regla junto con la implementación visible. No se presenta el código local como
una función terminada.

### Pendientes para la próxima

Conectar lista, importador, editor y capas de Caminos; corregir permisos de
Anotaciones; completar navegación libre sin señal; verificar la propuesta de
tabla en la base antes de aplicarla y hacer la prueba integral.

## Sesión 2026-10-06 — Revisión del guardado propuesto de Caminos

Claude preparó la segunda etapa de guardado y permisos. No ejecutó el SQL ni
modificó pantallas. Informó 727 pruebas aprobadas.

Alejandro confirmó que la fecha de comprobación nunca puede ser futura. Se
registró en la decisión 038 y en el plan. La revisión encontró que el SQL
aceptaba coordenadas imposibles o un largo declarado distinto al de la línea.
Se reforzó el SQL propuesto para validar coordenadas, medir la línea y rechazar
fechas futuras. **El SQL todavía no se ejecutó**: estas reglas y los permisos
requieren pruebas con la base antes de integrarse a la app.
Alejandro también confirmó los límites de 120 caracteres para el nombre, 2.000
para la descripción y 1.000 para la observación. Quedaron en la decisión 039.
La validación de la app se ajustó para contar caracteres Unicode igual que la
base, y se agregó una prueba de ese límite; no pudo ejecutarse en este entorno.
Alejandro decidió que la app no ofrecerá recuperar Caminos retirados, ni al
administrador. Se registró en la decisión 040.
También decidió que no se guarda el archivo KML original después de importar:
solo quedan los Caminos, puntos y trazos elegidos. Se registró en la decisión
041.
La revisión de solo lectura del catálogo de TrackApp confirmó los nombres de
actividades, categorías, columnas del perfil y la función de fecha que usa el
SQL propuesto. No se consultaron filas de usuarios ni se modificó la base.
Se comprobó que el proyecto no tiene una rama de base de datos para probar el
SQL por separado. El plan quedó actualizado con el orden de guardado, boceto
del editor, Mapas y preparación sin señal. La tabla todavía requiere revisión
final y aprobación antes de aplicarse a la base real.
Se preparó un encargo acotado para que Claude haga en paralelo un boceto
estático del editor de Caminos, sin modificar la app ni la base. Las reglas de
`AGENTS.md` exigen la aprobación de Ale antes de cambiar una pantalla.
Claude entregó ese boceto en dos archivos. La revisión del contenido detectó
que no completa una importación de solo puntos, oculta Anotaciones a Premium y
cuenta ciertos símbolos como dos caracteres. Se preparó un encargo de
corrección limitado a los dos archivos del boceto; todavía no se aprobó el
diseño. El navegador integrado bloqueó abrir el archivo local, por lo que
Codex no lo verificó visualmente ni afirmó haberlo visto funcionar.

Codex no pudo repetir las pruebas en este entorno: Node recibió un bloqueo de
lectura y la revisión automática para ejecutarlo sin esa restricción no pudo
completarse por falta de capacidad. No se hizo commit ni push.

---

## Sesión 2026-10-06 — La corrección del dibujo conserva las clasificaciones

### Estado al inicio
Claude entregó la primera etapa de `lib/caminos`: lector y lógica pura, con
42 pruebas. Su función de corregir la línea reiniciaba la parte modificada a
«por explorar» y exigía confirmarla.

### Decisión tomada
Alejandro aclaró que corregir una línea suele resultar de haberla relevado en
el terreno. La corrección conserva condición y complejidad de las partes que
siguen en la línea, incluida la redibujada. La persona puede cambiar esos
datos por separado si lo desea.
También decidió que la observación y la fecha de comprobación son únicas por
parte y se comparten entre las actividades de esa parte.
Confirmó que la fecha de comprobación nunca puede ser futura.

### Lo que se hizo
Se revisó la entrega y se verificaron sus 42 pruebas iniciales, tipos y lint. Se corrigió
la lógica local para conservar las clasificaciones al adaptar los límites de
las partes al nuevo dibujo, sin marca de revisión. Se actualizaron las pruebas
de esa regla. Se agregó a cada parte una observación y fecha compartidas, con
edición independiente de la línea y la clasificación. La base, las pantallas
y la navegación no se tocaron. Al cerrar, pasaron las **673 pruebas de la app**,
tipos sin errores y lint sin errores (34 avisos previos).

### Documentos actualizados
Decisiones 037 y 038, plan de Mapas/Caminos/Circuitos, encargo histórico de la primera
etapa, reglas para agentes y este registro.
Quedó preparado el encargo detallado de la segunda etapa para Claude:
guardado y permisos de Caminos, con SQL solo para revisión y sin cambios en
la base real ni en las pantallas.

### Pendientes
Integrar el módulo de Caminos con guardado, editor, mapa y uso sin señal.

---

## Sesión 2026-10-05 — Separar caminos del mapa y circuitos planificados

### Estado al inicio
El prototipo local guardaba las condiciones de paso en partes de una «Ruta».
Ale aclaró que esas alternativas pertenecen al mapa y que «Circuitos» debe ser
una planificación separada. Circuitos todavía no existe.

### Lo que se hizo
- Se documentó la estructura actual y la separación propuesta entre Mapas,
  Circuitos y Salidas, sin modificar código ni base de datos.
- Se dejó un encargo detallado para que Claude audite la futura capa de caminos
  antes de implementarla, con límites precisos para no pisar los cambios locales.
- Codex auditó la otra mitad: qué funciones actuales de Rutas corresponderían
  a Circuitos y qué dependencias hay con navegación, offline y Salidas. Dejó
  preguntas de producto explícitas en lugar de convertirlas en código.
- Se señaló que la decisión 033 y el glosario describen el prototipo actual, no
  el destino final de esta reorganización.

### Decisiones tomadas
Los caminos explorables forman parte de Mapas; los circuitos planifican una
salida sin agregar caminos. Salidas sigue siendo lo efectivamente realizado.
La estructura de datos todavía requiere definición.

Después de la auditoría de Claude, Ale confirmó que al importar Google Earth
se elige **para cada línea** si se guarda como camino explorable o como trazo
de referencia; la app no lo infiere del color.
También confirmó **Caminos** como nombre definitivo de la capa de Mapas,
incluidos los pasos de kayak.
Si el archivo de Earth trae puntos, la misma importación los ofrecerá como
puntos del mapa, con vista previa y sin exigir un sector.
Administrador y Premium podrán cargar Caminos y puntos, cada uno editará los
propios y el Administrador podrá editar todos. Ale aclaró después que la misma
regla incluye trazos y anotaciones: Normal solo consulta el contenido del mapa,
también durante la navegación. Puede cargar fotos en su propia Salida y
registrar una Salida para subirla cuando vuelva la señal. El permiso actual de
anotar para Normal contradice esta decisión y debe corregirse en interfaz,
servidor y base antes de dar la función por lista.
Ale confirmó la misma separación para Circuitos: Administrador y Premium los
crean y editan, con edición de los propios y control total del Administrador;
Normal solo los consulta.
Ale precisó después que un Circuito puede incorporar partes de Caminos sin
redibujarlas y agregar partes dibujadas solo para ese Circuito. También puede
dibujarse sin usar Caminos, por ejemplo sobre una vía evidente del mapa. Esto
corrige la interpretación anterior de una línea siempre independiente. Su
desarrollo puede esperar mientras se construye y prueba Mapas/Caminos. También
quedó decidido que el mapa general de Mapas y la navegación libre mostrarán
todos los Caminos, puntos y trazos.
Ale definió además que Zonas y Sectores tienen un único propósito: organizar
la cobertura y descarga de mapas. No asignan, delimitan ni parten Caminos,
Circuitos o anotaciones. Para preparar una salida se determina qué mapas bajar
según el Circuito planificado o el área que se quiere explorar sin plan previo.
Cada Camino tendrá al menos una actividad obligatoria y podrá tener varias.
La condición de paso y complejidad de cada parte se clasificarán por actividad:
podrán ser diferentes para Mountain bike, Trekking o Kayak. Ale confirmó luego
que se elige una
actividad principal: sus Caminos muestran la clasificación correspondiente;
los de otras actividades permanecen visibles y consultables, pero con menos
protagonismo. Un Camino de varias actividades muestra la clasificación de la
elegida y deja consultar las demás al tocarlo.
Ale confirmó que un Camino mal dibujado se puede corregir en la app sin crear
otro Camino. Las partes intactas conservan sus clasificaciones; solo la parte
modificada pide revisión. Aclaró que la condición y complejidad pueden cambiar
sin cambiar la línea. Las actividades de Caminos serán las cinco que la app ya
usa: Trekking, Correr, Mountain bike, Kayak y Canyoning.
Ale confirmó que cada persona elige la actividad principal desde el mapa y
que la app recuerda la última elección.
Se dejó preparado un encargo de implementación aislado para Claude: lector de
archivos y lógica pura de Caminos, sin tocar base, pantallas, navegación ni el
prototipo local. Codex integrará la pieza después de revisar su entrega.

### Documentos actualizados
Plan de separación, encargos de diagnóstico e implementación inicial para
Claude, auditoría de Circuitos,
glosario, decisiones 033, 034, 035, 036 y 037, arquitectura, reglas para agentes y este
registro.

### Deuda o inconsistencias detectadas
La regla actual de «Ruta» como palabra definitiva y varias descripciones de
Rutas en la documentación deberán revisarse cuando Ale apruebe el vocabulario
y el modelo nuevos. La implementación local anterior sigue sin publicar.

### Pendientes para la próxima
Revisar el plan con Ale, hacer la auditoría de Claude, responder las decisiones
que bloquean el modelo y recién entonces repartir implementación en copias
aisladas. Sigue pendiente la prueba real de navegación en modo avión.

---

## Sesión 2026-10-05 — Partes de ruta para explorar y comprobar

### Estado al inicio
Una ruta importada se dibujaba con un único color. Un KML con varias líneas se
podía guardar como una sola ruta, sumando alternativas desconectadas. La app no
distinguía posibilidades de pasos comprobados o cerrados.

### Lo que se hizo
- Se agregó el editor de computadora para marcar el inicio y el final de una
  parte, su condición, complejidad, observación y fecha de comprobación.
- El mapa dibuja cuatro formas de línea y los tres colores de complejidad; lo
  no clasificado queda gris. Las partes sin paso siguen visibles con X.
- Al tocar una parte durante la navegación se abre su detalle. Los datos viajan
  en la geometría de la ruta que se guarda en el celular.
- Al traer un proyecto KML con varias líneas, se elige una por nombre y se
  genera un archivo de respaldo individual.
- Se verificó el editor con una ruta ficticia en el navegador, en modo sol y
  noche. La vista temporal se retiró. Pasaron tipos, lint y 630 pruebas.

### Decisiones tomadas
Condición y complejidad pertenecen a cada parte. El esfuerzo y la dificultad
técnica de la ficha global no controlan el dibujo de la línea. Ver decisión 033.

### Documentos actualizados
`SCHEMA.md`, `ARQUITECTURA.md`, `GLOSARIO.md`, `DISENO_EXTERIOR.md`,
`decisiones/033-partes-de-una-ruta.md` y este registro.

### Deuda o inconsistencias detectadas
La columna anterior de color de ruta sigue en la base para compatibilidad, pero
ya no controla la línea ni se elige en el formulario.

### Pendientes para la próxima
Comprobar la navegación con una sesión real y el teléfono en modo avión. La
vista de prueba local permitió revisar el dibujo pero no una sesión de salida.

---

## Sesión 2026-10-02 — Salidas rehecha desde cero

### Estado al inicio
El módulo de salidas, hecho con otro agente, rompía la publicación en Vercel.
Además las fotos nunca se guardaban (iban a un depósito donde no tenían permiso),
el archivo GPS fallaba en silencio, un error al traer la lista se mostraba como
«no hay salidas», la base no tenía borrado lógico ni `actualizado_en`, usaba la
palabra «track» y una escala de dificultad propia, y la pantalla podía quedar
guardada en el celular. También rompió la tilde de «Navegación libre» en el menú.

### Lo que se hizo
- Se arregló la compilación que frenaba Vercel.
- Base: las tres tablas se rehicieron desde cero con las convenciones (ver
  `SCHEMA.md`), depósito propio `fotos-salidas` y permisos solo para el usuario
  logueado. Compañeros reemplaza a «etiquetas».
- Lógica separada de la pantalla: reglas, lectura y guardado en `lib/salidas/`,
  con pruebas de las reglas y de la lectura.
- Lista con página propia, carteles para cargando, vacío y error (con el motivo
  y «Volver a intentar»), y páginas de a 20.
- Cargar una salida es una pantalla propia con botón de volver. El archivo GPS
  completa solo el largo y los desniveles; las fotos suben del celular directo a
  su depósito. Si una foto falla, la salida queda y se dice cuál y por qué.
- Quien la cargó la puede borrar, con confirmación (borrado lógico).
- Salidas no se guarda en el celular: el motor offline la pide siempre a
  internet. Sin señal desaparecen las acciones, no lo que ya se ve.

### Decisiones tomadas
Ale pidió rehacer el módulo sin tomar lo anterior como referencia y sin pedir
confirmación de cada paso. Salidas es 100 % con internet.

### Documentos actualizados
`SCHEMA.md`, `GLOSARIO.md`, `AGENTS.md` y este registro.

### Segunda vuelta, pedidos de Ale
- La tarjeta de la lista lleva el título y el día sobre la portada (como los
  sectores de Vías de Escalada), las personas en dos filas (quién la cargó y,
  abajo, con quién fue), las actividades y los números. Sin descripción ni más
  fotos: eso está en la **ficha de la salida**, que se abre tocándola.
- Borrar salió de la lista. Los **tres puntitos** llevan a editar la salida, y
  borrar está adentro de la edición, con confirmación.
- Cargar una salida es un botón «+» flotante. Se armó como pieza compartida y
  rutas usa la misma.
- Editar una salida: datos, archivo GPS, fotos (se mantienen, cambian o quitan)
  y compañeros. Nada se borra de verdad.
- Colores nuevos de «texto sobre foto», fijos en los dos modos.
- Descargas (ahora pestaña de Mapas): revisada, funciona igual que antes. Se
  pasó el botón de sacar al tamaño normal de la app y el cartel de confirmar
  ahora dice «simple» o «satelital» como lo ve el usuario.

### Tercera vuelta: portada a la manera de Strava
Mockup aprobado por Ale. Portada cuadrada con el título y el día arriba, los
números apilados a la izquierda y la línea de la salida en el medio, en el
celeste del recuadro del sector (`--sobre-foto-linea`). Abajo, las caras de
quienes fueron y las actividades. Se agregó `linea_simplificada` a `salidas`
(migración `salidas_linea_simplificada`): ~150 puntos sacados del archivo GPS
al cargarlo. Las salidas cargadas antes no tienen línea hasta que se les vuelva
a subir el archivo desde la edición.

### Cuarta vuelta
- Ficha: la portada va limpia; los números van afuera, al lado de una
  miniatura de la línea que abre el mapa a pantalla completa con el archivo
  GPS completo (con la línea liviana mientras llega o si falla).
- Portada apaisada 4:3 y recorte fijo a esa forma al elegirla (destino de foto
  nuevo `portadaDeSalida`). Las demás fotos siguen con forma libre.
- Filtro de salidas por título, qué hicieron, esfuerzo, quién fue y fechas,
  resuelto en la base y guardado en la dirección.

### Quinta vuelta: anotaciones unificadas y el archivo GPS de salidas
- Puntos (Mapas) y Anotaciones (sector) pasan a ser una sola pantalla
  (decisión 031). Traer de Google Earth y OpenStreetMap queda solo en el sector.
- Arreglo: el archivo GPS de una salida se rechazaba («mime type
  application/octet-stream is not supported»). Se mandaba el archivo tal cual y
  la base leía la clase vacía que le pone Windows al .gpx. Ahora se manda el
  contenido con la clase correcta, como en rutas. Lleva prueba automática.

### Sexta vuelta: portada más sutil
Mockup aprobado por Ale (variante A, celeste suave). La línea grande, gruesa y
con borde negro tapaba la foto. Ahora: números en fila al centro, una firma
chica y fina de la línea debajo (2 px, sin puntas, `--sobre-foto-linea`
#a5f3fc), título más chico y la foto casi sin oscurecer.

### Séptima vuelta: portada de salidas más oscura y perfiles
- La portada de la tarjeta de salidas se oscurece pareja (~35 %): con cielo
  blanco el texto y la línea se perdían.
- Perfiles (mockup aprobado, opción A): la portada se ve entera, con la misma
  forma con que se recorta (2:1, antes se recortaba a 2,8 y se mostraba más
  baja, cortándose dos veces); el avatar va adentro de la portada, sin aro.
  El aro venía de un borde doble alrededor de un recuadro que no era cuadrado.
  Pieza compartida `PortadaDePerfil` para tu perfil y el de los demás. Las
  portadas viejas hay que volver a subirlas.
- Corrección de Ale: la opción correcta era la B. El avatar va mitad afuera,
  con el nombre a su derecha; sin email. Cada usuario elige lo que practica
  (ninguna, una o varias) y se muestra debajo. Se sumó «correr» como actividad
  en toda la app, y el ícono de canyoning pasó a ser alguien en rapel.

### Octava vuelta: arreglos chicos y registrar salidas navegando
- Avatar con aro fino del color de la tarjeta. Desplazamiento trabado al tocar
  un dibujo (la línea, un ícono): la traba de «tirar para recargar» no
  encontraba la lista desde un dibujo; arreglado con prueba. Ícono de descarga
  del GPS con confirmación, que baja de verdad. Hasta 30 fotos por salida (las
  demás se eligen de a varias). Fecha abajo y línea un poco más grande en la
  tarjeta. Calendario de días con salidas.
- Decisión 032: botón flotante de navegar en el celular, registro de la salida
  mientras se navega (puntos automáticos y «Marcar acá», guardados en el
  celular), y borrador que sube solo y se publica. Migraciones
  `salidas_hasta_30_fotos` y `salidas_borrador_y_registro`; depósito del
  celular en versión 5 (estante `registros-de-salida`).

### Deuda o inconsistencias detectadas
Las pantallas de salidas no se pudieron mirar con sesión iniciada desde el
navegador del agente: la verificación visual la hace Ale. Etapas 3 y 4 de la
decisión 032 pendientes (fotos con lugar y fotos sobre el mapa). Los trazos todavía
no se pueden tocar en el mapa para abrirlos (el mapa solo detecta puntos): se
abren desde la lista.

---

## Sesión 2026-10-01 — Pestaña Puntos y mapa más alto

### Estado al inicio
En Mapas había una lista de zonas y una vista general. La gestión de puntos
estaba en otra pantalla, separada del mapa y de su listado.

### Lo que se hizo
- Se agregó la pestaña Puntos para administrar los puntos junto al mapa general.
- Se incorporaron filtros por zona o sector y por tipo de ícono, más una lista
  con la información de cada punto.
- El botón para agregar abre el formulario existente; elegir un punto del mapa
  o de la lista permite editarlo.
- Se duplicó la altura habitual inicial del mapa en las pestañas Mapa y Puntos.
- El acceso anterior a la pantalla de puntos ahora lleva a la nueva pestaña.
- Se actualizaron las pruebas y las decisiones de diseño 027, 029 y 030.

### Decisiones tomadas
Mockup aprobado por Ale. Puntos conserva el acceso exclusivo del administrador;
el botón de agregar aparece con señal.

### Documentos actualizados
Glosario, diseño exterior, decisiones 027, 029 y 030, y este registro.

### Deuda o inconsistencias detectadas
La verificación de la experiencia en distintos tamaños de celular se completará
después de publicar.

---

## Sesión 2026-10-01 — Puntos visibles en todos los mapas

### Estado al inicio
En los mapas de zona, sector y navegación por ruta, las anotaciones se filtraban
por el territorio actual. Eso ocultaba puntos que estaban marcados en otras
partes.

### Lo que se hizo
- Todos los puntos marcados que están guardados ahora se dibujan también en los
  mapas de zona, sector y navegación por ruta.
- Los trazos siguen limitados al lugar que corresponde, y las rutas visibles no
  cambiaron.
- Se agregó una prueba para comprobar ambos comportamientos.

### Documentos actualizados
Este registro.

### Deuda o inconsistencias detectadas
La vista encuadra el lugar actual; un punto que queda fuera de lo que alcanza a
mostrar el encuadre no se verá hasta mover o alejar el mapa.

---

## Sesión 2026-10-01 — Vista general de Córdoba en Mapas

### Estado al inicio
El módulo Zonas solo mostraba una lista y el detalle de una zona dibujaba todos
sus sectores. Ale aprobó el primer mockup del mapa general y precisó que esa
vista debía mostrar solamente el perímetro y el nombre de cada zona.

### Lo que se hizo
- Se renombró el módulo a Mapas y se dividió en las pestañas Zonas y Mapa.
- Se agregó una vista de Córdoba con los perímetros de las zonas y todas las
  anotaciones puntuales, sin límites ni nombres de sectores.
- El cursor o el primer toque sobre una zona muestra una ficha breve con sus
  datos y el acceso Ver zona. El detalle existente conserva sus sectores.
- Se distinguieron los íconos de Mapas y Descargas.
- Se agregaron pruebas para el contenido del mapa, la selección de zonas y la
  ficha de acceso.

### Decisiones tomadas
La vista general es territorial y despejada; la información sectorial se lee
al entrar en una zona. Decisión 029.

### Documentos actualizados
Glosario, diseño exterior, decisiones 028 y 029, reglas para agentes y este
registro.

### Deuda o inconsistencias detectadas
Pendiente de revisión visual con sesión iniciada en la aplicación local.

### Pendientes para la próxima
Cerrar la revisión visual de los dos modos de color y en celular antes de dar
por finalizada la implementación.

---

## Sesión 2026-10-01 — Nombres de navegación y descargas

### Estado al inicio
La navegación sin ruta aparecía como «Mapa libre» y la pantalla de mapas
guardados como «Mapas». Ale planteó una futura vista general de Córdoba con
zonas y anotaciones.

### Lo que se hizo
- Se cambió el nombre visible de la navegación a «Navegación libre» en los dos
  menús, el título de la página y la confirmación para salir.
- Por elección de Ale, la pantalla de mapas guardados pasó a llamarse «Descargas»
  en los menús y el encabezado.

### Decisiones tomadas
Se reservará «Mapas» para la vista general del territorio. Su diseño todavía
no está aprobado ni implementado.

### Documentos actualizados
Glosario, diseño exterior, decisión 028, reglas para agentes y este registro.

### Deuda o inconsistencias detectadas
La navegación libre no tiene encabezado visible porque el mapa ocupa la pantalla
completa. El título de la página sí cambió.

### Pendientes para la próxima
Definir y aprobar la presentación de las pestañas Zonas y Mapa, incluida la
información que muestra cada zona y las anotaciones sobre el mapa general.

---

## Sesión 2026-10-01 — Decisión 027 cerrada con prueba real

### Estado al inicio
La pantalla y el acceso estaban implementados y subidos. Ale autorizó
expresamente guardar, editar y borrar el punto temporal para verificar el cierre.

### Lo que se hizo
- Guardado real de un punto sin sector en la coordenada de la decisión 027.
- Reapertura desde el mapa en una nueva sesión: el punto siguió guardado.
- Cambio de texto e ícono, guardado y reapertura que confirmó la edición.
- Borrado con confirmación: la app mostró «Punto borrado».
- Corrección del foco tras guardar: espera a que se habilite el formulario y
  vuelve a la coordenada. Comprobado en el navegador.
- Tipos y lint de la pantalla sin errores; 15 pruebas de puntos y permisos
  pasaron nuevamente. Se conserva la verificación anterior de 538 pruebas.

### Decisiones tomadas
Sin nuevas decisiones de producto. Se completó el alcance aprobado de la 027.

### Documentos actualizados
Decisión 027: pasos completos y estado vigente. Este registro.

### Deuda o inconsistencias detectadas
La prueba de adjuntar una imagen sintética no pudo realizarse: Chrome rechazó
la herramienta de carga con «Not allowed». No es evidencia de una falla de la
app. No se cambió ningún permiso del navegador ni se subió una foto. Las fotos
usan el módulo compartido; sus reintentos están cubiertos automáticamente.

### Pendientes para la próxima
No quedan cambios de implementación de la decisión 027. Como comprobación
manual adicional, el usuario puede guardar un punto con foto desde su navegador.
El punto temporal usado por el agente quedó borrado.

---
## Sesión 2026-09-30 — Puntos sin sector: pantalla y acceso desde Zonas

### Estado al inicio
La decisión 027 tenía los pasos 1 a 3 tildados. Faltaban la pantalla, el acceso
administrativo y el cierre de documentación. El guardado real del paso 3 seguía
pendiente de confirmación.

### Lo que se hizo
- Pantalla `/zonas/puntos`, con mapa general, coordenada pegada, ícono,
  comentario y foto usando las piezas existentes.
- Al guardar, se vacía el formulario y vuelve el foco a la coordenada.
- Editar tocando el mapa, cambiar la coordenada y borrar con confirmación.
- Guardado de punto antes de subir la foto: si falla la foto, se conserva el
  número creado para reintentar sin duplicar. Los errores mantienen lo escrito.
- Acceso solo administrador; botón en Zonas solo con señal, con el estilo
  compartido de botones. Una dirección escrita a mano no saltea el permiso.
- El cartel de mapa vacío ahora también tiene en cuenta los puntos.
- 532 pruebas generales pasaron; las 6 nuevas de acceso también pasaron.
  Tipos sin errores; lint sin errores, con 44 avisos previos en otros módulos.
- Revisión en Chrome con la sesión de administrador: mapa, coordenada, modo
  sol/noche, mapa grande y cierre con Atrás. Acceso visible desde Zonas.

### Decisiones tomadas
Se siguió el borrador aprobado de la decisión 027. Sin nuevas decisiones de
producto ni cambios en la base o en la navegación offline.

### Documentos actualizados
Decisión 027, glosario, usuarios y este registro.

### Deuda o inconsistencias detectadas
La revisión automática bloqueó el clic de guardar el punto temporal porque
transmite una ubicación precisa. Se pidió autorización explícita a Ale; no se
escribió ese punto. No dar por verificados los permisos reales de guardado.

### Pendientes para la próxima
Con la autorización de Ale, guardar el punto temporal en la coordenada de la
027, editarlo y borrarlo. Comprobar también foto real y formulario vacío tras
guardar. Luego tildar los pasos 4 y 6 y pasar la decisión a vigente.

---
## Sesión 2026-09-27 — Señal que sirve, no red enganchada

### Estado al inicio

La app decidía si había señal con lo que decía el teléfono. Con una rayita de
cobertura el teléfono dice que hay red aunque no pase nada: aparecían botones
que al tocarlos fallaban y la puesta al día quedaba esperando minutos.

### Lo que se hizo

- **Detector de señal** (decisión 026), traído de Vías de Escalada: le pregunta
  al servidor si responde a tiempo; dos fallas seguidas = señal débil = sin
  señal. Vuelve solo con una respuesta a tiempo.
- La pieza de señal de las pantallas, la puesta al día y los nombres de quién
  subió cada cosa usan el detector.
- Si la señal vuelve con una pantalla abierta, la puesta al día corre ahí mismo.
- Tope de 15 s a los pedidos a la base, salvo fotos.
- Regla propia de la prueba en el motor offline y fuera del control de sesión.
- El cartel de la falla dice si la señal sirve.

### Decisiones tomadas

- Mientras no se sabe si la señal sirve, no hay (regla de siempre de la app).
- El detector no prueba nunca con la navegación abierta.

### Pruebas nuevas

El detector: sin probar da «no», dos fallas = débil, una falla no alcanza, una
respuesta alcanza para volver, sin red no pregunta, navegando no pregunta.

### Documentos actualizados

`AGENTS.md`, `ARQUITECTURA.md`, `GLOSARIO.md`, decisión 026.

### Pendientes para la próxima

Probarlo en el celular con señal floja de verdad (o con el navegador limitando
la red) antes de publicar.

---

## Sesión 2026-09-25 — Botones normales y mapas del cerro despejados

### Estado al inicio

Los mapas del cerro tenían botones grandes que tapaban el mapa: «Prender el
GPS», «Anotar», «Anotaciones» y la X arriba. La regla de guantes se había
sacado, pero el tamaño mínimo de 56 y 64 seguía vivo y los agentes lo volvían
a aplicar.

### Lo que se hizo

- **Botones de tamaño normal en toda la app** (decisión 024). Se borró el
  mínimo de las reglas, la guía de diseño, el glosario y el botón único, y
  quedó escrita la regla al revés. Todos los botones redondos miden 40.
- **Mapas del cerro** (decisión 025): el GPS se prende solo al entrar y se
  apaga al salir; abajo a la izquierda, salir, anotaciones y rutas; a la
  derecha, centrar. Sin carteles de desvío: se sacaron junto con sus cuentas.
- **Anotaciones en un círculo**: agregar y elegir cuáles se ven, juntos.
- **Rutas por sector**, con el mapa de la zona para cambiar de sector. En la
  navegación abre en el sector de la ruta; en el mapa libre, en el tuyo.
- **Mapa libre sin GPS**: todas las zonas desde arriba; cuando el GPS
  responde, va a donde estás. Se arregló que el centrado se perdía si el GPS
  respondía antes de que el mapa se armara.
- **Mapa sin bajar**: un cartel chico «Sin mapa descargado» arriba a la
  izquierda, en lugar de los carteles grandes de abajo. En la navegación se
  calculaba y no se veía. Simple/Satelital, chato, con un círculo al lado
  para prender y apagar las curvas de nivel.
- **Tarjeta de ruta**: quién la subió va abajo de la fecha, y el porcentaje
  dice «Mapas descargados».
- **Mapa de la zona** sin botones propios y con el nombre del sector en la
  esquina, para que no tape el punto azul.
- Pieza nueva compartida: el botón redondo con ícono.

### Pruebas nuevas

Qué sector queda elegido (por GPS, por la ruta, por el toque en el mapa de la
zona) y qué rutas son de cada sector. Los mensajes del GPS pasaron a su propio
archivo con sus pruebas; las del desvío se fueron con el desvío.

### Lo que se miró en el navegador

Con una sesión y datos de mentira, celular emulado y GPS simulado: el mapa
libre sin permiso de GPS (todas las zonas y el cartel con el motivo) y con GPS
(va a tu posición), el panel de rutas, el mapa de la zona, el cambio de
sector, el círculo de anotaciones con «Agregar», la navegación con su sector y
la ruta fija, la salida con confirmación, y los modos sol y noche.

---

## Sesión 2026-09-24 (noche) — Anotar desde la navegación, sin señal

### Estado al inicio

Las anotaciones las creaba solo el administrador, con señal, desde la
computadora, y cada una tenía que estar en un sector. Su foto bajaba con el
mapa del sector. No había forma de marcar nada desde el cerro.

### Lo que se hizo

Definido con Ale, paso a paso (decisión 023):

- **Botón «Anotar» en los dos mapas del cerro** —navegar una ruta y el mapa
  libre—: un punto o un trazo, con ícono o color, comentario y foto de la
  galería. Misma pieza de campos que la pantalla del sector.
- **Manda el punto del GPS.** El panel abre centrado en tu posición y dice cómo
  está el GPS; si no anda o no da novedades, se marca tocando el mapa.
- **Todo queda en el celular y sube solo**, con señal y la navegación cerrada.
  Primero los datos, después la foto; si la foto falla, se dice en la ficha y en
  el inicio, con el motivo. Un código del celular evita duplicados.
- **Cualquier usuario anota; nada es privado.** Cada uno cambia y borra lo suyo
  —también desde el cerro—; el administrador, todo.
- **Casillas** para ver las tuyas, las del administrador y las de otros.
- **Dos tamaños de foto.** La chica se arma en el celular y baja sola con cada
  puesta al día; es la única que se ve en el cerro. Las fotos ya no bajan con el
  mapa del sector.
- **La base:** sector opcional, foto chica, código del celular, fecha real de
  marcado y precisión del GPS; permisos para que cada usuario cree y cambie lo
  suyo. Tres scripts en `scripts/`, los tres corridos por Ale en el editor y
  verificados con la fila de control que devuelve cada uno.
- **Se quitó la regla de guantes** (pedido de Ale). Quedan el resto de las
  reglas de una sola mano y los tamaños mínimos.
- **Arreglos encontrados en el camino:** el perfil de un usuario nuevo no se
  creaba (una función vieja escribía en una tabla que ya no existe); un borrado
  no llegaba a los celulares de los demás (R29); cerrar una emergente con el
  botón de atrás en la navegación abría además el cartel de salir.

### Pruebas nuevas

Subida de lo pendiente (datos antes que foto, foto que falla, sin duplicados,
cambios y borrados), lo que se ve en pantalla con lo pendiente, las casillas,
dónde cae una anotación sin sector, la foto chica y el formato del paquete.

### Lo que se miró en el navegador

Sin acceso a la base de TrackApp, la app se levantó con una sesión y datos de
mentira, con el celular emulado y un GPS simulado, **en el mapa libre**: el
botón «Anotar», el panel con el estado del GPS, un punto guardado con la
posición y la precisión del GPS, un trazo dibujado tocando el mapa, la
confirmación al cancelar, las casillas, la ficha con «Todavía no se subió», el
atrás que cierra la ficha sin abrir el cartel de salir, el modo sol y el aviso
del inicio con el motivo del fallo. Mirando así aparecieron dos cosas que se
arreglaron en el momento: el texto cortado del botón de las casillas y un fallo
de subida que no quedaba anotado (ahora tiene su prueba).

### Lo que no se pudo verificar

- **La subida de verdad a la base**, porque esta sesión no llega a la base de
  TrackApp. Las pruebas automáticas la cubren con una base de mentira.
- **Elegir una foto de la galería** en el celular.
- **La pantalla de navegar una ruta**: usa la misma pieza que el mapa libre,
  pero no se miró.
- **Con el modo avión** de un celular real.

Queda para que Ale lo pruebe en la versión de prueba del borrador.

### Después, probando Ale

Al abrir la versión de prueba justo mientras se publicaba otra, el mapa libre
quedó en «Esta pantalla se rompió» y recargar no lo arreglaba (R31). Se confirmó
con una prueba de Ale (pasar por el inicio lo destrababa) y se arregló de raíz:
la red de rescate le pregunta a internet por la pieza que faltó y, solo si hay
señal y la pieza no existe, tira las pantallas guardadas y recarga. A pedido de
Ale, el cartel ahora muestra todos los datos de la falla y un botón para
copiarlos. Se miró en el navegador forzando la falla.

### Antes de publicar

Ale probó en el celular y encontró que el mapa se volvía solo a su posición
cada vez que el GPS daba una novedad, aunque él lo hubiera movido para mirar
otra zona. El centrado escuchaba cada posición nueva: ahora se centra solo al
tocar el botón del GPS (y una vez al abrir el mapa libre). De paso, el cartel
de «el GPS no da posición» ya no queda puesto cuando el GPS vuelve a andar.
Mirado en el navegador moviendo el GPS simulado. A pedido de Ale, se publica.

### Pendiente

- R30: la navegación de una ruta no muestra el aviso de «sin mapa».
- Revisar si rutas, zonas y sectores tienen el mismo problema de R29.

---

## Sesión 2026-09-24 — El filtro de rutas, rehecho, y la foto de fondo con sol

### Estado al inicio

Otro agente había agregado un filtro a la lista de rutas que no filtraba:
ofrecía actividades que la carga no tiene (bici, moto, 4x4, caballo), comparaba
el esfuerzo como número contra una palabra, tenía dificultad del 1 al 4 contra
una carga del 1 al 10, contaba las rutas sin largo como de 0 km y no cambiaba
el contador de arriba. Además, con sol la foto de fondo se veía lavada arriba.

### Lo que se hizo

Con mockup aprobado por Ale:

- **Filtro nuevo.** Zona en un desplegable; para qué sirve con las mismas
  insignias de la tarjeta; largo en km escrito a mano, desde y hasta; dificultad
  con los cinco circulitos de la tarjeta (cada uno vale 2 y marca el tope);
  esfuerzo con el velocímetro y su color; y si el mapa está en el celular. El
  botón dice cuántas rutas van a quedar antes de aplicar. Los filtros puestos
  quedan arriba de la lista como pastillas, y el botón Filtrar dice cuántos hay.
- **Las cuentas del filtro viven en la capa de lógica**, con su prueba.
- **Colores de la técnica y del esfuerzo** pasaron a variables, uno por modo.
  Antes estaban escritos a mano en la tarjeta.
- **Foto de fondo**: pieza compartida para rutas y mapas. Con sol va casi entera
  y encuadrada en el cerro, con un degradé detrás de las tarjetas; de noche
  queda como estaba.
- Piezas compartidas nuevas: el desplegable y la foto de fondo. La insignia de
  actividad ahora se puede usar suelta y apagada.
- **Los filtros se recuerdan** en el celular (pedido de Ale): al ir a una ruta
  y volver, o al abrir la app otro día, la lista sigue filtrada. Siempre se ven
  como pastillas arriba. Lo guardado se revisa al leerlo, y una zona que ya no
  existe se ignora.

**Navegar ya no sale a internet ni al reabrir la app.** Revisando a pedido de
Ale se encontró que, si la app se reabría parada en la navegación, se ponía al
día con la base desde ahí: la navegación usaba una pieza que dispara la puesta
al día. Ahora lee solo lo guardado, y la puesta al día se niega a correr con la
navegación abierta; la hace la primera pantalla que se abra después. Con su
prueba automática, que falla sin el arreglo.

**Las letras, los íconos y el motor del mapa no salen a internet.** Se creyó
que se pedían a internet al abrir un mapa, porque en las reglas del motor
offline caen en la de «primero la red». Mirando el motor offline que de verdad
se publica se vio que no: todos los archivos de `public/` quedan guardados al
instalar la app (la lista de precarga), y esa lista contesta antes que
cualquier regla. Se renuevan solo con una versión nueva de la app. Lección:
para saber qué hace el motor offline se mira el que se publica, no solo las
reglas de `next.config.ts`.

**Mapa libre** (pedido de Ale, sin mockup por decisión suya): pantalla completa
desde la barra de abajo con todos los mapas bajados, todas las anotaciones y
las rutas elegidas (todas, ninguna o algunas, con las de tu zona primero). Usa
el mismo GPS que la navegación, ahora en una pieza compartida, y las mismas
barreras: no se pone al día, no se recarga y queda guardada al abrir la app.
Arreglado de paso: al cambiar de modo sol a noche el mapa pisaba el color
propio de cada ruta.

### Documentos actualizados

`GLOSARIO.md` (mapa libre, desplegable, foto de fondo, filtro de rutas, circulitos de
técnica, velocímetro de esfuerzo).

### Deuda o inconsistencias detectadas

- La tarjeta de la ruta todavía escribe a mano el celeste del largo
  (`text-cyan-300`) y usa `text-verde`, que no existe en los colores de la app,
  para el «MAPA OFFLINE 100%».

---

## Sesión 2026-09-23 — El satelital baja al celular, y la app deja de consultar en cada pantalla

### Estado al inicio

El mapa simple se bajaba y andaba. El satelital existía solo en vivo, al marcar
rectángulos, y un comentario del código decía que su licencia no dejaba
guardarlo. Ale notó que pasar de pantalla en pantalla era lento aunque los
datos ya estuvieran en el celular.

### Lo que se hizo

**Satelital, la parte que no se ve.** Se verificó la licencia: Sentinel-2 sin
nubes de EOX es Creative Commons no comercial, y su servicio es libre para usos
no comerciales citando la fuente. Se puede guardar. El comentario estaba mal.
Se midió la foto sobre el Champaquí: 11 a 22 KB por pedazo, disponible hasta el
acercamiento 17. Se armó:

- el puente `api/satelital`, igual a los del mapa y el relieve;
- la foto en el mismo depósito, con su propio nombre (`satelital/z/x/y`);
- un sector satelital = el dibujo + el relieve + la foto;
- el candado `foto-guardada://`, que lee la foto del celular y nunca sale a
  internet;
- pasar de satelital a simple libera la foto, sin tocar la de un sector vecino;
- el peso aproximado ya cuenta la foto.

**Lentitud.** Se encontró la causa en el código: cada pantalla, al abrirse,
consultaba la base, repasaba todas las pantallas guardadas y los mapas bajados.
Ahora se hace una vez por apertura y después de guardar algo → `decisiones/022`.

### Documentos actualizados

`ARQUITECTURA.md`, `GLOSARIO.md` (foto satelital, puesta al día), decisiones
`013`, `017` y la nueva `022`.

### Deuda o inconsistencias detectadas

- **Borrar una ruta desde su tarjeta, o renombrar un sector, no se veía hasta
  cambiar de pantalla**: refrescaban la pantalla sin volver a traer los datos.
  Quedó cubierto con la puesta al día después de guardar.
- **El glosario llama «mapa básico» a la ruta sobre fondo vacío**, pero el
  botón del mapa en vivo dice «Básico» para el mapa simple. Dos cosas con la
  misma palabra.
- La prueba de los archivos del motor offline solo pasa después de compilar,
  porque revisa archivos que genera la compilación.

### Segunda parte (2026-09-24), por pedido de Ale, sin mockup

- «Básico» retirado: el botón dice **Simple** y **Satelital**.
- **Un sector puede tener los dos mapas** (decisión 012 cambiada). Se baja cada
  uno por separado desde el sector, desde la ruta y desde el inicio; se saca
  cada uno desde «Mapas descargados».
- Navegando, el botón Simple/Satelital muestra solo lo que está bajado en los
  sectores de la ruta; sin nada, no aparece. La foto se lee del celular.
- Las pantallas de entrada ya no esperan al servidor: todas abren desde lo
  guardado (decisión 022).

### Tercera parte (2026-09-24)

- Ale aplicó el script de la base: un sector guarda una fila por tipo de mapa.
- Botón «Curvas: sí / no» sobre la foto satelital; sin curvas, sin velo.
- Crear una ruta trae solo los sectores que toca, por tandas, y avisa si la
  lista vino cortada (antes, sin tope y con el error tragado).
- Botón de sincronizar a mano: **no, por ahora** (decidió Ale).

### Pendientes para la próxima

1. Probar en producción con modo avión: el satelital navegando y las pantallas
   de entrada sin señal (lo hace Ale).
2. Valores finos del velo sobre la foto, con la prueba al sol.

---

## Sesión 2026-09-21 — El mapa de montaña: lo que ya traía, lo que faltaba dibujar y las curvas

### Estado al inicio

El mapa se veía vacío en la sierra: ni senderos, ni arroyos, ni cumbres, ni
refugios. Se pensó que Protomaps no traía esos datos y se planteó armar teselas
propias desde OpenStreetMap. Las curvas de nivel estaban decididas (013) pero
no construidas: la red de la sesión anterior no dejaba llegar a ninguna fuente
de relieve. Las anotaciones solo se podían marcar como punto.

### Lo que se hizo

**Primero se midió, no se supuso.** Se contó qué tiene OpenStreetMap en el
recuadro del Champaquí (254 senderos, 557 cursos de agua, 18 cumbres, 17
refugios, 20 tranqueras) y después se abrió la tesela real de Protomaps sobre
la misma zona: **casi todo eso ya estaba en el archivo que la app baja.** Lo
escondía el dibujo, pensado para ciudad: un sendero en gris casi blanco de
medio píxel, un arroyo recién al acercarse mucho, y refugios, campings,
miradores, cuevas y manantiales sin dibujar porque la lista de puntos no los
incluía y la hoja de íconos no los tenía. Armar teselas propias habría sumado
solo las tranqueras y alambrados, que Protomaps descarta. Se descartó.

**El fondo, corregido para la sierra.** Senderos a rayas y en color de tierra,
aparte de los caminos de auto; arroyos visibles y desde más lejos; nombres de
senderos. Cinco íconos propios —refugio, carpa, mirador, cueva, manantial—
dibujados con la paleta de Protomaps y sumados a su hoja en cada compilación,
sin tocar la original. Los puntos de montaña entran en la lista, con letra un
poco más grande.

**Los trazos.** La pantalla de anotaciones ya permite dibujar una línea de a
toques, deshacer el último, elegir color de cuatro con nombre, y editar o
borrar. La base y el mapa ya los aceptaban.

**Las curvas de nivel.** Lo que baja con el sector es el relieve —la altura
del terreno como imagen, de Mapterhorn/Copernicus— y las curvas las calcula
el celular, leyendo siempre de lo guardado. Un sector de sierra de 6 × 6 km
suma menos de medio mega. Verificado en la app real, sin señal, en los dos
modos.

**Una prueba que no corría en Windows** se arregló: buscaba fin de línea de
Unix en un archivo que Git escribe con el de Windows.

**Y la actualización rompía la pantalla abierta.** Al probar en el celular, Ale
vio «Esta pantalla se rompió» al abrir la navegación: la app se había
actualizado sola con cinco versiones nuevas y la pantalla vieja pedía archivos
que ya no existían. La red de rescate ahora reconoce ese caso, avisa que hay
versión nueva y recarga sola, una vez. Y se copió la prevención de Vías de
Escalada: recargar al llegar la versión nueva, solo en actualización y solo en
segundo plano; acá, además, nunca navegando (R25). Un segundo cartel, «bloque
de memoria inservible», era de las curvas recién hechas: un bloque vacío
compartido, la misma trampa que el lector del mapa ya evitaba (R26).

**Y el gesto de «tirar para recargar» se fue.** Ale lo vio en el celular y lo
quiso afuera, como en Vías de Escalada. La regla de estilos que lo desactiva
ya estaba y no alcanzaba; ahora la app ignora el gesto ella misma, fuera del
mapa y solo cuando no queda nada por desplazar hacia arriba. De paso: la pieza
que traba el zoom todavía buscaba el mapa del motor anterior, así que no
reconocía al actual; corregido.

**La causa de fondo del cartel, recién a la tercera.** Con la versión nueva ya
abajo, el cartel seguía: la pantalla de navegación guardada para el cerro era
de la versión vieja, no se reemplaza nunca, y con una raya de señal se servía
antes que la red. Ahora una versión nueva tira todas las pantallas guardadas
de la anterior y el calentador las rehace (R27). Y lo que Ale veía como «se
refresca» al deslizar era la barra de «yendo a otra pantalla», que se prendía
al apoyar el dedo sobre una tarjeta; ahora se prende al tocar el link (R28).

**Traer de afuera.** Ale pidió las dos cosas que habían quedado pendientes, y
resultaron ser una sola: sumar anotaciones a un sector desde otro lado. Desde
un archivo de Google Earth (marcadores → puntos con el ícono adivinado por el
nombre; líneas → trazos con el color más parecido), y desde OpenStreetMap
(tranqueras → puntos con ícono nuevo; alambrados → trazos «Límite»), por un
puente propio a Overpass con sesión. Siempre con vista previa: qué entra, qué
cae fuera del sector, qué ya estaba. Probado en la app: Los Gigantes tiene una
tranquera en OpenStreetMap y ningún alambrado.

### Decisiones tomadas

- No se arman teselas propias desde OpenStreetMap: el dato ya está en Protomaps.
  Lo único que Protomaps no trae —tranqueras y alambrados— entra como
  anotaciones, pedidas a OpenStreetMap por sector.
- Los colores de trazo son cuatro, con nombre, y se guardan como color fijo:
  son un dato del usuario, no una pieza de la interfaz.
- Las curvas se calculan en el celular desde el relieve; no se bajan hechas.
- El sombreado del terreno se probó y se sacó: no estaba decidido y complicaba
  el borde del sector.

### Documentos actualizados

`decisiones/013` (cómo se construyó, medido), `decisiones/017` (curvas ya no
pendientes), `GLOSARIO.md` (relieve; trazo vs. sendero), `RIESGOS.md` (R25 a R28),
`AGENTS.md` (regla de la versión nueva; sin tirar para recargar),
`DISENO_EXTERIOR.md` (sin tirar para recargar), `decisiones/010` (traer de
afuera, hecho), `SCHEMA.md` (ícono tranquera), este registro.

### Deuda o inconsistencias detectadas

- **La altura de las cumbres** no viene en la tesela de Protomaps: el mapa dice
  «Cerro Champaquí» pero no «2790 m». El número lo dan las curvas.
- **La foto satelital** sigue sin existir; las curvas sobre la foto (velo, botón
  de prender y apagar) quedan para cuando exista.
- Se creó un sector de prueba, «Los Gigantes - Refugio Nores», en la zona
  Copina - Los Gigantes, para poder navegar la única ruta que hay. Ale decide
  si queda o se borra.

### Pendientes para la próxima

- Que Ale mire las curvas en el celular, al sol, y ajuste grosor y color si
  hace falta (perillas en `lib/mapas/relieve.ts` y las variables de color).
- Volver a tocar «Tranqueras y alambrados» en Los Gigantes: la tranquera se
  borró por error en las pruebas y OpenStreetMap frenó los pedidos seguidos.

---

## Sesión 2026-09-21 — Si el navegador borra los mapas, ahora te enterás

### Estado al inicio

Las dos apps ya le piden al navegador que no borre lo guardado. Pero ese pedido
no es una garantía: lo concede el navegador solo. Faltaba responder qué pasa
cuando igual lo borra.

### Lo que se hizo

**Primero se revisó qué hace hoy cada app.** En Vías de Escalada el resultado es
bueno: como su paquete es todo, un borrado deja el celular sin nada y la app
muestra la pantalla de primera descarga, con barra de progreso y, sin señal, un
cartel que lo explica. El usuario se entera sí o sí.

En TrackApp el resultado era malo, y de la peor manera: los datos vuelven solos
al abrir con señal, así que la pantalla se veía impecable y los mapas no estaban.
Ni el inicio ni la lista decían una palabra. Se enteraba en el cerro.

**La causa.** El paquete de TrackApp es lo que el usuario eligió bajar, y esa
elección vivía únicamente en el celular: el borrado se la llevaba también, así
que la app no tenía con qué darse cuenta de que faltaba algo.

**La solución.** Una tabla nueva en la base guarda qué mapas bajó cada uno. Al
abrir con señal la app compara esa lista contra lo que hay en el celular y avisa
en el inicio: los mapas perdidos con franja ámbar y un botón que los recupera
todos, y aparte, más tranquilo, las rutas que nunca tuvieron mapa bajado.

**Lo que casi lo vuelve una mentira.** Sacar un mapa a propósito funciona sin
señal; avisarle a la base, no. Sin resolverlo, quien sacaba un mapa en el cerro
se encontraba al bajar con que la app le ofrecía recuperar justo lo que había
tirado. El sacado queda anotado como pendiente en el celular y no cuenta como
pérdida hasta que la base lo acepte.

**Se miró con los ojos, no solo con pruebas.** El aviso se abrió en el navegador
en modo sol y en modo noche, en singular y en plural, y con la conexión cortada.
Ahí aparecieron dos errores de redacción que ninguna prueba automática iba a
encontrar: decía «Bajalo» con tres mapas y «Si pensás hacerlas» con una sola
ruta.

### Decisiones tomadas

- `021` — La base recuerda qué mapas bajaste. El emparejado va del celular a la
  base y **solo agrega**: nunca se borra de la base un mapa porque no esté en el
  celular, porque eso es justamente la pérdida que hay que detectar.

### Riesgos

- **R23 cerrado del todo.** Que el navegador conceda o no el espacio permanente
  ya no se avisa: no es una falla, es una probabilidad, y el usuario no puede
  hacer nada con ese dato.
- **R24 nuevo y resuelto:** un borrado del navegador dejaba TrackApp viéndose
  perfecta y sin mapas.

### Lo que queda

- **OpenStreetMap:** revisar qué datos hay de verdad alrededor del Champaquí
  (senderos, arroyos, cumbres, refugios) para decidir si vale la pena armar
  nuestras propias imágenes de mapa. Quedó frenado por permisos de red.
- El **mapa trucho** de fotos de Google Earth georreferenciadas.
- Las **curvas de nivel** desde el modelo de elevación de 5 metros de IDECOR.
- El **satelital para bajar**: hoy solo baja el mapa simple.
- Probar en **modo avión** con el celular.

---

## Sesión 2026-09-20 — La foto de la anotación, en el cerro

### Estado al inicio

Ya se podían marcar anotaciones con foto desde la computadora: elegir el punto
sobre la foto satelital, ponerle ícono, comentario y foto. Pero la foto se
mostraba desde internet, así que **en el cerro no se veía**, que es justo el
único lugar donde sirve.

### Lo que se hizo

**La foto baja con el mapa del sector.** Cuando el usuario baja el mapa de un
sector bajan también las fotos de las anotaciones de ese sector, y quedan en el
celular. En la navegación se tocan los puntos del mapa y se abre la ficha con la
foto y el comentario. La foto se lee del celular: nunca de internet.

**Una foto que falla no traba el mapa.** Sector en verde quiere decir que se
puede navegar con fondo, y eso no se toca. Si una foto no entra, el sector queda
bajado igual y se dice cuántas faltan y por qué.

**Una foto agregada después también se sabe en casa.** Cada mapa bajado se
acuerda de qué fotos trajo. Si a un sector ya bajado le agregan una foto, la
ruta y el sector lo dicen con un botón para bajarla. En el cerro no hay
sorpresas.

**Se encontró y se arregló un bug que afectaba a toda la app.** Cerrar cualquier
cartel con la X le pedía al navegador volver atrás, y eso rearma la pantalla
entera: el mapa se destruía y **el toque siguiente se perdía**. Se encontró
abriendo la app en un navegador de verdad y tocando dos anotaciones seguidas.
Ver R18.

**Se borró una pantalla de prueba que había quedado publicada.**

**Dos fallas más, encontradas por Ale en producción.** En el celular el fondo
del mapa no se dibujaba —faltaba la receta de los íconos para pantalla de alta
densidad, que ahora se arma sola en cada compilación— y desde Windows no se
podía subir un archivo de ruta, porque la app le creía al navegador cuando decía
que un `.gpx` era «un archivo cualquiera». Ver R19 y R20. Las dos tienen la
misma forma: **no se ven desde donde se desarrolla.**

**La pantalla negra del cerro.** Ale avisó que, sin señal, abrir el detalle de
una zona dejaba la app en negro con el ícono en el medio, sin poder hacer nada.
Reproducido en el navegador, eran dos fallas encadenadas y la más grave no era
la que se veía: **la app no guardaba nada**, porque uno de los tres archivos del
motor offline se iba a la pantalla de entrar y el motor se caía al arrancar, en
silencio. Con señal se veía perfecta. Ver R21 y R22.

**La ruta, dibujada sobre su zona y sus sectores.** Con el mapa de internet
atrás, los tres niveles se leen de un vistazo: la zona punteada, el sector
bajado en verde, el que falta en ámbar. Los números pasaron a ser información al
costado y no un veredicto: un kilómetro sin mapa adentro de un pueblo no es lo
mismo que uno en el filo, y eso se ve, no se lee. Aparece también al **subir**
una ruta, que es cuando mirás un archivo que te pasaron. Y **todo mapa de la app
se abre en grande** con un botón, porque en el celular un recuadro chico no
alcanza.

**Sin señal, lo que no funciona no se muestra.** Probando en modo avión apareció
que los botones de crear, editar y bajar seguían ahí, y que «Perfiles» seguía en
el menú aunque esa pantalla no se guarda nunca. Ahora desaparecen, y la app se
entera al instante de que la señal se fue: no hace falta recargar.

**Y las pantallas se dejan listas solas.** Apenas el paquete queda al día, la
app recorre y guarda todas las que van a hacer falta sin señal —cada zona, y de
cada ruta su ficha y su navegación— en vez de esperar a que el usuario las
visite una por una. Es lo mismo que hace Vías de Escalada, que se miró para
copiar el método, incluido el detalle medido allá de no marcar el pedido interno
como precarga: con esa marca el servidor contesta un resumen que no alcanza para
dibujar la pantalla.

**Y se le pide al navegador que no borre lo guardado.** Un navegador que se
queda sin espacio borra todo lo de un sitio de una vez, sin avisar: los datos,
los mapas, las fotos y las pantallas. Ninguna de las dos apps lo pedía. Ahora sí,
las dos.

### Decisiones tomadas

- `019` — La foto de la anotación viaja con el mapa del sector, no con el
  paquete: lo que pesa lo elige el usuario.
- `020` — La ruta se mira sobre su zona y sus sectores; los números son
  informativos. Todo mapa se abre en grande.

### Riesgos

- **R18 nuevo y resuelto:** cerrar un cartel rompía el mapa y se perdía el toque
  siguiente. Segundo caso, después de R17, de un problema que ninguna prueba
  automática veía y que se encontró **abriendo la app y mirando**.
- **R19 y R20 nuevos y resueltos:** el fondo del mapa no se dibujaba en el
  celular, y desde Windows no se podía subir un archivo de ruta.
- **R21 y R22 nuevos y resueltos:** la app no guardaba nada para usar sin señal,
  y la tapa del arranque no se destapaba nunca cuando una pantalla fallaba.

### Lo que queda

- El **mapa trucho**: el rompecabezas de fotos de Google Earth georreferenciadas
  para ver el terreno con detalle de verdad. Decidido que se hace.
- Probar en **modo avión** con el celular.
- Las **curvas de nivel** desde el modelo de elevación de 5 metros de IDECOR.
- El **satelital para bajar**: hoy solo baja el mapa simple.
- Que el aviso de fondo del mapa no tape el selector de dibujo/foto cuando el
  mapa queda muy bajo.

---

## Sesión 2026-09-19 — Los mapas se bajan de verdad

### Estado al inicio

El mapa era un fondo vacío: la app dibujaba la línea de la ruta y el punto del
GPS sobre nada. Estaba decidido de dónde saldría el mapa (decisión 007) pero no
existía ni el mecanismo ni la pantalla.

### Lo que se hizo

**Bajar el mapa de un sector, de punta a punta.** Se recortan del archivo
mundial solo los pedazos del rectángulo del sector y quedan en el celular.
Medido contra el archivo de verdad: un sector de sierra son 84 pedazos, 1 MB y
6 segundos. Una zona entera, 3292 pedazos — por eso existen los sectores.

**Dos cosas cambiaron la arquitectura y se supieron probando, no leyendo:** el
archivo del mundo no le entrega pedazos a un navegador, así que el servidor de
TrackApp hace de puente; y su nombre cambia todos los días, así que la dirección
se busca en vez de escribirse. Ver decisión 017.

**El motor offline no abría ni una pantalla en modo avión.** La configuración
decía, para toda pantalla, «traela siempre de internet». Se reescribió entera
tomando como molde la de Vías de Escalada. Es el hallazgo más grave de la
sesión y no tenía nada que ver con los mapas.

**Once alertas críticas de seguridad**, dos de ellas de ejecución de código sin
estar logueado, cerradas al actualizar el framework.

### Decisiones tomadas

- `017` — Cómo llega el mapa al celular: el servidor hace de puente, no se aloja
  nada, la dirección se busca, y las letras del mapa viajan adentro de la app.

### Riesgos

- **R1, R2 y R11 resueltos.** Borrar libera el espacio de verdad y no se lleva
  el mapa del vecino; acercarse de más agranda en vez de quedar en blanco; las
  pantallas se enteran solas de lo que se bajó.
- **R14 nuevo, y bajado de crítico a deuda:** la librería que hace andar la app
  sin señal está abandonada desde 2022. Vías de Escalada usa la misma versión
  sobre el mismo framework y funciona, así que no es un incendio.
- **R15 nuevo y resuelto:** la app no abría ni una pantalla sin señal.

### Lo que queda

- Probar en **modo avión**. Es la única prueba que vale y no se puede
  automatizar.
- Las **curvas de nivel** desde el modelo de elevación de 5 metros de IDECOR,
  que se verificó que cubre toda la sierra (decisión 013).
- El **satelital**: lo mejor libre para la sierra son 10 metros por píxel. Se
  ven bosques y lagos, no senderos. Se construye después del simple.

---

## Sesión 2026-09-18 — Cimientos: reglas base del proyecto

### Estado al inicio

Andamiaje de documentación creado el día anterior. Faltaban las reglas de
fondo que gobiernan todo el proyecto.

### Lo que se hizo

Se cerraron cinco reglas base que no dependen de decisiones funcionales:

- **Red de seguridad:** ninguna función crítica se entrega sin prueba
  automática. Es el único mecanismo que le avisa a Ale que algo se rompió sin
  que tenga que leer código.
- **La ubicación es dato sensible:** por defecto se usa y se descarta.
  Guardarla requiere decisión explícita y escrita.
- **Cómo habla la app:** voseo, directo, errores que dicen qué pasó y qué hacer.
- **Un concepto, una palabra:** todo en español, pantalla y código. Glosario
  como fuente.
- **Entender antes de tocar:** método obligatorio ante un error, con
  explicación a Ale en criollo antes de arreglar.

Se fijaron las tres categorías de usuario, **sin permisos**.

### Decisiones tomadas

- `004` — Tres niveles de usuario (permisos deliberadamente sin definir)
- `005` — Pruebas automáticas como red de seguridad
- `006` — Sin tratamiento de dato sensible. Ale lo descartó: la app funciona
  sobre confianza total. Se quitó la regla de ubicación de las reglas base.

### Reglas agregadas en la segunda pasada

Al revisar contra Vías de Escalada aparecieron cinco cosas que se habían
salteado y que sí son cimiento:

- **Navegar sin señal:** sin señal la navegación interna deja la pantalla en
  blanco si no se usa la pieza compartida de navegación. Lección aprendida a los
  golpes en el otro proyecto.
- **Red de rescate cuando una pantalla revienta**, que no se borra nunca.
- **Separación de capas:** lógica, datos y pantalla en lugares distintos. Un
  componente de pantalla no consulta la base por su cuenta.
- **Tope de 1000 filas de la base:** devuelve la lista cortada sin avisar. En el
  otro proyecto dejó 202 rutas invisibles durante meses.
- **Checklist obligatoria de once puntos para toda pantalla nueva**, que es el
  mecanismo que hace cumplir el resto de las reglas.
- **Botones con variantes definidas y un solo rojo para borrar.**

### Corrección de rumbo

Se intentó definir los permisos de cada categoría de usuario. **Fue un error:**
los permisos son consecuencia de funciones que todavía no existen. Se registró
la categorización sin permisos y se dejó el resto para cuando la app esté
definida funcionalmente.

De ahí sale una regla general: **no se toman decisiones funcionales antes de la
definición funcional**, ni se le piden a Ale disfrazadas de decisiones técnicas.

### Deuda e inconsistencias detectadas

- Sigue sin definirse «qué NO es la app». Se decidió que se deriva de lo que sí
  es, y por eso queda para después de la definición funcional.
- Falta elegir herramienta de pruebas.

### Pendientes para la próxima

**Ale describe funcionalmente cómo tiene que trabajar la aplicación.** Ese es el
siguiente paso acordado.

---

## Sesión 2026-09-17 — Análisis de mapas y arranque de la documentación

### Estado al inicio

App funcionando, sin documentación. Como reglas para agentes solo existían seis
líneas sobre Git y un archivo que ordenaba subir cambios sin pedir permiso. Cero
reglas de producto, diseño, UX u offline.

### Lo que se hizo

- Análisis completo de cómo funcionan los mapas y el sistema offline.
- Se confirmó que **nunca existió** mapa satelital ni de relieve, verificando
  todo el historial del proyecto.
- Se identificaron cuatro problemas y una limitación, registrados en `RIESGOS.md`.
- Se midió la app: 131 archivos, unas 9.100 líneas, 16 pantallas.
- Se revisó Vías de Escalada Córdoba como referencia de documentación y de
  modelo offline.
- Se borraron las reglas viejas y se escribió `AGENTS.md` desde cero.
- Se creó toda la estructura de documentación.

### Decisiones tomadas

- **Se refactoriza esta app, no se empieza un proyecto nuevo.** El stack ya es el
  correcto y lo que molesta es una porción acotada.
- **El código existente no es referencia de nada.** Fue un ejercicio de
  aprendizaje.
- Diseño para exterior → `decisiones/001`
- PWA ahora, empaquetado Android opcional al final → `decisiones/002`
- Modelo offline → `decisiones/003`, **abierta**

### Documentos creados

`AGENTS.md`, `CLAUDE.md`, y en `docs/`: `MANTENIMIENTO.md`,
`DISENO_EXTERIOR.md`, `ARQUITECTURA.md`, `RIESGOS.md`, `GLOSARIO.md`,
`SCHEMA.md`, `SESIONES.md`, más tres decisiones.

### Deuda e inconsistencias detectadas

- Sin acceso a la base de TrackApp. `SCHEMA.md` quedó sin verificar.
- Los valores de contraste y tamaño no fueron probados al sol.
- Las cuatro pantallas de módulos que no se analizaron siguen sin documentar.

### Pendientes para la próxima

1. Que Ale revise `AGENTS.md`, en especial la sección de Git.
2. Probar los valores de diseño al sol, con el celular en la mano.
3. Cerrar la decisión 003 sobre el modelo offline.
4. Conseguir acceso a la base para completar `SCHEMA.md`.

---

## Sesión 2026-09-19 — La app se reescribe entera sobre la base nueva

### Estado al inicio

La base de datos ya estaba rehecha desde cero y la mitad del código nuevo
escrito, pero la app **no compilaba**: quedaban doce pantallas —los formularios
de carga y edición, y las fichas de ruta y de zona— todavía apuntando al código
viejo que se había borrado.

Además había un solo juego de colores y ningún botón para cambiarlo, aunque las
reglas del proyecto piden dos modos desde el primer día.

### Lo que se hizo

**Mockup aprobado.** Se armaron cuatro pantallas de muestra en el lenguaje
visual actual —mismas tarjetas, mismo verde, mismo fondo— y Ale las aprobó sin
cambios. El campo donde se pega una coordenada se hizo funcionando de verdad
sobre el mockup, para poder probar la trampa del link de Google Maps.

**Los dos modos de color, de verdad.** Lo que lo impedía no era el botón: eran
34 pantallas que escribían los colores a mano. Ahora ninguna lo hace. Las dos
listas de variables tienen exactamente los mismos nombres, y **una prueba
automática verifica en cada cambio** que estén completas y que cada combinación
de texto y fondo llegue al mínimo de contraste, en los dos modos. Esa prueba
encontró tres colores que no llegaban, el verde del botón principal entre ellos.

**Las doce pantallas que faltaban.** Ninguna consulta la base: todas dibujan
desde lo guardado en el celular, así que la ficha de una ruta se abre en el
cerro. Para eso el paquete offline ahora guarda también el «qué llevar» y las
«complicaciones», que antes solo vivían en la base.

**El bloque de cobertura**, que aparece en la ficha de la ruta y también al
subirla, con sus tres estados. Como los archivos de mapa todavía no existen, lo
dice con esas palabras en vez de mostrar un botón que no funciona.

**Lint limpio por primera vez.** Había siete errores de antes. Se arreglaron de
fondo, no tapándolos.

### Decisiones tomadas

- **Navegar sin mapa: se avisa, no se bloquea** → `decisiones/014` (decidió Ale)
- **Los dos modos de color y la prueba que los sostiene** → `decisiones/015`
- El mockup de las pantallas nuevas queda aprobado tal cual.
- Dos mejoras de detalle que Ale había habilitado: el gris de las etiquetas
  quedó un punto más claro y el verde del botón principal un punto más oscuro.
  Los dos estaban por debajo del contraste que pide el propio proyecto.

### Documentos actualizados

`ARQUITECTURA.md` (reescrito entero: el anterior describía el código viejo y ya
era falso), `RIESGOS.md`, `GLOSARIO.md`, `DISENO_EXTERIOR.md`, más las
decisiones `014` y `015`.

### Deuda o inconsistencias detectadas

- **`GLOSARIO.md` se contradecía a sí mismo**: decía que la palabra definitiva
  es «ruta» y en el renglón siguiente prohibía usar «ruta». Era el resto de un
  renombre automático. Corregido.
- **`ARQUITECTURA.md` describía el código viejo entero.** Reescrito contra el
  código real.
- Riesgos nuevos anotados: nadie lleva todavía la cuenta de qué mapa está
  bajado (R11), sin señal no se sabe quién subió una ruta (R12), y el modo sol
  nunca se probó con sol de verdad (R13).
- Los riesgos R1 y R2 quedaron neutralizados, no resueltos: el código que los
  causaba se borró, pero vuelven solos el día que existan los archivos de mapa.
  Quedan anotados como requisitos de ese trabajo.

### Pendientes para la próxima

1. **Los archivos de mapa.** Es lo único grande que falta y lo que desbloquea
   descargar, borrar lo descargado y ver fondo en el cerro.
2. Probar el modo sol al sol, con el celular en la mano.
3. Las anotaciones sobre el mapa: la base y la lógica están, falta la pantalla
   para dibujarlas.
4. Empaquetado para Android, al final y si conviene.

## Sesión 2026-10-01 — Ajustes de lectura del mapa general

### Estado al inicio

Ale señaló que los nombres de las zonas ocupaban demasiado lugar al alejarse y
que la ficha de hover no se cerraba al sacar el cursor.

### Lo que se hizo

- El nombre de cada zona baja de tamaño y reduce su marco en el mapa alejado; al
  acercarse vuelve a crecer.
- La ficha de hover se cierra al salir de la zona. Un clic la deja fija; en
  celular se conserva el cierre por toque afuera o por **Cerrar**.
- Los estilos de MapLibre se cargan desde el marco común de la app para mantener
  los marcadores alineados con el mapa.
- Se revisó el mapa en escritorio con los modos sol y noche.

### Decisiones tomadas

- El cierre del hover tiene una espera breve de 100 ms para evitar parpadeos al
  cambiar de zona; la ficha fijada no se cierra al mover el cursor.

### Documentos actualizados

`design-qa.md` y la decisión `029`.

### Deuda o inconsistencias detectadas

- La vista móvil no se capturó en esta sesión.

### Pendientes para la próxima

- Ninguno para los dos ajustes solicitados.

## Sesión 2026-10-01 — Mostrar nombres y puntos según el zoom

### Estado al inicio

Ale informó que los rótulos seguían grandes y que los iconos de muchas
anotaciones podían cubrir el mapa al abrir Córdoba completa. También vio
«Abriendo el mapa» en `localhost:3000`.

### Lo que se hizo

- Los rótulos se desvanecen en la vista provincial y aparecen al acercarse.
- El tamaño y la opacidad de los puntos e íconos cambian con el zoom; los iconos
  superpuestos no se dibujan.
- Se confirmó que el servidor local activo está en el puerto 3005. El 3000 no
  tenía servidor, y Next rechazó iniciar una segunda copia del mismo proyecto.

### Decisiones tomadas

- El encuadre provincial prioriza leer los límites; los nombres y las
  anotaciones se vuelven visibles al acercarse.

### Documentos actualizados

`AGENTS.md`, `DISENO_EXTERIOR.md`, `design-qa.md` y la decisión `029`.

### Deuda o inconsistencias detectadas

- Ninguna para este cambio.

### Pendientes para la próxima

- Ninguno.

## Sesión 2026-10-01 — Abrir ficha de zona con clic o toque

### Pedido

Ale pidió que en PC la ficha informativa no aparezca al pasar el cursor, para
evitar aperturas involuntarias al recorrer el mapa. El gesto debe ser el mismo
que en celular: clic o toque sobre una zona; el pellizco queda para zoom.

### Lo que se hizo

- El movimiento del cursor solo cambia el indicador de selección; ya no abre la
  ficha. El clic en PC y el toque en celular la abren.
- Un clic o toque fuera de la ficha la cierra en ambos dispositivos. El botón
  **Cerrar** también sigue disponible.
- Se agregó una prueba automática del cierre con ambos tipos de interacción y
  del toque dentro de la ficha.

### Documentos actualizados

`AGENTS.md`, `DISENO_EXTERIOR.md`, `GLOSARIO.md`, `design-qa.md` y la decisión
`029`.

### Pendientes

- Ninguno.

## Sesión 2026-10-01 — Abrir el detalle de los puntos en todos los mapas

### Pedido

Ale pidió que tocar un punto de cualquier mapa muestre su nombre, comentario y
foto disponible, y que en PC el cursor indique que el punto se puede abrir.

### Lo que se hizo

- El mapa compartido abre la ficha de la anotación seleccionada y mantiene el
  toque amplio alrededor del ícono para que sea fácil de acertar.
- En mapas de administración, si la copia local de la foto falta, se abre la
  foto completa disponible con conexión y se informa si no carga.
- El cursor cambia a una mano sobre los puntos en todas las pantallas que usan
  el mapa compartido.
- La navegación libre y la navegación de rutas mantienen la ficha completa que
  ya tenían, sin duplicarla.
- En el mapa general, tocar una anotación cierra la ficha de zona si estaba
  abierta.

### Verificación

- En `localhost:3005/zonas`, tocar un punto abrió su ficha con el nombre del
  ícono. Se corrieron TypeScript, lint y la suite completa.

### Documentos actualizados

`AGENTS.md`, `DISENO_EXTERIOR.md`, `GLOSARIO.md` y la decisión `029`.

## Sesión 2026-10-01 — Corregir el icono de Descargas en celular

### Estado al inicio

Ale observó que «Descargas» mostraba el icono de mapa en la barra inferior del
celular, aunque en PC ya tenía el icono de descarga.

### Lo que se hizo

- Se cambió el icono de la barra inferior para que «Descargas» use el símbolo
  de bajar que ya aparece en el menú de PC.

### Pendientes para la próxima

- No se subió el cambio; quedan otras observaciones por revisar.
## Sesión 2026-10-07 — Resumen permanente de Circuitos

### Estado al inicio

El dibujo de Circuitos y sus capas de mapa estaban preparados. Circuitos aún no tenía pantalla ni guardado.

### Lo que se hizo

- Se preparó el cálculo del resumen por actividad, con proporciones de partes propias y de Caminos, clasificaciones, tramos que requieren caminar, tramos sin paso, Caminos retirados y partes sin unir.
- Se preparó una pieza visual para mostrar el resumen debajo del futuro mapa del detalle. Se agregaron pruebas de recálculo al modificar un Camino.

### Decisiones tomadas

Ale confirmó que el resumen es permanente y se actualiza con los Caminos. Reemplaza los modales y carteles superpuestos por cambios; ver decisión 047.

### Documentos actualizados

Decisiones 042, 043, 045 y 047; glosario, diseño y arquitectura.

### Deuda o inconsistencias detectadas

La pantalla de detalle, el guardado y la navegación de Circuitos aún no existen. El resumen no puede verse en la app hasta integrarlos. Seguir automáticamente las correcciones de forma de un Camino también está pendiente.

### Pendientes para la próxima

Integrar el resumen al detalle de Circuitos cuando exista y comprobar que se actualiza al poner al día los Caminos descargados.

## Sesión 2026-10-07 — Final del Circuito cuando se corrige un Camino

### Estado al inicio

Estaba decidido que el Circuito seguiría la corrección de un Camino, pero faltaba decidir qué ocurría con su final si se modificaba la punta del Camino.

### Lo que se hizo

- Se comprobó cómo la lógica actual de Caminos mueve los límites de sus partes y que Circuitos todavía no tiene guardado ni traslado de puntos.
- Se asentó la regla del final fijo y la separación visible cuando un Camino acortado ya no llega a él.

### Decisiones tomadas

Ale decidió conservar el lugar donde terminaba el Circuito. Ver decisión 048.

### Documentos actualizados

Decisiones 042 y 048; glosario, diseño e informe técnico de Circuitos.

### Deuda o inconsistencias detectadas

La lógica actual de Caminos mueve automáticamente su límite final a la punta nueva; esa regla no sirve para el final del Circuito y no debe copiarse allí.

### Pendientes para la próxima

Guardar la ubicación elegida para el final del Circuito e integrarla con la corrección de Caminos al implementar Circuitos.

## Sesión 2026-10-12 — Detalle de Google al acercar el mapa

### Estado al inicio

En producción, la consulta satelital cambiaba al fondo propio y mostraba un
cartel amarillo al acercarse mucho. Se reprodujo en el mapa general. El código
trataba la falta de créditos a ese nivel como una falla definitiva de Google.

### Lo que se hizo

- Se agregó un registro del nivel y de los límites de detalle que Google envía
  cuando omite los créditos.
- Se hizo que el mapa use el detalle máximo informado para el centro visible y
  frene el acercamiento allí. Si el pedido ya superó ese límite, busca el último
  nivel con imagen y créditos y mantiene Google.
- Se demora la reacción a una imagen fallida para permitir ese retroceso.
- Se agregaron pruebas del cálculo del límite, del retroceso y de la respuesta
  del servidor.
- Se publicó en producción y se repitió el acercamiento hasta el tope en el
  mapa general, también con el navegador en ancho de celular. Google permaneció
  visible con sus créditos y sin el cartel amarillo.

### Decisiones tomadas

Ale eligió detenerse en el último detalle real disponible, sin agrandar una
imagen borrosa. Ver decisión 050.

### Documentos actualizados

Decisión 050, riesgos y este registro.

### Deuda o inconsistencias detectadas

La disponibilidad exacta de imagen cambia según el lugar y la respuesta de
Google. En la zona probada, la imagen del último nivel es suave; la app no puede
crear detalle que Google no entregue.

### Pendientes para la próxima

Comprobarlo en un celular físico y en otro lugar que tenga un límite de detalle
distinto.

## 2026-10-13 · Íconos de marcas y origen

Camino, Punto, Trazo y Zona tienen ícono propio (en un solo lugar). Tranqueras y
alambrados dejan de ser clases: son puntos y trazos. Se suma el filtro discreto
«Origen» (todos, propios, OpenStreetMap) en Puntos y Trazos. Documentos:
AGENTS.md, glosario, decisión 052. Pendiente: probar la lista de Marcas en
pantalla en modo sol y noche.

## 2026-10-13 · Pantalla «Mapas» con tarjetas en el celular

En el celular, tocar «Mapas» en la barra de abajo ya no sube un panel: lleva a
la pantalla «Mapas», con la barra visible y las cuatro entradas como tarjetas
(sin «Abrir»). Zonas y Descargas suman la flecha de volver, solo en el celular;
Consultas y Marcas siguen a pantalla completa y su flecha vuelve a «Mapas». En
la computadora no cambia nada. Documentos: AGENTS.md, decisión 052.
Pendiente: mirarlo en pantalla, en modo sol y noche, con sesión iniciada.

## 2026-10-13 · Un ícono, una sola identidad

Regla nueva de Ale: cada módulo o función tiene un ícono único y el mismo en
todos lados. Marcas usa el lápiz también al navegar; Circuitos usa el del menú
también al navegar y en el detalle de zona; ubicarme y centrar pasan a una mira
(se confundía con Punto); «Marcar acá» de la salida pasa a un señalador (usaba
la bandera de Salidas); el punto «cruce» pasa a una bifurcación, también en el
mapa (era la cruz de cerrar). Camino, Punto y Trazo suman su ícono en el «+» de
Marcas, en Consultas (Detalles lleva los dos) y al traer de afuera. «Bajar el
archivo GPS» queda como estaba, por decisión de Ale. Pendiente: «Ver el mapa de
la zona» al navegar usa el ícono de Mapas; se le consultó a Ale. Documentos:
AGENTS.md.

## 2026-10-13 · Internet una vez por apertura

La barrita de arriba se prendía sola al volver a una pantalla (arreglado, con
prueba). Cambiar de pantalla ya no sale a internet: quién sos se averigua al
abrir, las pantallas de todos los días quedan listas al abrir, Salidas y
Perfiles se piden la primera vez que se entra, y lo que las pantallas le piden
a la base va una vez por apertura (decisión 054). Medido en la versión de
producción. De paso: Descargas reventaba al abrirse desde el cambio de Mapas de
hoy; arreglado, con una prueba que impide que una página del servidor le pase
funciones a una pieza del celular.

### Arreglado en la misma sesión

Probado sin señal con una instalación limpia: abrir o navegar un Circuito
reventaba si nunca se había visto un mapa con señal. Las piezas de código solo
se guardaban al usarlas. Ahora todo el código va en la precarga al instalar
cada versión (salvo el convertidor de fotos del iPhone, de 3 MB, que se usa con
señal), y `scripts/verificar-precarga.mjs` frena la compilación si falta una
pieza. Vuelto a probar en instalación limpia sin ver ningún mapa: la lista, el
detalle y la navegación abren sin señal. El aviso de «Registrar una salida»
decía «banderita»; ahora dice «señalador», como el ícono.

## 2026-10-13 · Tres puntos, zona con «Descargar todo» y paneles con sol

- Los tres puntos son verticales y sin círculo en toda la app.
- «Cargando créditos de Google…» ya no aparece cuando Google no se puede
  mostrar (sin señal o con falla): el cartel de arriba ya dice qué pasó.
- Sale el cartel de colores y líneas de la navegación libre y de la de
  Circuito; queda el de abajo del gráfico de alturas.
- Detalle de zona: el texto del mapa dice que los sectores son los mapas que
  se pueden descargar; el título es «Sectores / Mapas (n)» y lleva «Descargar
  todo»: simple, satelital o ambos, solo lo que falta, de a uno, con avance.
  La fila de descarga es una sola pieza compartida con los Circuitos.
- «Circuitos en el mapa» de la zona abre el panel que sube desde abajo.
- Con sol, los paneles que suben son grises con borde marcado; de noche, igual
  que antes. Adentro, el texto suave se oscurece para no bajar de 7:1.
- El cambio del 23/9 (aro de la foto de perfil) ya estaba en producción con
  otro arreglo posterior: no quedaba nada por aplicar.
- Corrección de Ale: el panel que sube desde abajo es solo para ver cosas del
  mapa. «Descargar todo», el «+» de Marcas y «Mapas de tus Circuitos» pasan a
  la ventana al medio, que ahora va centrada también en el celular. Regla
  escrita en AGENTS.md y en la pieza de las emergentes.

