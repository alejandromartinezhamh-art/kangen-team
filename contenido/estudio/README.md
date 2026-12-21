# Estudio de contenido

> **Desde el 21 de noviembre, los carruseles y las imágenes se retocan en Canva** (`contenido/canva/README.md`): el
> estudio no dejaba mover, cambiar de tamaño, recortar ni cambiar colores con libertad. El estudio se queda para los
> **vídeos** (planos, voz, voz clonada, subtítulos y letras) y para ver las propuestas de carrusel que aún no se han
> pasado a Canva.

Una página dentro de Claude (un artefacto) donde cada persona, y Alejandro, ven cada carrusel **tal cual saldrá** y lo
cambian sin otra herramienta:

- **Carruseles e imágenes sueltas**: tocar un texto para escribir; seleccionar palabras para la cursiva de color, el
  subrayado, el círculo o el rotulador; tocar una foto para cambiarla por otra de su galería o arrastrarla para
  encuadrarla; añadir flechas, notas a mano, pegatinas, destellos o cinta, y moverlos, girarlos o cambiarles el tamaño;
  añadir, duplicar, mover o borrar imágenes; cambiar la composición de una imagen o el estilo de todo el carrusel.
- **Vídeos**: planos (fotos o clips) en orden, el trozo de cada clip, el texto en pantalla, cuánto dura cada plano, el
  gancho y su **nota de voz** o **su voz clonada** (abajo); dónde empieza y acaba la voz y quitar sus pausas largas; la **velocidad**; los
  **subtítulos** (corregir palabras y quitar frases para acortarlo, cuando Claude ya los ha sacado de la voz); y las
  **letras**: estilos rápidos, colores, caja, tamaño y altura de los subtítulos. Se ve y se oye en marcha tal cual
  saldrá (las cuentas son las de `scripts/montaje-video.mjs`, las mismas que `npm run video`) y avisa si un texto no
  da tiempo a leerse o si un color no se lee.
  - **Tú a cámara**: elegir su toma hablando (un clip de la galería). Entonces sus planos salen *encima* de ella, cada
    uno en el segundo que se elija («Aquí» lo pone donde va la vista previa); el recorte de silencios, muletillas y
    frases repetidas lo hace `npm run video` al generarlo. A cámara no hay nota de voz ni velocidad: las letras sí.
  - **Ganchos de prueba**: hasta tres ganchos más (B, C y D) para los Reels de prueba, con «Ver con: A B C D» para ver
    el principio con cada uno. Avisa si uno es igual que el principal o no da tiempo a leerse.
  - **Mover los textos**: el gancho (y cada gancho de prueba), el texto de cada plano y los subtítulos se arrastran con
    el ratón o con el dedo en la vista previa y se quedan donde se suelten (con el teclado, las flechas lo mueven medio
    punto; con Mayúsculas, dos). «Verlo y cambiarlo», junto a cada texto del panel, lleva la vista previa al momento en
    que se ve y lo elige. Los subtítulos tienen un sitio para todo el vídeo; el gancho, cada gancho de prueba y cada texto de plano,
    el suyo. Se pegan suavemente al centro y a los bordes de la zona segura. Mientras se arrastra se ven las zonas de los
    botones de Instagram y TikTok y las caras, y avisa en directo si el texto queda debajo de los botones, tapa una cara
    (de una foto, de un clip o de su toma a cámara) o se sale de la pantalla. «Volver a su sitio» lo deja como estaba;
    «Abajo» y «En el centro» de Letras siguen siendo el atajo para los subtítulos.
  - **Cambiar cada texto como se quiera**: al tocar un texto en la vista previa sale un marco con asas (las esquinas lo
    agrandan o lo achican, los lados cambian su ancho y ↻ lo gira; se pega a recto y a 90°) y, en el panel «Texto»,
    todo lo demás para ese texto solo: el texto en sí (gancho y textos de los planos), la letra (Moderna, Elegante,
    Clásica, Titular, Redonda, A mano, Rotulador y Máquina de escribir), el grosor, cursiva, MAYÚSCULAS, la alineación,
    el tamaño, el ancho, el giro, el espacio entre letras y entre líneas, el color de las letras, el de la palabra en
    cursiva (o el de la palabra que se dice, en los subtítulos), la caja (o sin caja), el contorno y la sombra.
    «Quitar los cambios» lo devuelve al estilo de todo el vídeo (en un gancho de prueba, «Igual que el gancho
    principal») y «Usar en todos los planos» copia el formato de un texto de plano a los demás. Avisa si queda muy
    pequeño (menos de 44 px), si un color no se lee o si está muy torcido. Lo de la sección Letras vale para todo el
    vídeo; lo de aquí, para ese texto.
- **Galería por tipos**: cada foto o clip puede llevar un tipo (A cámara, Café y casa, Portátil y trabajo, Caminando,
  En el coche, Calle y paisaje, Detalles, Con el equipo). Arriba se filtra por tipo; «Clasificar» pone el tipo a
  cada una de un vistazo.
- **Avisos en directo**, con las mismas cuentas que `npm run carrusel` y `npm run video`: cara cortada o con texto
  encima (la cara se marca en rojo), más de 25 palabras, composiciones repetidas, pocas fotos, el mismo estilo que un
  carrusel reciente y palabras que no van en el contenido (dinero, salud, el producto, el agua).
- **Fotos y clips de su galería**: «Subir fotos o clips» desde el móvil o el ordenador, o **«Traer de Google Drive»**
  (abajo) para coger cualquier foto o clip de su Drive sin descargarlo antes. Las fotos HEIC del iPhone se pasan a JPG
  en el propio estudio.
- **«Listo: que Claude lo prepare»**: la pieza queda lista para que Claude la genere con las herramientas de siempre.

Lo que se ve en el estudio es lo mismo que sale: usa los estilos, las composiciones y los dibujos de
`contenido/carruseles/plantilla.html`. Cuando cambia la plantilla, se vuelve a montar y publicar el estudio.

## Uno por persona

Cada persona tiene **su propio estudio**: sus fotos, sus clips y su voz no se mezclan con los de nadie. Se comparte solo
con ella (como **Editor**, para que pueda subir fotos y clips) y con Alejandro. Nada de esto va al repositorio, que es
público: la página no lleva datos; las fotos, la voz y los textos viven en el propio estudio.

| Persona | Estudio |
|---|---|
| Gemma | <https://claude.ai/artifact/ELC7c2bgMHTVcdu8GJ1sZy> |
| Alejandro | <https://claude.ai/artifact/6ybmWYoDN5UZXu4U8bFNY3> |

## Traer de Google Drive

En la galería (al cambiar una foto o al añadir un plano a un vídeo), **«Traer de Google Drive»** abre su Drive con el
conector de Google Drive de **quien abre el estudio** (su cuenta y sus permisos; la página nunca ve claves):

- Arriba, sus carpetas (`ajustes/persona` → `drive.carpetas: [{ nombre, id }]`: la carpeta de su landing, «Fotos
  originales», «Vídeos», «Brutos» y «Contenido redes») y **«Todo mi Drive»**, lo último primero. Busca por nombre, y
  también vale pegar el enlace de una carpeta o de un archivo de Drive (por ejemplo, uno que llega por WhatsApp).
- Las fotos se ven en miniatura; los clips, con «Ver». Se eligen varias y «Traer» las sube al almacén del estudio
  igual que «Subir fotos o clips» (las fotos, a 2000 px y en JPG, con sus caras; los clips, tal cual) y quedan con
  `drive: <id del archivo>` en `fotos/<id>`, así que salen como «Ya está en tu galería» y no se traen dos veces.
- La primera vez, Claude pregunta si el estudio puede usar Google Drive: hay que pulsar **Permitir**. Si no tiene
  Google Drive conectado, el estudio dice dónde conectarlo (Claude → Ajustes → Conectores).
- Límite: clips de hasta 20 MB (lo que cabe en el estudio); Google Drive puede negarse a mandar archivos grandes
  desde aquí (en una sesión de Claude en la nube, a partir de unos 10 MB). Entonces se sube desde el móvil con
  «Subir fotos o clips» o se graba en 1080p y se recorta.

Para una persona nueva, Claude apunta sus carpetas en `ajustes/persona.drive` (paso 4 de abajo). Los ids de Drive no
van al repositorio.

## Voz clonada

Para que la persona (o Alejandro, por ella) haga vídeos con su voz sin grabarlos cada vez. Detalle de la herramienta en
`contenido/videos/README.md` → «Voz clonada».

1. **Mi voz** (botón de arriba): la persona lee en voz alta el texto que aparece, sube la grabación (móvil o WhatsApp)
   y marca su permiso. Se guarda en `permisos-voz/<su id>` con `{ acepto, texto, version, fecha, muestra: { asset,
   nombre, duracion } }`. La regla del estudio (`permisos-voz` con escritura `self`) hace que **solo ella** pueda
   escribir o borrar su permiso: ni el dueño del estudio ni Claude (ArtifactData lo rechaza). Al borrarlo se borra
   también su grabación. Ojo: es una regla, no cifrado; quien puede publicar el estudio podría cambiarla, y nadie debe
   hacerlo.
2. **En un vídeo**: «Voz clonada (IA)», el texto que dice y «Generar la voz». Queda en `video.vozIA = { texto, estado:
   "pedida", pedida, por }`.
3. **Claude la genera** (abajo, «Procesar los estudios») y la deja como `video.voz = { asset, nombre: "Voz clonada",
   duracion, ia: true, palabras }`, con `vozIA.estado = "hecha"`. Desde ahí se recorta, se cambia la velocidad, se
   corrigen los subtítulos y se pulsa «Listo» como con cualquier voz. El estudio recuerda la etiqueta de IA.

Las extensiones del navegador que corrigen lo que escribes (Grammarly, LanguageTool…) meten sus propias etiquetas en los
textos que se editan. El estudio las quita al abrir y al guardar cada imagen, y `npm run estudio -- preparar` también:
las imágenes no usan ninguna etiqueta con guion, así que todas las que lo llevan son de una extensión.

## Crear el estudio de una persona nueva (Claude, en una sesión con el repositorio)

1. `npm run estudio -- pagina dist/estudio-<persona>.html --nombre <Nombre>`.
2. Publicarlo con el Artifact tool: `capabilities: { assets: {}, user: { scopes: ["profile"] }, db: { rules: [
   { path: "permisos-voz", read: "view", write: "self" }, { path: "permisos-voz/{self}", read: "view", write:
   "interact" } ] }, mcp: { servers: [{ server: "Google Drive", tools: ["search_files", "download_file_content"] }] } }`
   y el icono `video`. Apuntar el enlace en la tabla de arriba.
3. **Fotos y clips**: las elegidas de su Drive (`Brutos`), nunca las que ella haya marcado como privadas, ni caras de
   niños ni de otras personas sin permiso. Las fotos, en JPG; los clips, en MP4 (H.264, sin sonido, menos de 20 MB:
   `ffmpeg -i clip.mov -an -c:v libx264 -crf 23 -vf "scale='min(1080,iw)':-2" -movflags +faststart clip.mp4`).
   `npm run estudio -- caras <carpeta>` escribe `caras.json` con las caras de cada foto.
4. Subirlas al estudio (Artifact `asset: true`, hasta 25 por llamada) y dar de alta con ArtifactData:
   - `ajustes/persona`: `{ nombre, clave, colores: { fondo, lila, texto, secundario, acento, acentoClaro, estructura, borde },
     drive: { carpetas: [{ nombre, id }] } }` (los colores, de `equipo/<persona>/design.md`; las carpetas, las de su
     `Landing Kangen <Nombre>` en Drive: la carpeta entera, «Fotos originales», «Vídeos», «Brutos» y «Contenido redes»).
   - Con «Traer de Google Drive» ella misma puede traer el resto desde su estudio.
   - `fotos/<id del archivo>`: `{ nombre, tipo: "foto", ancho, alto, caras: [{ l, t, r, b }], orden, categoria }` o
     `{ nombre, tipo: "video", duracion, orden, categoria }` (`categoria`, uno de los tipos de la galería; opcional).
5. Las piezas: `piezas/<código>` con `{ codigo, titulo, formato: "carrusel" | "imagen" | "video", dia, estilo, slides,
   video, nota, estado: "borrador", notion }`. `slides` es el HTML de cada `<section class="slide …">` con las fotos como
   `src="/_blob/<id>" data-foto="<id>"`; `video` es `{ gancho, ganchos: [B, C, D], velocidad, estilo, hablado: { asset, nombre,
   duracion }, voz: { asset, nombre, duracion, desde, hasta, pausas, palabras, tramos }, medios: [{ asset, desde,
   segundos, texto, en, posicion, formato }], posicionGancho, posicionesGanchos: [B, C, D], posicionSubtitulos,
   formatoGancho, formatosGanchos: [B, C, D], formatoSubtitulos }`, lo mismo que `pieza.json` de
   `npm run video` (`palabras` es la transcripción, con `fuera: true` en las frases quitadas; `tramos`, los trozos de
   la voz que se quedan, los calcula el estudio; `hablado` y `en`, solo si habla a cámara; cada `posicion…` es
   `{ x, y }`, el centro del texto en % de la pantalla, solo si se ha movido; cada `formato…`, lo cambiado en ese texto
   (ver `contenido/videos/README.md`); un gancho de prueba sin lo suyo va donde y como el principal).
6. En Pendientes, en la pestaña de Alejandro: compartir el estudio con esa persona como Editor.

## Procesar los estudios (Claude: la tarea programada y cada sesión con el repositorio)

En cada sesión con el repositorio (basta con pedir «procesa los estudios»), Claude hace esto en cada estudio de la tabla
de arriba. Con la tarea programada «Procesar estudios» activa (la autoriza Alejandro), se hace solo cada 2 horas, de 9 a
23 h, y nadie tiene que avisar.

**0. Qué hay pendiente**: `ArtifactData` → `list` de `piezas` con `out_dir` (y `get` de `ajustes/persona` al mismo
`out_dir`), y `npm run estudio -- pendientes <out_dir>`.

**Voces clonadas pedidas** (líneas `VOZ`):

1. `ArtifactData` → `list` de `permisos-voz` y `profiles` con sus ids: vale solo el permiso cuyo nombre coincide con el
   de la persona del estudio (`ajustes/persona`). Si no hay, `npm run estudio -- devolver … --error "Falta el permiso
   de <nombre> en «Mi voz»"` y seguir.
2. Bajar su grabación (Artifact `read` con `path` = `muestra.asset`) a la carpeta de trabajo, fuera del repositorio.
3. `npm run estudio -- voz <out_dir>/piezas/<código>.json <carpeta> --muestra <grabación>` → `voz-clonada.m4a` y
   `transcripcion.json`.
4. Subir `voz-clonada.m4a` al estudio (Artifact `asset: true`), `npm run estudio -- devolver
   <out_dir>/piezas/<código>.json <carpeta> --voz <id>` y `ArtifactData` → `update` de `piezas/<código>` con
   `file_path` = `<carpeta>/para-el-estudio.json` y su `if_version`.
5. Si la pieza tiene página en Notion, marcar **Etiqueta IA**.

**Piezas en «Listo»** (líneas `LISTO`):

1. Lo que sigue, con cada una.
2. Bajar cada archivo que use la pieza (Artifact `read` con `path` = id) a una carpeta de trabajo **fuera del
   repositorio**, cada uno con su id como nombre.
3. `npm run estudio -- preparar <out_dir>/piezas/<código>.json <carpeta>` → `carrusel.html` o `pieza.json` (con
   `vozClonada: true` si la voz es la clonada: lleva etiqueta de IA).
4. `npm run carrusel -- <carpeta>` o `npm run video -- <carpeta>`: comprueban otra vez las caras y los tiempos.
5. Subir el resultado a Drive (`Editados/CT-<código> <título> (vN)`), poner la carpeta en **Archivo** de la pieza en
   Notion y, en el estudio, `estado: "hecho"`, `drive` con el enlace y `resultado` con las imágenes o el vídeo subidos
   (`[{ asset, tipo: "imagen" | "video" }]`). En un **vídeo con voz**, además, los subtítulos: subir el vídeo al estudio
   (Artifact `asset: true`), `npm run estudio -- devolver <out_dir>/piezas/<código>.json <carpeta> --resultado <id del
   vídeo> --drive <enlace>` y ArtifactData `update` de `piezas/<código>` con `file_path` = `<carpeta>/para-el-estudio.json`
   (y su `if_version`). Así la persona puede corregir palabras y quitar frases en la siguiente vuelta.
6. Lo que se haya cambiado en el estudio respecto a la propuesta de Claude es una opinión: pasa por `aprender`.
