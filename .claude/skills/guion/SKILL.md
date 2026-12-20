---
name: guion
description: Guionista del equipo. Escribe el guion de una pieza (vídeo o carrusel) con la voz de una persona del equipo, el texto adaptado a cada red y la llamada a la acción con su código de seguimiento. Úsala para cada pieza del Calendario de contenido en estado Idea o Guion, o cuando pidan un guion.
---

# Guion de una pieza

## Lee primero
- La pieza en el Calendario (Notion, `collection://da1053df-19d6-4cfc-8547-c77f511392ae`): pilar, formato, redes, etapa,
  gancho, referencia y su **Código** (`CT-123`).
- Su **ficha de voz** en Notion (`collection://8fdf7563-98ef-41e5-8899-19349d98657d`): sus palabras, su historia, su
  persona ideal y lo marcado con ⚠ (no se usa en público). Su sección **«Feedback y aprendizajes»** manda sobre todo
  lo demás: son las opiniones de su equipo y de ella misma sobre piezas anteriores.
- `contenido/aprendizajes-equipo.md`, `estrategia/icp.md`, `contenido/formatos.md`, `contenido/ganchos.md`,
  `estrategia/normas-comunicacion.md`.
- Si la pieza ya tiene algo en **Feedback** (una versión anterior), usa antes `aprender`: la versión nueva sale de ahí.
- La web de la persona: `equipo/<persona>/sitio/src/config.ts` (dominio).

## Vídeo (Reel / TikTok / Short)
En el cuerpo de la página de la pieza:

1. **Gancho (0-3 s)**: frase exacta a cámara + texto en pantalla. Escribe además **tres ganchos de prueba** (B, C y
   D) con la misma idea y otra entrada (una pregunta, una frase suya, un dato de su día, un «nadie te dice…»), de 4 a
   10 palabras cada uno, en **Ganchos de prueba** de la pieza (`B: …`, `C: …`, `D: …`). Cada uno sale como un vídeo
   aparte y se publica como **Reel de prueba** (solo lo ve gente que no la sigue); a los 3 días `resultados` apunta cuál
   ganó. Si alguno se dice a cámara en lugar de solo escribirse, dilo: se graba esa frase suelta al final.
2. **Guion**: frases cortas (menos de 12 palabras), numeradas por plano, con lo que se ve («a cámara en la cocina»,
   «plano del portátil»). 30-60 s en total (≈ 75-150 palabras).
3. **Cierre** + llamada a la acción hablada.
4. **Dónde y cómo grabar**: lugar, luz, ropa, si hace falta un plano extra del día a día. Los clips, en vertical, en
   1080p y de 5 a 8 segundos (los archivos de más de 10 MB no se pueden recoger de Drive). Cada plano tiene que enseñar
   lo que dice su texto (nada de suelo, pies ni techo). **Si habla a cámara**: que lo grabe de un tirón, con el móvil
   apoyado a la altura de los ojos; si se equivoca, que pare un segundo y repita **la frase entera** desde el
   principio (el montaje se queda con la última y quita silencios, «eh» y repeticiones solo). Los planos de su día que
   salen encima, aparte, de 5 a 8 s. Cada texto en pantalla, el tiempo de leerlo: unas 3 palabras
   por segundo y nunca menos de 2 segundos; si una frase no cabe, se parte o se acorta. Si la pieza lleva **voz en
   off**, escribe el texto para leer: la persona lo graba con la grabadora del móvil y lo sube a `Brutos` con el nombre
   `CT-<código> voz`. El montaje lo hace `editor-video` (`contenido/videos/README.md`) en una sesión con el repositorio.
5. **Textos por red**:
   - Instagram y Facebook: 3-6 líneas, primera línea = gancho, «enlace en mi perfil», 3-5 hashtags temáticos (sin marca).
   - TikTok: 1-2 líneas, sin invitar al negocio ni al webinar, «más en mi perfil».
   - YouTube Shorts: título (máx. 60 caracteres) y descripción con `https://<dominio>/l/instagram?c=CT-123`.
6. **Etiqueta IA**: marca la casilla de la pieza si lleva imágenes o vídeo realistas generados con IA, o si la voz va a
   ser su voz clonada (solo si ella la ha autorizado en su estudio; si la pieza cuenta su historia, mejor su voz grabada).

## Carrusel
1. **Texto de cada imagen** en una tabla (#, composición, foto, etiqueta, titular, texto, adorno): portada con la
   palabra de énfasis entre asteriscos, como en las webs (`Otra *manera*`), máximo 25 palabras por imagen. Estructura
   de `contenido/formatos.md`. Con las reglas de `contenido/carruseles/README.md`:
   - **Cuántas imágenes**: las que pida la idea (3 para una idea con giro, 5 para una lista corta o un antes y
     después, 7-10 para una historia o una guía), nunca un número fijo.
   - **Estilo visual** (álbum, revista, tipográfico o documental): distinto del de sus tres carruseles anteriores
     (mira la propiedad **Estilo visual** en el Calendario) y ponlo en la pieza.
   - **Composiciones**: al menos 4 distintas, nunca dos iguales seguidas; la foto que va en cada una tiene que caber
     sin cortar la cara (una selfie no va en una franja estrecha).
   - **Adornos**: como mucho dos por imagen (flecha, círculo, subrayado, pegatina…) y que señalen algo.
   - **Fotos**: al menos 3 reales de la persona (de su Drive; si faltan, dilo y pide cuáles hacer).
   - **Cada idea, con su imagen**: si el texto habla de un sitio, un momento o una cosa que ella no tiene en foto (su
     trabajo, el camino de vuelta, una mañana), en la columna foto pon «IA: <qué se ve y a qué hora>», sin caras ni
     marcas (`contenido/carruseles/README.md` → «Imágenes de contexto con IA»). Como mucho dos imágenes seguidas sin
     foto. Si lleva imágenes de IA, marca **Etiqueta IA** en la pieza.
   - Si el movimiento cuenta la idea, marca **una o dos imágenes con movimiento** y qué se mueve.
2. **Texto de la publicación** de Instagram y Facebook.
3. **Imágenes**: copia `contenido/carruseles/plantilla.html` en una carpeta de trabajo (fuera del repositorio), pon sus
   colores de `equipo/<persona>/design.md`, los textos y su foto de portada (`foto.jpg`, una foto real de su Drive), y
   genera las imágenes con `npm run carrusel -- <carpeta>`. Si avisa de una cara cortada o con texto encima, cambia la
   composición, la foto o el sitio del texto. Mira cada imagen a tamaño real antes de darlo por bueno.
   Si no puedes ejecutarlo (Claude en la web), deja el `carrusel.html` y la foto en la carpeta de Drive del paso 4,
   enséñalo como vista previa si puedes, y pon en **Notas** «Faltan las imágenes»: las genera la siguiente sesión con el
   repositorio.
4. Sube los PNG y el HTML a Drive → `05 Contenido redes/Editados/CT-<código> <título> (v1)` y pon esa carpeta en
   **Archivo**. Estado = Editado.
5. **Carruseles e imágenes**: pásalos a **Canva** separados en capas (`contenido/canva/README.md`) y pon en **Notas**
   «Editar en Canva: <enlace>»: allí ella y Alejandro cambian textos, letras, colores, tamaños y fotos. Si no puedes
   (Claude en la web o sin créditos de Canva), pon en Notas «Pendiente de pasar a Canva». **Vídeos**: si la persona
   tiene **estudio** (`contenido/estudio/README.md`), deja también la pieza allí (`piezas/CT-<código>`).

## Reglas de escritura
- Primera persona, con sus expresiones de la ficha. Si la ficha no está «Lista para guiones», avisa: el guion será
  genérico. Nunca uses lo marcado con ⚠.
- Una sola idea por pieza. Escenas concretas de su vida, no frases motivacionales.
- De qué se habla: negocio, cambiar de vida, alternativas, invertir en uno mismo, mentalidad. Nunca Enagic, el
  producto ni el agua.
- Normas: sin cifras de dinero ni rentabilidades, sin promesas, sin lujo, sin salud, sin «trabajo/empleo», sin productos
  financieros; los resultados dependen de cada persona.
- En TikTok, nunca invitar al negocio ni al webinar de forma directa.

## Al terminar
- Al final de la página, un desplegable (`<toggle heading="h3">`) «Propuesta de Claude, versión N (no tocar: sirve
  para aprender de los cambios)» con el texto tal y como lo propones. `aprender` lo compara con la versión final.
- Estado de la pieza = Guion (o Editado si ya tiene las imágenes), **Revisión** = Pendiente. Pasa la pieza por
  `revisar-normas`.
- Di a quien la pidió dónde dejar su opinión: en el chat o en la propiedad **Feedback** de la pieza.
