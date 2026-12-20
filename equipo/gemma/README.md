# Gemma

| | |
|---|---|
| **Estado** | ⬜ Brief · ✅ Diseño · ✅ Textos (los del equipo; falta «Mi historia») · ⬜ Datos legales · ✅ Publicada (embudo de Instagram) |
| **Carpeta de Drive** | https://drive.google.com/drive/folders/1hf_YZ7pFez8MJbFQJZVnm1R2ucPW5t4U |
| **Web publicada** | https://gemma-ona.vercel.app (editor: `/editar`) |
| **Proyecto Vercel** | `gemma-ona` (Root Directory: `equipo/gemma/sitio`) |
| **Landing del webinar** | https://gemma-ona-landing.vercel.app (proyecto `gemma-ona-landing`; HTML suelto que no está en el repositorio porque lleva sus datos legales: rutas y textos legales iguales que `compartido/src/Legal.tsx`). Es la entrada del embudo: su formulario sustituye al cuestionario (`gemma-ona.vercel.app/cuestionario` redirige aquí), guarda el lead en la hoja y lleva al webinar. Su `api/lead.js` es una copia de `api/lead.js` de la raíz: tras `npm run generar-api`, vuelve a publicarla. Necesita las variables `LEADS_WEBHOOK_URL`, `LEADS_WEBHOOK_SECRET` y `CONTENIDO_WEB=https://gemma-ona.vercel.app` (sin esta última, el email sale con la firma y la foto antiguas que guardó la hoja) |
| **Email del proyecto** | bygemmaona@gmail.com (alias «Enviar como» del Gmail dueño de su hoja; `remitente` en `PERSONAS`) |
| **Dominio** | PENDIENTE |

## Qué hay aquí

| Archivo / carpeta | Contenido |
|---|---|
| `brief.md` | Quién es, historia, público, referencias, contacto y datos legales |
| `design.md` | Sistema de diseño completo (colores, tipografía, componentes, tokens) |
| `assets/` | Fotos y logo **ya elegidos y optimizados** para la web. Los originales viven en Drive |
| `referencias/` | Capturas de webs y perfiles de referencia |
| `contenido/` | Guiones e ideas de publicaciones |
| `anuncios/` | Una ficha por campaña |
| `sitio/` | La web (`/`) y sus landings (`/l/<campaña>`) |
