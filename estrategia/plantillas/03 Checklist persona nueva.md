# Checklist · persona nueva

Nombre: ______________________ Fecha de alta: ____________

## Alta
- [ ] Carpeta `Landing Kangen <Nombre>` creada en Drive con las 8 subcarpetas
- [ ] Copia del cuestionario en su carpeta, renombrada con su nombre
- [ ] Carpeta compartida con la persona como Editor
- [ ] `npm run nueva-persona -- "<Nombre>" <proyecto>.vercel.app` ejecutado en el repositorio (crea su web con el embudo y el editor)
- [ ] Enlace de Drive puesto en `equipo/<nombre>/README.md`
- [ ] Mensaje de bienvenida enviado
- [ ] Pestaña con su nombre en «Pendientes del equipo» (documento de Claude, enlazado arriba en Notion → PAGINAS WEB), con todo lo que le toca hacer

## Material (lo entrega la persona)
- [ ] Cuestionario relleno
- [ ] Fotos en `01 Fotos originales`
- [ ] Vídeos en `03 Vídeos` (opcional)
- [ ] Referencias de webs o perfiles que le gustan

## Estrategia
- [ ] Enfoque elegido: ______________________
- [ ] Avatar definido (a partir del ICP del equipo, `estrategia/icp.md`)
- [ ] `brief.md` completo (solo lo que saldrá en la web)
- [ ] Ficha de voz en Notion «Lista para guiones» (bloques 0, 1, 2, 7 y 9 del cuestionario)

## Web
- [ ] `design.md` definido
- [ ] Fotos seleccionadas y optimizadas en `assets/`
- [ ] Colores de su `design.md` en `sitio/src/index.css`, `contenido.json` (colores y email → colores) y `index.html` (theme-color)
- [ ] Fotos `foto.jpg` y `foto-email.jpg` en `sitio/public/`
- [ ] Textos en `contenido.json` (su nombre, su historia, «claro/clara»…) y su email e Instagram en `config.ts`
- [ ] Datos legales (titular, NIF, domicilio) en su proyecto de Vercel: `VITE_LEGAL_TITULAR`, `VITE_LEGAL_NIF`, `VITE_LEGAL_DOMICILIO` (nunca en el repositorio)
- [ ] Revisada con las normas de comunicación (y `webPublicada` en `App.tsx` para publicar su web principal)
- [ ] Primera versión enviada a la persona
- [ ] Cambios aplicados y publicada
- [ ] Editor activado: `EDITOR_GITHUB_TOKEN` y `EDITOR_CLAVE` en su proyecto de Vercel
- [ ] Analítica de visitas activada en su proyecto de Vercel (*Analytics → Enable*)
- [ ] Mensaje *Tu editor* enviado con su enlace `/editar` y la contraseña
- [ ] Dominio / enlace en su bio de redes

## Embudo de Instagram (opcional)
- [ ] Foto para la página de Instagram y la firma del email, y su WhatsApp
- [ ] Su entrada en `PERSONAS` del script (`compartido/apps-script/Embudo.gs`)
- [ ] Hoja `Leads webinar <Nombre>` en su carpeta y script instalado, mejor desde su cuenta de Google
- [ ] Proyecto de Vercel con `LEADS_WEBHOOK_URL` y `LEADS_WEBHOOK_SECRET` de su script
- [ ] Prueba de punta a punta: cuestionario → fila en la hoja → email → CRM
- [ ] Emails revisados con ella en su editor (`/editar` → Emails)
- [ ] Vídeo del webinar subido a Mux y puesto y enlace `/l/instagram` en su bio
- [ ] Su web, hoja y CRM en el panel "Webs del equipo" y en Notion
- [ ] Curso (`estrategia/curso.md`): su vídeo de bienvenida (3 min) en su editor (Diseño → Enlaces), sus textos revisados
      (editor → Curso y Emails → Acceso al curso) y una prueba: el lead de **probar** movido a *WhatsApp* en su CRM,
      «Dar acceso al curso» y entrar en `/curso` con el email que le llega

## Contenido y anuncios (ver `contenido/README.md`)
- [ ] Ficha de voz en Notion → Fichas de voz, con el enlace a su cuestionario y «Lista para guiones»
- [ ] Cuentas creadas con `04 Crear cuentas de redes` (Instagram de creador, página de Facebook, portfolio de Meta con
      cuenta publicitaria, TikTok, YouTube) y la verificación en dos pasos activada
- [ ] Carpetas `Brutos`, `Editados` y `Publicados` en `05 Contenido redes` de su Drive
- [ ] Su nombre en «Persona» de Notion → CONTENIDO Y ANUNCIOS
- [ ] Notion: invitada a editar el Calendario, el Radar y «Propuestas para todo el equipo», y solo su ficha de voz
- [ ] Con su propio Claude Pro (su Gmail), la carpeta «Agentes de Claude» compartida, los 7 agentes subidos y Notion y Google Drive conectados (mensaje 8)
- [ ] Sin acceso a GitHub ni a Vercel (nunca)
- [ ] Estrategia y 100 días hechos (`estrategia/perfil-y-100-dias.md`): documento de estrategia, 100 piezas con Día y
      Fase en el Calendario y su vista «<Nombre> · 100 días»
- [ ] «<Nombre> · Empezamos: tu perfil y tu primera grabación» en su Drive y enviado (mensaje 9)
- [ ] Su carpeta en Canva («Kangen · Carruseles → <Nombre>») creada y compartida con su Gmail («Puede editar»); tiene
      cuenta de Canva (gratis) con ese Gmail y la app en el móvil (`contenido/canva/README.md`)
- [ ] Su estudio en Claude creado (para sus vídeos), con sus carpetas de Drive apuntadas, y compartido con ella como
      Editor (`contenido/estudio/README.md`). La primera vez que pulse «Traer de Google Drive», «Permitir»
- [ ] Si quiere voz clonada: ha subido su grabación y ha dado su permiso en su estudio → «Mi voz» (mensaje 10)
- [ ] Su guía «<Nombre> · Empieza aquí (paso a paso)» en su carpeta de Drive (Google Doc, `npm run kit-claude`): qué es
      cada cosa, «Prepáralo una vez», las instrucciones del proyecto, todos los textos para pedirle cosas a su Claude y
      sus enlaces; su carpeta compartida con ella como editora y la guía enviada (mensaje 8b). Ha creado su proyecto
      «Mi contenido» en Claude con las instrucciones de la guía
- [ ] Su «Kit de Claude · <Nombre>» en su carpeta de Drive (`npm run kit-claude`, `contenido/agentes-web/README.md`),
      añadido a su proyecto «Mi contenido» (Archivos → + → Google Drive). Ha probado «¿Qué tengo que grabar esta semana?»
- [ ] Perfil puesto en cada red: nombre, presentación y enlace; después, las tres fijadas y las seis destacadas
- [ ] Primer lote grabado (días 1 a 14) y día de salida fijado
- [ ] Primer plan semanal creado a partir de su plan de 100 días
- [ ] Sabe dónde dar su opinión de cada pieza (en el chat o en **Feedback** de la pieza) y su ficha tiene la sección
      «Feedback y aprendizajes»
- [ ] Primeras piezas aprobadas y publicadas, con su código en los enlaces
- [ ] Copia sus números cada domingo en «Números por copiar» y sabe pedirle a su Claude qué ha funcionado (mensaje 12);
      publica las versiones B, C y D de sus Reels como Reels de prueba
- [ ] Anuncios: solo con piezas que ya traen leads cualificados, desde su cuenta publicitaria, sin Enagic, producto ni agua
