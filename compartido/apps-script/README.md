# Embudo de Instagram en una hoja de Google

```
Bio de Instagram → /l/instagram → /cuestionario → hoja "Leads" → email con el webinar → /webinar → WhatsApp
                                                      │                                  │
                                                      └─ aviso a la persona del equipo    └─ "Webinar abierto" y "Quiere hablar"

Primera videollamada → CRM: "Dar acceso al curso" → email con usuario y contraseña → /curso → segunda llamada
```

- **La web** (`/cuestionario`, preguntas en `sitio/src/contenido.json` → `cuestionario`) envía cada lead a `/api/lead`.
  Cada respuesta va a la columna fija de su pregunta (`columna`), aunque se cambie el texto desde el editor.
- **`/api/lead`** (Vercel o Cloudflare) lo reenvía a la URL del script con una clave secreta, junto con los textos
  de los emails de esa web (`contenido.json` → `email`, que se cambian en el editor: `/editar` → Emails).
- **El script** (`Embudo.gs`, dentro de la hoja):
  - guarda una fila por lead, con una columna por pregunta;
  - envía el email del webinar desde el Gmail del dueño de la hoja (o desde otro email suyo: «Enviar desde otro email»);
  - avisa a la persona del equipo;
  - a las 24 h manda un recordatorio a quien no ha abierto el webinar (una sola vez).
  - Los emails van como los de una persona para que lleguen a **Principal** y no a Promociones: texto, un enlace
    (sin botón) y la firma con su nombre, sin imágenes (la foto que ve el lead es la de su cuenta de Gmail). Al lead
    nunca se le habla en masculino ni en femenino.
- **`/webinar?l=<id>`** apunta en la hoja cuándo lo abre, y el formulario del final marca "Quiere hablar".
- **El curso privado** (`/curso`, guía en `estrategia/curso.md`): desde el CRM se da acceso; el script crea la
  contraseña, guarda solo su huella cifrada, envía el email y apunta las lecciones que ve (abajo, «Curso»).

## Instalación (una vez, unos 10 minutos)

1. Abre la hoja (Alejandro: `Landing Kangen Alejandro/Leads webinar Alejandro` en Drive).
2. **Extensiones → Apps Script**. Borra lo que haya en `Código.gs` y pega todo `Embudo.gs`
   (en Drive está también como documento: `Script del embudo (copiar en Apps Script)`).
   Revisa arriba del todo `PERSONAS` (la web de cada persona y, si quiere, otro email para los avisos) y que
   `PERSONA` sea la persona de esta hoja.
3. Guarda (icono del disquete). Arriba, en el desplegable de funciones, elige **instalar** y pulsa **Ejecutar**.
   Google pide permisos (hoja, enviar emails en tu nombre y activadores): tu cuenta → "Configuración avanzada" → "Ir a … (no seguro)" → Permitir.
   Es normal: el script es tuyo y no está verificado por Google.
4. En **Registro de ejecución** sale `CLAVE (cópiala en LEADS_WEBHOOK_SECRET): …`. Guárdala.
   (Si `CLAVE_INICIAL` viene rellena arriba del script, usa esa: ya puede estar puesta en Vercel.)
5. **Implementar → Nueva implementación → Tipo: Aplicación web**.
   Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**. Implementar y copia la **URL de la aplicación web**
   (termina en `/exec`).
6. Variables de entorno de la web:
   - Vercel (proyecto `kangen`) → Settings → Environment Variables: `LEADS_WEBHOOK_URL` = la URL del paso 5,
     `LEADS_WEBHOOK_SECRET` = la clave del paso 4. Volver a desplegar.
   - Cloudflare (Worker `kangen-team`) → Settings → Variables and Secrets: las mismas dos, como *Secret*.
7. Prueba: en Apps Script ejecuta **probar**. Te llega a ti el email del webinar y el aviso, y aparece una fila de prueba.
   Bórrala después.

**Si cambias el código del script:** Implementar → Gestionar implementaciones → editar (lápiz) → Versión: *Nueva versión*.
Así la URL no cambia.

## Emails: los monta la web, el script solo los envía

Los tres emails del embudo (webinar, recordatorio de 24 h y acceso al curso) los monta la web: textos de su
`contenido.json` → `email` (se cambian en el editor, `/editar` → Emails, con vista previa igual a lo que llega) y diseño
de `compartido/src/email.ts`. **Para cambiar un email no hace falta volver a pegar el script**: se cambia la web y,
en cuanto se publica, la hoja envía el nuevo.

- `GET <web>/api/emails` (`compartido/api/emails.ts`) da los tres ya montados (asunto, HTML y texto sin formato) con
  huecos: `{{nombre}}`, `{{enlace}}` y, en el del curso, `{{usuario}}` y `{{contrasena}}`. Solo lleva lo que reciben
  los leads.
- El script los pide cada vez que envía uno (`plantillasWeb`), rellena los huecos (escapados en el HTML) y guarda una
  copia (propiedad `PLANTILLAS_<web>`). Si la web no contesta, usa esa copia; si no tiene ninguna, su diseño de reserva
  (`enviarPlantilla`, con los textos que manda `/api/lead` o los de `EMAIL_POR_DEFECTO`).
- En los textos: `{nombre}` = el nombre de la persona, `**texto**` = negrita. Todo se escapa: no se puede meter HTML.
- Volver a pegar el script solo hace falta cuando cambia lo que hace la hoja (columnas, CRM, recordatorios…), no los
  emails.

**Para activarlo en una hoja que ya funciona** (una sola vez): pega el `Embudo.gs` nuevo, guarda y ejecuta **probar**.
Google pide un permiso nuevo («Conectarse a un servicio externo», para leer los emails de la web): Permitir. Después
publica una versión nueva (Implementar → Gestionar implementaciones → lápiz → Nueva versión). Hasta entonces, la hoja
sigue enviando sus emails de siempre.

## Curso privado

- **Dar acceso**: en el CRM, la tarjeta del lead (de *WhatsApp* en adelante) tiene **Dar acceso al curso**. Se toca dos
  veces (la segunda confirma). El script:
  - crea una contraseña fácil de escribir (`kmp7-x9ra`) y guarda en la hoja solo su huella cifrada (`Curso clave`);
  - envía desde tu Gmail el email **Acceso al curso** (se cambia en el editor: `/editar` → Emails → Acceso al curso),
    con su usuario (su email), la contraseña y el botón a `/curso`;
  - mueve el lead a **Curso** y te enseña en la tarjeta, una sola vez, el usuario y la contraseña, con el botón
    **Mandárselo por WhatsApp**. Si el email no sale, no guarda nada.
- **Reenviar acceso al curso** crea una contraseña nueva; la anterior deja de valer.
- **Lo que apunta solo**: `Curso visto` (última visita), `Curso %`, `Curso última` (la última lección que ha visto),
  `Curso progreso` (las lecciones vistas), `Curso terminado` y `Curso WhatsApp`. En el CRM se ve en la tarjeta
  (*Curso 26 %*, una barra y *Va por: …*) y arriba, en *En el curso* y *Curso terminado*.
- **Al terminar el curso** o al pulsar el botón del final, pasa solo a **Segunda llamada** y te avisa por email.
- **Para activarlo en una hoja que ya funciona**: pega el `Embudo.gs` y el `CRM.html` nuevos, guarda y publica una
  versión nueva (Implementar → Gestionar implementaciones → lápiz → Versión: *Nueva versión* → Implementar). No pide
  permisos nuevos. Las columnas nuevas y la etapa *Curso* aparecen solas la primera vez que se usan.
- Mientras una hoja no se actualice, `/curso` dice que ahora no se puede entrar: nunca crea leads ni envía emails por
  error.

## Otra persona del equipo (ejemplos: Gemma y Helena)

Cada persona tiene **su propia hoja, su script y su CRM**; el código es el mismo para todas.

1. **Su web**: `npm run nueva-persona -- "<Nombre>" <proyecto>.vercel.app` (o, si ya tiene carpeta, la de
   `plantilla/sitio`). Es la misma web y el mismo embudo para todo el equipo (`compartido/src/embudo`: Instagram,
   cuestionario, webinar y emails), con su editor. En su `contenido.json` cambia solo lo suyo: `colores`
   (por papel: fondo, superficie, líneas, texto, acento, estructura…), `email.colores`, `general.marca`, `fotos`,
   la firma del email y su nombre en los textos. Su WhatsApp y el vídeo del webinar van en `enlaces` (o desde su editor).
   No cambies las preguntas ni su `columna`: así todas las hojas tienen las mismas columnas.
2. **Su entrada en `PERSONAS`** (arriba de `Embudo.gs`): nombre, web y colores de su web (los de
   `email.colores` de su `contenido.json`; solo se usan si la web no manda los suyos).
3. **Su hoja**: `Leads webinar <Nombre>` en su carpeta de Drive. Sigue la instalación de arriba con estos cambios:
   - en el script, `const PERSONA = '<su clave>';` (p. ej. `'gemma'`);
   - **mejor que lo instale ella con su cuenta de Google**: los emails salen de su Gmail y las respuestas y avisos le
     llegan a ella. Si lo instala otra persona, los emails salen del Gmail de quien instala (con el nombre de ella):
     pon entonces su email en `aviso` y en `responder` de su entrada en `PERSONAS`.
4. **Su proyecto de Vercel**, con *Root Directory* `equipo/<persona>/sitio` y las dos variables
   (`LEADS_WEBHOOK_URL` y `LEADS_WEBHOOK_SECRET`) de **su** script.

## CRM (ver y gestionar los leads)

`CRM.html` es un tablero privado, en horizontal, con una columna por etapa:

**Nuevo lead → Recontactado → Vio el vídeo → WhatsApp → Videollamada → Curso → Segunda llamada → Compra → Onboarding**
(y Descartado).

- **Lo que mueve el script solo, siempre hacia delante:**
  - al enviar el recordatorio: Nuevo lead → Recontactado;
  - al ver el 80 % del webinar: → Vio el vídeo;
  - al pulsar WhatsApp: → WhatsApp;
  - al dar acceso al curso: → Curso;
  - al terminar el curso o pedir hablar desde él: → Segunda llamada.
- **Lo demás lo mueves tú:** arrastrando la tarjeta en el ordenador, o con el desplegable en el móvil.
- **Cada tarjeta** lleva teléfono, email e Instagram; las señales (vídeo abierto o visto, recordatorio, WhatsApp pulsado, curso); botones de WhatsApp, email y acceso al curso; sus respuestas, y notas que se guardan solas.
- **Hoja y CRM son lo mismo.** El CRM lee la hoja en directo (se refresca cada minuto) y solo escribe Estado y Notas
  (y, con «Dar acceso al curso», las columnas del curso).
  - En la hoja, el menú **Leads → Abrir CRM** abre el tablero.
  - La columna Estado tiene un desplegable con las mismas etapas, así que da igual cambiarlo en un sitio o en el otro.
  - **Leads → Preparar la hoja** vuelve a poner el desplegable si se pierde.

1. En Apps Script: **+ → HTML**, nómbralo `CRM` (sin .html) y pega `CRM.html`.
2. Guarda y publica una versión nueva: **Implementar → Gestionar implementaciones → lápiz → Versión: Nueva versión → Implementar**.
   La URL no cambia.
3. Ejecuta **enlaceCrm**: el registro muestra el enlace privado (`…/exec?crm=CLAVE`). Si lo ejecutas desde el editor, Google solo
   da la URL de pruebas (`/dev`); entonces el enlace es la URL de la aplicación web (la que termina en `/exec`) + `?crm=CLAVE`.
   También se abre desde la hoja: menú **Leads → Abrir CRM**. Guárdalo en favoritos o en la pantalla de inicio del móvil y
   **no lo compartas** fuera del equipo: con él se ven todos los leads.
   El archivo se llama `CRM` (también vale `crm`).

La URL sin `?crm=` (`…/exec`) abre el CRM con una pantalla que pide la clave y la recuerda en ese navegador ("Salir" la borra).
Es la que va en paneles compartidos, como "Webs del equipo": sin la clave no se ve ningún lead.

## Uso diario

- Columna **Estado**: mejor desde el CRM. Con `Descartado` no recibe el recordatorio.
- **Notas**: lo que hables con cada persona.
- Para tenerla en Excel: Archivo → Descargar → Microsoft Excel.

## Límites

- Una cuenta de Gmail normal envía unos **100 emails al día** desde scripts (Google Workspace: 1.500). Cada lead gasta 2
  (su email y tu aviso) más el recordatorio; el curso, 1 por acceso y hasta 2 avisos. Si se queda corto, pasa a una cuenta de Workspace o a un servicio de email.
- Los emails salen de tu Gmail, con tu nombre. Para que salgan de otro email sin mover la hoja, mira abajo
  «Enviar desde otro email».

## Enviar desde otro email (ejemplo: Gemma, de su Gmail antiguo a bygemmaona@gmail.com)

La hoja y el script se quedan en la cuenta que los instaló: no cambian la URL del script ni las variables de Vercel.
El email nuevo se añade como alias de ese Gmail y el script envía desde él.

1. **En `PERSONAS`** (arriba de `Embudo.gs`), en su entrada: `remitente`, `responder` y `aviso` = el email nuevo.
2. **Alias en Gmail**, con la cuenta dueña de la hoja: Gmail → ⚙️ → **Ver todos los ajustes** → **Cuentas e
   importación** → «Enviar como» → **Añadir otra dirección de correo electrónico**. Nombre: el suyo. Email: el nuevo.
   Deja marcado «Tratar como un alias» → **Siguiente paso** → **Enviar verificación**. En el email nuevo llega un
   código o un enlace: ábrelo para confirmarlo.
3. **Script**: Extensiones → Apps Script. Pega el `Embudo.gs` nuevo y guarda. **Antes de publicar**, elige
   **probarRemitente** y pulsa **Ejecutar**. Google pide un permiso nuevo («Ver, redactar, enviar y eliminar
   permanentemente todo tu correo de Gmail», el que da `GmailApp` para enviar desde un alias): Permitir. El registro dice
   desde qué email salen y llega un email de prueba a las dos cuentas.
4. **Publica** la versión nueva: Implementar → Gestionar implementaciones → lápiz → Versión: *Nueva versión* →
   Implementar. Hasta este paso, la web sigue usando la versión anterior: no se pierde ningún lead.

Mientras el alias no esté confirmado, los emails salen de la cuenta dueña de la hoja (como siempre), con las respuestas
dirigidas al email nuevo, y el registro de ejecuciones lo avisa. Para el resto del equipo no cambia nada mientras su
`remitente` esté vacío, pero al pegar este `Embudo.gs` Google pide una vez ese permiso nuevo: ejecuta **probar** antes de
publicar la versión.
