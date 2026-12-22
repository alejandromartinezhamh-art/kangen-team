# Cómo replicar el sistema

Guía para incorporar a una persona nueva al equipo y para montar este mismo sistema (web + landings + contenido + anuncios) con otro grupo.

Todo lo que se usa está en la carpeta **Templates** de Drive (`Kangen PRO TEAM/Templates`) y en `estrategia/plantillas/` del repositorio.

## Qué hay en Templates

| Archivo | Para qué sirve |
|---|---|
| 00 Cómo replicar el sistema | Esta guía |
| 01 Cuestionario historia y avatar (plantilla) | El cuestionario en blanco que rellena cada persona nueva |
| 02 Mensajes de WhatsApp | Textos listos para copiar: bienvenida, envío del cuestionario, recordatorio, editor, acceso al curso, su Claude |
| 03 Checklist persona nueva | Lista de pasos para no olvidar nada |
| 04 Crear cuentas de redes | Paso a paso para abrir Instagram, Facebook, Meta Business, TikTok y YouTube |
| Landing Kangen NOMBRE (estructura de carpetas) | Las 8 subcarpetas que tiene que tener cada persona en Drive |

## El sistema en 5 fases

1. **Alta**: carpeta en Drive y carpeta en el repositorio.
2. **Material**: la persona rellena el cuestionario y sube fotos y vídeos.
3. **Estrategia**: con el cuestionario se definen su avatar, su enfoque (madre/padre, autónomo, sostenibilidad…) y su mensaje.
4. **Web y landings**: brief, diseño, textos y publicación.
5. **Contenido y anuncios**: guiones e ideas sacadas de su historia, siempre llevando a su landing.

Regla de oro: **solo se avanza con lo que la persona entrega.** Si no hay cuestionario, no hay web.

## Fase 1 · Alta de una persona nueva

### En Drive
1. Dentro de `Kangen PRO TEAM`, crea la carpeta `Landing Kangen <Nombre>`.
2. Crea dentro las 8 subcarpetas (copia los nombres de la carpeta de estructura de Templates):
   `01 Fotos originales`, `02 Fotos seleccionadas web`, `03 Vídeos`, `04 Logo y marca`, `05 Contenido redes`, `06 Anuncios`, `07 Textos`, `08 Design`.
3. Haz una copia de `01 Cuestionario historia y avatar (plantilla)` (clic derecho → Hacer una copia), muévela a su carpeta y renómbrala `Cuestionario historia y avatar - <Nombre>`.
4. Comparte la carpeta con la persona como **Editor**.

### En el repositorio
1. `npm run nueva-persona -- "<Nombre>" <proyecto>.vercel.app`: crea `equipo/<nombre>/` a partir de `plantilla/`, con su web (embudo y editor) lista para personalizar.
2. Pon en `equipo/<nombre>/README.md` el enlace a su carpeta de Drive.

### Mensaje
Envía el **mensaje de bienvenida** de `02 Mensajes de WhatsApp`.

## Fase 2 · Material

- La persona rellena el cuestionario: lo mejor es por audio y transcrito, 60-90 minutos.
- Sube fotos a `01 Fotos originales` y vídeos a `03 Vídeos`.
- No se persigue a nadie: un único recordatorio a la semana (mensaje de recordatorio) y ya está.

## Fase 3 · Estrategia (con el cuestionario relleno)

Del cuestionario se saca:

| Bloque del cuestionario | Qué se define |
|---|---|
| 0 · Enfoque | Su nicho o "puerta de entrada" |
| 2 · El dolor + 7 · Persona ideal | El avatar: a quién le habla, con sus frases literales |
| 3-4 · Descubrimiento y camino | Su historia (camino del héroe) |
| 5 · Método | Sección "Cómo trabajamos" |
| 6 · Resultados | Antes / después (nunca cifras de dinero) |
| 8 · Objeciones | Preguntas frecuentes y textos junto al formulario |
| 9 · Voz | Tono de los textos |
| 12 · Cierre | Titular y llamada a la acción |

Resultado: `equipo/<nombre>/brief.md` completo (solo lo que saldrá en la web: el repositorio es público) y su **ficha de
voz** en Notion → CONTENIDO Y ANUNCIOS → Fichas de voz (su historia completa, privada).

## Fase 4 · Web y landings

1. `brief.md` completo → `design.md` (colores, tipografías, estilo, a partir de sus referencias).
2. Fotos elegidas a `02 Fotos seleccionadas web` y optimizadas a `assets/` del repositorio (JPG/WebP, máx. 2000 px, < 500 KB).
3. `npm run nueva-persona -- "<Nombre>" <proyecto>.vercel.app` ya le deja la web completa con el embudo y el editor: las páginas son las mismas para todo el equipo (`compartido/src/embudo`) y no se copian ni se tocan por persona.
4. Lo suyo va en `equipo/<nombre>/sitio/`: textos, colores, letras, fotos, enlaces y emails en `src/contenido.json` (nunca escritos en el código: así se pueden editar); nombre, dominio, email e Instagram en `src/config.ts`; su titular, NIF y domicilio no se escriben en el repositorio (es público): van en su proyecto de Vercel como `VITE_LEGAL_TITULAR`, `VITE_LEGAL_NIF` y `VITE_LEGAL_DOMICILIO` (ejemplo: `equipo/gemma/sitio/src/config.ts`). Los textos legales (`/legal`, `/privacidad`, `/cookies`) son los mismos para todo el equipo (`compartido/src/Legal.tsx`), y una landing suelta usa esas mismas rutas y textos; colores de partida en `src/index.css` y el color de fondo en `index.html` (theme-color); fotos `foto.jpg` (retrato) y `foto-email.jpg` (cuadrada, para la firma) en `public/`.
5. Publicar en Vercel (ver README del repositorio): un proyecto por persona, Root Directory `equipo/<nombre>/sitio`. El nombre del proyecto y el dominio, con su nombre y sin la marca (p. ej. `gemma-ona.vercel.app`). Su web principal (`/`) se publica cuando los textos están revisados con las normas (`webPublicada` en `src/App.tsx`); hasta entonces la raíz lleva a `/l/instagram`. Si la persona tiene una landing propia diseñada aparte (como Gemma), se publica en su propio proyecto de Vercel, fuera del repositorio, y un `middleware.js` en su `sitio/` la sirve en `/` y `/l/instagram` (ver `equipo/gemma/README.md`); el formulario envía a `/api/lead` con su persona, igual que el cuestionario. Si esa landing también se comparte con su propia dirección, lleva una copia de `api/lead.js` y su proyecto necesita `LEADS_WEBHOOK_URL`, `LEADS_WEBHOOK_SECRET` y `CONTENIDO_WEB` (la web de la persona, p. ej. `https://gemma-ona.vercel.app`): sin esta última, el email sale sin su firma ni su foto actuales. Activa también *Analytics → Enable* en el proyecto para ver las visitas (sin cookies).
6. **Editor visual**: en su proyecto de Vercel, `EDITOR_GITHUB_TOKEN` (el token del equipo) y `EDITOR_CLAVE` (una contraseña para ella). Envíale el mensaje *Tu editor* de `02 Mensajes de WhatsApp` con `https://<su-web>/editar` y la contraseña. Desde ahí cambia ella sola textos, colores, letras, fotos, el vídeo y los emails, y publica. Detalle en el README del repositorio ("Editor visual").
7. **Embudo de Instagram**: bio → `/l/instagram` (un solo botón) → `/cuestionario` (preguntas en `src/contenido.json`, cada una con su columna fija en la hoja) → email con el webinar → `/webinar` (su WhatsApp, número y botón, solo sale cuando ha visto el 80 % del vídeo; sin vídeo no sale y se contesta al email). Los leads se guardan en una hoja de Google de su carpeta de Drive, con el script de `compartido/apps-script/`, y se gestionan en su CRM. Para montarlo: `compartido/apps-script/README.md` → "Otra persona del equipo" (ejemplos hechos: Gemma y Helena).
   - Necesitas de ella: una foto para la página de Instagram y la firma del email, su WhatsApp y el vídeo del webinar (estos los puede poner o cambiar ella desde su editor).
   - El vídeo del webinar va en **Mux** (plan gratuito, sin tarjeta: hasta 10 vídeos y 100.000 minutos vistos al mes; una sola cuenta del equipo basta). Se sube en <https://dashboard.mux.com> → **Video → Assets** → botón de subir vídeo (se arrastra el archivo; reproducción *Public*), se copia su **Playback ID** y se pega en su editor → Vídeo del webinar (vale el ID solo o `https://stream.mux.com/<ID>.m3u8`). En su web se ve entero, tal cual se grabó, con nuestro reproductor: sin logos, sin botón de descarga, sin vídeos sugeridos y con la calidad adaptada a la conexión. El % visto y el botón de WhatsApp funcionan igual. (YouTube «Oculto» y un .mp4 también funcionan, pero usamos Mux.)
   - Los textos del email del webinar y del recordatorio se cambian en su editor (`/editar` → Emails).
   - Mejor que instale el script con su propia cuenta de Google: así los emails salen de su Gmail y las respuestas le llegan a ella.
   - Si después estrena un email solo para el proyecto, no hace falta mover la hoja: se añade como alias «Enviar como» en el Gmail dueño de la hoja y se pone en `remitente`, `responder` y `aviso` de su entrada en `PERSONAS` (`compartido/apps-script/README.md` → «Enviar desde otro email»).
8. **Curso privado** (`/curso`, guía en `estrategia/curso.md`): después de la primera videollamada, desde su CRM le da al lead
   acceso a un curso corto donde se explica el negocio en detalle (el modelo, la empresa, los números y el día a día). En su CRM
   ve el % que lleva cada uno y, al terminarlo, el lead pasa a «Segunda llamada» (el botón del final la pide por WhatsApp). Las lecciones son comunes a todo el equipo (`compartido/curso/curso.json`); lo suyo es su
   bienvenida: un vídeo de 3 minutos (su editor → Diseño → Enlaces) y sus textos (editor → Curso). El acceso, la contraseña,
   el email y el progreso los lleva el script de su hoja (`compartido/apps-script/README.md` → "Curso privado").

Estructura de la landing (en este orden):
1. Titular con el dolor de su avatar (sus palabras).
2. "¿Te pasa esto?": 3-5 frases de su día a día de antes.
3. Mi historia: antes → momento de quiebre → descubrimiento → camino.
4. Cómo trabajamos: 3-5 pasos, tiempo real, acompañamiento.
5. Qué ha cambiado: antes / después en tiempo, familia y confianza.
6. Preguntas frecuentes: las 4 grandes objeciones respondidas.
7. Formulario: "¿Quieres saber cómo trabajamos? Lo hablamos sin compromiso."

## Fase 5 · Contenido y anuncios

Todo está en `estrategia/marketing.md` (la estrategia) y `contenido/README.md` (el día a día). Para una persona nueva:

1. **Su historia y su voz**: rellena su cuestionario de historia y avatar en Drive (o hace la entrevista con Claude:
   «entrevístame para mi historia», que es el mismo cuestionario en conversación). El agente `entrevista-historia` lo
   pasa a su **ficha de voz** en Notion → CONTENIDO Y ANUNCIOS → Fichas de voz. Mínimo para empezar a publicar: bloques
   0, 1, 2, 7 y 9 («Lista para guiones»). Nada de esto va al repositorio, que es público.
2. **Sus cuentas de redes**: con `04 Crear cuentas de redes` (Instagram profesional de creador, página de Facebook,
   portfolio comercial de Meta con su cuenta publicitaria, TikTok y canal de YouTube).
3. **Drive**: dentro de `05 Contenido redes`, las carpetas `Brutos`, `Editados` y `Publicados`.
4. **Notion → CONTENIDO Y ANUNCIOS**: añadir su nombre a la opción «Persona» si no está, crear su fila en Fichas de voz
   con el enlace a su cuestionario, y filtrar el calendario por ella. Invitarla con permiso de editar el Calendario, el
   Radar y «Propuestas para todo el equipo», y de las Fichas de voz **solo la suya** (lleva su historia personal).
5. **Su Claude**: cada persona tiene su propio Claude Pro con su Gmail (lo paga ella; no hay plan Team porque pide un
   email de empresa). Se le comparte la carpeta de Drive «Agentes de Claude» y ella sube los zip en Claude → Ajustes →
   Capacidades → Skills, conecta Notion y Google Drive, y trabaja su contenido sin depender de nadie (mensaje 8 de
   `02 Mensajes de WhatsApp`). Su estudio y su estrategia se le comparten invitando a su Gmail («Invite people by email»).
   Todo lo suyo, en **una sola guía**: «<Nombre> · Empieza aquí (paso a paso)», un Google Doc en su carpeta de Drive
   (como el de Gemma) que no da nada por sabido: qué es cada cosa, los pasos de la primera vez con el botón exacto,
   las instrucciones de su proyecto «Mi contenido» para copiar y pegar, su semana, **todos los textos para pedirle
   cada cosa a su Claude** y sus enlaces (mensaje 8b). A ese proyecto añade desde Drive su **«Kit de Claude ·
   <Nombre>»**: un documento con todo lo que su Claude necesita saber (sus enlaces, su estrategia, cómo crear y cambiar
   sus piezas en Notion, las normas, el diseño y los agentes), para que trabaje su contenido sin depender de nadie.
   Los dos salen de `npm run kit-claude`.
   **Nunca** le des acceso a GitHub ni a Vercel: así nadie puede tocar el código. Detalle en `contenido/agentes-web/README.md`.
6. **Su estrategia y sus 100 días** (una vez, cuando su ficha está «Lista para guiones»): «prepara la estrategia y los
   100 días de <nombre>» (agente `estrategia-100-dias`, método en `estrategia/perfil-y-100-dias.md`). Sale: la idea de
   su perfil, su presentación, lo fijado y las destacadas de cada red; 100 piezas ordenadas por fases en el Calendario
   (propiedades **Día** y **Fase**, vista «<Nombre> · 100 días»); y en su Drive, «<Nombre> · Empezamos: tu perfil y tu
   primera grabación». Se le manda con el mensaje 9 de `02 Mensajes de WhatsApp`. No se empieza a publicar sin los 14
   primeros días preparados.
7. **Su semana**: el lunes, «prepara el plan de la semana de <nombre>» (agentes investigador, estratega, guionista y
   revisor): toma las 7 piezas siguientes de su plan. Graba en una sesión de 30 a 60 minutos y aprueba las piezas en
   Notion. Nada se publica sin su aprobación. Los carruseles salen de `contenido/carruseles/plantilla.html` con sus
   colores, en uno de sus cuatro estilos y con tantas imágenes como pida la idea, cada idea con su imagen (si no tiene
   la foto, una imagen de contexto hecha con IA, sin caras y con su sello) (`npm run carrusel`, que encuadra
   las fotos según las caras; las imágenes con movimiento, con `npm run carrusel-animado`). Los vídeos se montan con
   `npm run video` a partir de lo que sube a `Brutos` (`contenido/videos/README.md`), de tres tipos: **a cámara** (graba
   de una vez y, si se equivoca, repite la frase entera: el recorte quita los silencios, las muletillas y la toma
   mala), **su voz sobre sus clips** o **textos sobre sus clips y fotos**. Cada Reel lleva tres ganchos de prueba
   además del principal: salen cuatro versiones, la principal se publica y las otras tres como **Reels de prueba**
   de Instagram; a los tres días, el gancho ganador se apunta en la pieza. Los Reels animados (solo texto en
   movimiento sobre dos fotos suyas, sin grabar nada) salen de `contenido/videos/plantilla-reel-animado.html` con
   `npm run carrusel-animado`.
   **Sus carruseles, en Canva** (`contenido/canva/README.md`): Claude pasa cada carrusel a Canva separado en capas, en
   su carpeta de «Kangen · Carruseles» (compartida con su Gmail, «Puede editar»; con la cuenta gratis de Canva basta),
   y allí ella cambia todo (textos, letras, colores, tamaños, recortes y fotos) desde el ordenador o la app, y lo
   aprueba en Notion. **Su estudio** (`contenido/estudio/README.md`): una página en Claude solo suya, con su galería
   de fotos y clips (las sube desde el móvil o las trae de su Google Drive con «Traer de Google Drive»), donde monta sus
   vídeos con su nota de voz o con **su voz clonada** (sube una vez una
   grabación suya y da su permiso en «Mi voz»; cada vídeo así lleva la etiqueta de IA): planos, textos, velocidad,
   dónde empieza y acaba la voz, quitar pausas y frases, corregir subtítulos y el color, la caja y el tamaño de las
   letras, arrastrar el gancho, los textos y los subtítulos adonde quiera (avisa si tapan una cara o quedan bajo los
   botones de la red) y cambiar cada texto como quiera (letra, tamaño, giro, ancho, colores, caja, contorno y sombra),
   viéndolo y oyéndolo tal cual saldrá. Cuando pulsa «Listo», Claude lo genera con las herramientas de siempre y le deja el
   resultado y los subtítulos para la siguiente vuelta. Se crea al empezar su contenido y se comparte con ella como
   Editor.
8. **Cada opinión mejora el sistema**: lo que le guste o no de una pieza (a ella o a quien la revise) se escribe en el
   chat o en la propiedad **Feedback** de la pieza. El agente `aprender` lo convierte en reglas de su ficha de voz
   (sección «Feedback y aprendizajes») y rehace las piezas pendientes; al publicar, aprende también de los cambios de
   la versión final.
9. **Seguimiento**: cada pieza tiene un código (`CT-123`) que va en los enlaces (`/l/instagram?c=CT-123`) y llega a su
   hoja de leads.
   **Sus números, cada domingo** (10 minutos): copia de Instagram el alcance, los envíos, los guardados, las visitas
   al perfil, los clics en el enlace y el tiempo medio visto de cada pieza publicada en la vista «Números por copiar»
   del Calendario. El agente `resultados` marca cada pieza como Ganadora, Normal o Floja con su siguiente paso y lo
   que se aprende; el tablero «Resultados» las pone una al lado de la otra y el plan de la semana siguiente sale de ahí.
10. **Anuncios**: solo con piezas que ya traen leads cualificados, desde su propia cuenta publicitaria. Hablan de
   negocio, de cambiar de vida, de alternativas y de invertir en uno mismo; nunca de Enagic, del producto ni del agua.

## Normas (siempre)

- Se habla de negocio, de cambiar de vida, de alternativas y de invertir en uno mismo, **nunca del producto, del agua
  ni de Enagic** (eso llega en el webinar o en la conversación). A quién: `estrategia/icp.md`.
- **Nada de cifras de ingresos**, promesas económicas, lujo como gancho ni afirmaciones de salud.
- No usar la marca en dominios, nombres de página, logos ni anuncios sin autorización.
- No presentarlo como oferta de empleo.
- Siempre en primera persona, dejando claro que los resultados dependen de cada persona.
- Enagic (web, webinar, conversación): nada de salud (tampoco en testimonios) ni ingresos. El contenido de producto, si
  alguien lo hace, va aparte, nunca en anuncios ni en TikTok, y con el material aprobado por Enagic.
- Inversión: solo en uno mismo; nunca productos financieros ni rentabilidades.
- TikTok prohíbe anunciar el multinivel y limita ese contenido: allí, nunca invitar al negocio ni al webinar.
- El repositorio es público: historias, cuestionarios, datos de leads y claves, solo en Drive, Notion y Vercel.
- Contenido realista generado con IA: con la etiqueta de IA de cada red.

Detalle completo en `estrategia/mensaje.md` y `estrategia/normas-comunicacion.md`.

## Replicar el sistema con otro equipo

1. Duplica el repositorio (o crea uno nuevo desde él) y vacía `equipo/`.
2. Revisa `estrategia/mensaje.md` y `estrategia/normas-comunicacion.md` para el nuevo equipo.
3. En Drive, crea la carpeta raíz del equipo y copia dentro la carpeta `Templates` entera.
4. Da de alta a cada persona con la Fase 1.
