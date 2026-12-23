/**
 * Embudo Instagram → cuestionario → webinar, en una hoja de Google.
 *
 * Recibe los leads de /api/lead (Vercel o Cloudflare), los guarda en la pestaña "Leads",
 * envía desde el Gmail del dueño de la hoja el email con el enlace del webinar, avisa a la
 * persona del equipo y, si a las 24 h no lo ha abierto, manda un recordatorio.
 *
 * Después de la primera videollamada, curso privado (/curso de la web): desde el CRM, "Dar acceso al curso" crea
 * una contraseña, la guarda cifrada en la hoja y le envía al lead un email con su acceso. /api/curso comprueba aquí
 * la contraseña y apunta qué lecciones ve (porcentaje y por cuál va). Al terminarlo, pasa a "Segunda llamada".
 * Contenido del curso: compartido/curso/curso.json; estructura: estrategia/curso.md.
 *
 * Los emails (textos y diseño) los monta la web: este script los pide a <web>/api/emails cada vez que envía uno.
 * Se cambian desde el editor de la web (/editar → Emails) o en compartido/src/email.ts, sin volver a pegar el script.
 * Si la web no contesta, usa la última copia guardada y, si no hay, EMAIL_POR_DEFECTO con el diseño de aquí.
 *
 * Instalación: compartido/apps-script/README.md
 * Normas de los textos: estrategia/normas-comunicacion.md (sin cifras, sin promesas, sin producto).
 */

// Una entrada por persona del equipo. La clave es el "persona" de su web (config.ts).
// Cada persona tiene su propia hoja con este mismo script; PERSONA dice de quién es esta.
const PERSONAS = {
  alejandro: {
    nombre: 'Alejandro Martínez',
    web: 'https://alejandromartinez.vercel.app',
    // Foto de la persona (ya no va en los emails: Gmail enseña la de su cuenta y una imagen los manda a «Promociones»)
    foto: 'https://alejandromartinez.vercel.app/foto.jpg',
    // Dónde llegan los avisos de leads. Vacío = el email de la cuenta que instala el script
    aviso: '',
    // Respuestas de los leads. Vacío = la cuenta que envía (la que instala el script)
    responder: '',
    // Desde qué email salen los emails a los leads. Vacío = la cuenta que instala el script. Si es otro email, tiene
    // que estar añadido en ese Gmail como alias («Enviar como»); mientras no lo esté, salen de la cuenta que instala
    // el script y las respuestas van a `responder` o, si está vacío, a este email (README → «Enviar desde otro email»).
    remitente: '',
    // Colores de los emails, los de su web
    estilo: { boton: '#100904', textoBoton: '#ffedd7', titulo: '#100904', texto: '#2b2118', suave: '#7a6a5a', mayusculas: true },
  },
  gemma: {
    nombre: 'Gemma Oña',
    web: 'https://gemma-ona.vercel.app',
    foto: 'https://gemma-ona.vercel.app/foto-email.jpg',
    // Su email del proyecto. La hoja es de su cuenta anterior, que lo tiene como alias («Enviar como»).
    aviso: 'bygemmaona@gmail.com',
    responder: 'bygemmaona@gmail.com',
    remitente: 'bygemmaona@gmail.com',
    estilo: { boton: '#000000', textoBoton: '#fdfcfc', titulo: '#000000', texto: '#44403b', suave: '#777169', mayusculas: true },
  },
  helena: {
    nombre: 'Helena Saigí',
    web: 'https://helena-saigi.vercel.app',
    foto: 'https://helena-saigi.vercel.app/foto-email.jpg',
    // Su email, por si el script lo instala otra cuenta: los avisos y las respuestas le llegan a ella igualmente
    aviso: 'hsaigi@gmail.com',
    responder: 'hsaigi@gmail.com',
    estilo: { boton: '#1f2a22', textoBoton: '#f8f5ee', titulo: '#1f2a22', texto: '#575e57', suave: '#646b63', mayusculas: true },
  },
};

// Persona de esta hoja (una de PERSONAS). Se usa en probar() y para firmar el WhatsApp del CRM.
const PERSONA = 'alejandro';

// Script independiente (fuera de la hoja): id de la hoja. Vacío = el script vive dentro de la hoja.
const ID_HOJA = '';
// Clave inicial para LEADS_WEBHOOK_SECRET. Vacía = instalar() genera una nueva.
const CLAVE_INICIAL = '';

// Columnas del CRM, en orden. El script mueve solo hacia delante: al enviar el recordatorio
// (Nuevo lead → Recontactado), al ver el webinar (→ Vio el vídeo), al pulsar WhatsApp (→ WhatsApp), al darle
// acceso al curso (→ Curso) y al terminar el curso o pedir hablar desde él (→ Segunda llamada).
const ESTADOS = ['Nuevo lead', 'Recontactado', 'Vio el vídeo', 'WhatsApp', 'Videollamada', 'Curso', 'Segunda llamada',
  'Compra', 'Onboarding', 'Descartado'];
const DESCARTADO = 'Descartado';

const HOJA = 'Leads';
const HORAS_RECORDATORIO = 24;
const COLUMNAS = [
  'Fecha', 'Id', 'Persona', 'Origen', 'Nombre', 'Email', 'WhatsApp',
  'Email webinar', 'Webinar abierto', 'Webinar visto', 'WhatsApp pulsado', 'Recordatorio', 'Quiere hablar',
  'Mensaje', 'Estado', 'Notas',
  // Curso: cuándo se le dio acceso, la contraseña cifrada (nunca la de verdad), su última visita, el % visto, la
  // última lección que ha visto, las lecciones vistas, cuándo lo terminó y cuándo pulsó WhatsApp al final.
  'Curso alta', 'Curso clave', 'Curso visto', 'Curso %', 'Curso última', 'Curso progreso', 'Curso terminado', 'Curso WhatsApp',
];

// Textos de los emails cuando la web no manda los suyos (contenido.json → email). {nombre} = su nombre;
// **texto** = negrita. Firma vacía = el nombre de PERSONAS.
const EMAIL_POR_DEFECTO = {
  webinar: {
    asunto: 'Tu webinar: Otra manera de ganarse la vida',
    saludo: '¡Hola, {nombre}!',
    antes: ['Gracias por responder el cuestionario. Aquí tienes el webinar:'],
    boton: 'Ver el webinar',
    despues: [
      'Te cuento cómo estoy construyendo algo propio, a mi ritmo y con un equipo que me acompaña. ' +
        'Míralo con calma: cuando lo termines, te aparecerá un botón para escribirme directamente por WhatsApp y lo hablamos.',
      'Si tienes cualquier duda, responde a este email: me llega directamente a mí.',
    ],
  },
  curso: {
    asunto: 'Tu acceso al curso, {nombre}',
    saludo: '¡Hola, {nombre}!',
    antes: ['Como te dije, aquí tienes tu acceso al curso donde te explico el negocio con todo detalle: cómo funciona, los números y el día a día.'],
    boton: 'Entrar al curso',
    despues: [
      'Míratelo con calma y a tu ritmo, y apunta tus dudas. Al terminar, escríbeme desde el botón del final y hacemos una segunda llamada para resolverlas.',
      'Si tienes cualquier duda, responde a este email.',
    ],
  },
  recordatorio: {
    asunto: '¿Has podido verlo, {nombre}?',
    saludo: '¡Hola, {nombre}!',
    antes: ['Ayer te envié el webinar y creo que aún no has podido verlo. Te lo dejo aquí otra vez, por si se te pasó:'],
    boton: 'Ver el webinar',
    despues: [
      'Míratelo cuando tengas un rato. Si te gusta, al terminarlo te saldrá mi WhatsApp: escríbeme y lo hablamos con calma. ' +
        'Y si tienes cualquier duda antes, responde a este email.',
    ],
  },
  despedida: 'Un abrazo,',
  firma: '',
  pie: 'Recibes este email porque lo pediste en el cuestionario. Si no quieres recibir más, responde con la palabra BAJA.',
};

// ---------- Entrada ----------

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const datos = JSON.parse(e.postData.contents);
    const clave = PropertiesService.getScriptProperties().getProperty('CLAVE');
    if (!clave || datos.clave !== clave) return respuesta({ ok: false, error: 'clave' });

    if (datos.tipo === 'evento') {
      registrarEvento(datos);
    } else if (datos.tipo === 'curso_entrar') {
      return respuesta(cursoEntrar(datos));
    } else if (datos.tipo === 'curso_progreso') {
      cursoProgreso(datos);
    } else if (datos.tipo === 'curso_whatsapp') {
      cursoWhatsapp(datos);
    } else {
      registrarLead(datos);
    }
    return respuesta({ ok: true });
  } catch (err) {
    console.error(err);
    return respuesta({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- Leads ----------

function registrarLead(d) {
  const p = PERSONAS[d.persona];
  if (!p) throw new Error('Persona desconocida: ' + d.persona);
  const hoja = hojaLeads();
  const cab = cabeceras(hoja, Object.keys(d.respuestas || {}));

  // El formulario del final del webinar: misma persona que ya hizo el cuestionario.
  if (d.origen === 'webinar') {
    const fila = buscarFila(hoja, cab, d.id, d.email);
    if (fila) {
      poner(hoja, fila, cab, 'Quiere hablar', ahora());
      if (d.mensaje) poner(hoja, fila, cab, 'Mensaje', d.mensaje);
      if (d.telefono) poner(hoja, fila, cab, 'WhatsApp', d.telefono);
      avisar(p, 'Quiere hablar contigo: ' + d.nombre, d, true);
      return;
    }
  }

  const valores = {
    'Fecha': ahora(), 'Id': d.id || Utilities.getUuid().slice(0, 12), 'Persona': d.persona, 'Origen': d.origen,
    'Nombre': d.nombre, 'Email': d.email, 'WhatsApp': d.telefono, 'Mensaje': d.mensaje || '', 'Estado': ESTADOS[0],
  };
  if (d.origen === 'webinar') valores['Quiere hablar'] = ahora();
  Object.keys(d.respuestas || {}).forEach(function (k) { valores[k] = d.respuestas[k]; });
  hoja.appendRow(cab.map(function (c) { return valores[c] !== undefined ? comoTexto(valores[c]) : ''; }));
  const fila = hoja.getLastRow();

  if (d.origen === 'webinar') {
    avisar(p, 'Quiere hablar contigo: ' + d.nombre, d, true);
    return;
  }
  emailWebinar(p, textosEmail(d.persona, d.textosEmail), d.nombre, d.email, valores['Id']);
  poner(hoja, fila, cab, 'Email webinar', ahora());
  avisar(p, 'Nuevo lead: ' + d.nombre, d, false);
}

function registrarEvento(d) {
  const hoja = hojaLeads();
  const cab = cabeceras(hoja, []);
  const fila = buscarFila(hoja, cab, d.id, '');
  if (!fila) return;
  const columna = { webinar_abierto: 'Webinar abierto', webinar_visto: 'Webinar visto', whatsapp_clic: 'WhatsApp pulsado' }[d.evento];
  if (!columna || leer(hoja, fila, cab, columna)) return;
  poner(hoja, fila, cab, columna, ahora());
  if (d.evento === 'webinar_visto') avanzar(hoja, fila, cab, 'Vio el vídeo');
  if (d.evento === 'whatsapp_clic') avanzar(hoja, fila, cab, 'WhatsApp');
  // Ha visto el webinar: avisa para escribirle si no lo hace él.
  if (d.evento === 'webinar_visto') {
    const p = PERSONAS[d.persona];
    const nombre = leer(hoja, fila, cab, 'Nombre');
    if (p) avisar(p, 'Ha visto el webinar: ' + nombre, {
      nombre: nombre, email: leer(hoja, fila, cab, 'Email'), telefono: leer(hoja, fila, cab, 'WhatsApp'), origen: 'webinar visto',
    }, true);
  }
}

// ---------- Emails ----------

/**
 * Textos de los emails de una persona: los que acaba de mandar la web o, si no llegan (recordatorio, fallo al
 * leerlos), los últimos que mandó. Lo que falte sale de EMAIL_POR_DEFECTO.
 */
function textosEmail(persona, recibidos) {
  const props = PropertiesService.getScriptProperties();
  const clave = 'EMAIL_' + persona;
  let t = recibidos && typeof recibidos === 'object' ? recibidos : null;
  if (t) {
    try { props.setProperty(clave, JSON.stringify(t)); } catch (err) { console.error('No se guardaron los textos del email', err); }
  } else {
    try { t = JSON.parse(props.getProperty(clave) || 'null'); } catch (err) { t = null; }
  }
  return combinar(EMAIL_POR_DEFECTO, t || {});
}

/** Copia de `base` con lo que traiga `encima` (textos no vacíos y listas con algo). */
function combinar(base, encima) {
  const r = {};
  Object.keys(base).forEach(function (k) {
    const b = base[k], e = encima[k];
    if (b && typeof b === 'object' && !Array.isArray(b)) r[k] = combinar(b, e && typeof e === 'object' ? e : {});
    else if (Array.isArray(b)) r[k] = Array.isArray(e) && e.length ? e.map(String) : b;
    else r[k] = typeof e === 'string' && e.trim() ? e : b;
  });
  ['colores', 'foto', 'mayusculas'].forEach(function (k) { if (encima[k] !== undefined) r[k] = encima[k]; });
  return r;
}

/** Colores y estilo del email: los de la web (editor) o, si no, los de PERSONAS. */
function estiloEmail(p, t) {
  const e = Object.assign({}, p.estilo);
  const c = t.colores || {};
  ['boton', 'textoBoton', 'titulo', 'texto', 'suave'].forEach(function (k) {
    if (/^#[0-9a-f]{6}$/i.test(String(c[k] || ''))) e[k] = c[k];
  });
  if (typeof t.mayusculas === 'boolean') e.mayusculas = t.mayusculas;
  return e;
}

function enlaceWebinar(p, id) {
  return p.web.replace(/\/$/, '') + '/webinar?l=' + encodeURIComponent(id);
}

function emailWebinar(p, t, nombre, email, id) {
  enviarEmailLead(p, t, 'webinar', nombre, email, enlaceWebinar(p, id));
}

function emailRecordatorio(p, t, nombre, email, id) {
  enviarEmailLead(p, t, 'recordatorio', nombre, email, enlaceWebinar(p, id));
}

/**
 * Envía uno de los emails del embudo (tipo = webinar, recordatorio o curso) tal como lo monta la web en /api/emails:
 * textos y diseño salen de la web, así que para cambiarlos no hace falta volver a pegar este script. Si la web no
 * contesta, usa la última copia que guardó y, si no tiene ninguna, el diseño de aquí (enviarPlantilla).
 */
function enviarEmailLead(p, t, tipo, nombre, email, enlace, acceso) {
  const w = plantillasWeb(p);
  const e = w && w[tipo];
  if (!e || !e.html || !e.asunto) {
    console.warn('Email «' + tipo + '» con el diseño de reserva del script (la web no dio los suyos).');
    return enviarPlantilla(p, t, t[tipo], nombre, email, enlace, acceso);
  }
  const valores = {
    nombre: String(nombre).split(' ')[0], enlace: enlace,
    usuario: acceso ? acceso.usuario : '', contrasena: acceso ? acceso.contrasena : '',
  };
  const rellenar = function (s, html) {
    return String(s).replace(/\{\{(nombre|enlace|usuario|contrasena)\}\}/g, function (_, k) {
      return html ? escapar(valores[k]) : valores[k];
    });
  };
  enviarEmail(p, email, rellenar(e.asunto, false), rellenar(e.texto || '', false),
    { htmlBody: rellenar(e.html, true), name: w.firma || t.firma || p.nombre });
}

/** Los emails de la web de esta persona (/api/emails), con la última copia buena guardada por si la web falla. */
function plantillasWeb(p) {
  const props = PropertiesService.getScriptProperties();
  const clave = 'PLANTILLAS_' + p.web;
  try {
    const r = UrlFetchApp.fetch(p.web.replace(/\/$/, '') + '/api/emails', { muteHttpExceptions: true });
    if (r.getResponseCode() === 200) {
      const w = JSON.parse(r.getContentText());
      if (w && w.webinar && w.webinar.html) {
        try { props.setProperty(clave, JSON.stringify(w)); } catch (err) { console.warn('No se guardó la copia de los emails', err); }
        return w;
      }
    }
    console.warn('La web no dio los emails (' + r.getResponseCode() + '): uso la última copia.');
  } catch (err) {
    console.warn('No se pudo leer ' + p.web + '/api/emails: uso la última copia.', err);
  }
  try { return JSON.parse(props.getProperty(clave) || 'null'); } catch (err) { return null; }
}

function escapar(s) {
  return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
}

/** Texto de la plantilla para el HTML: escapado, con {nombre} y **negritas**. */
function rico(s, nombre) {
  return escapar(s).replace(/\{nombre\}/g, escapar(nombre)).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

/** Texto de la plantilla para la versión sin formato del email. */
function plano(s, nombre) {
  return String(s).replace(/\{nombre\}/g, nombre).replace(/\*\*([^*]+)\*\*/g, '$1');
}

// Diseño de reserva, solo si la web no da los suyos (/api/emails) y no hay copia guardada. Es el mismo que pinta
// compartido/src/email.ts: si cambias uno, cambia el otro. acceso = { usuario, contrasena } (email del curso), va antes del botón.
function enviarPlantilla(p, t, e, nombre, email, enlace, acceso) {
  const primer = String(nombre).split(' ')[0];
  const estilo = estiloEmail(p, t);
  const firmante = t.firma || p.nombre;
  const parrafos = [rico(e.saludo, primer)]
    .concat(e.antes.map(function (x) { return rico(x, primer); }))
    .concat(acceso ? [cajaAcceso(estilo, acceso)] : [])
    .concat([enlaceEmail(estilo, enlace, e.boton)])
    .concat(e.despues.map(function (x) { return rico(x, primer); }));
  const html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:' + estilo.texto + ';max-width:560px">' +
    parrafos.map(function (x) { return '<p style="margin:0 0 16px">' + x + '</p>'; }).join('') +
    firma(estilo, t.despedida, firmante) +
    '<p style="margin:24px 0 0;font-size:12px;color:' + estilo.suave + '">' + escapar(t.pie) + '</p></div>';
  const texto = [plano(e.saludo, primer)]
    .concat(e.antes.map(function (x) { return plano(x, primer); }))
    .concat(acceso ? ['Usuario: ' + acceso.usuario + '\nContraseña: ' + acceso.contrasena] : [])
    .concat([enlace], e.despues.map(function (x) { return plano(x, primer); }))
    .concat([t.despedida + '\n' + firmante, t.pie])
    .join('\n\n');
  enviarEmail(p, email, plano(e.asunto, primer), texto, { htmlBody: html, name: firmante });
}

/**
 * Envía un email a un lead desde p.remitente si este Gmail lo tiene como alias («Enviar como»); si no, desde la
 * cuenta que instala el script, como siempre. Las respuestas van a p.responder (o a p.remitente).
 */
function enviarEmail(p, para, asunto, texto, opciones) {
  const responder = p.responder || p.remitente;
  if (responder) opciones.replyTo = responder;
  const desde = aliasRemitente(p);
  if (desde) {
    opciones.from = desde;
    GmailApp.sendEmail(para, asunto, texto, opciones);
  } else {
    MailApp.sendEmail(para, asunto, texto, opciones);
  }
}

/** p.remitente si se puede enviar desde él con esta cuenta; si no, '' (y lo deja en el registro). */
function aliasRemitente(p) {
  const remitente = String(p.remitente || '').trim().toLowerCase();
  if (!remitente) return '';
  if (remitente === Session.getEffectiveUser().getEmail().toLowerCase()) return '';
  const alias = GmailApp.getAliases().map(function (a) { return String(a).toLowerCase(); });
  if (alias.indexOf(remitente) !== -1) return remitente;
  console.warn('No se puede enviar desde ' + remitente + ': añádelo en Gmail → Configuración → Cuentas → «Enviar como». ' +
    'Mientras tanto sale desde ' + Session.getEffectiveUser().getEmail() + '.');
  return '';
}

/** Usuario y contraseña del curso, en una caja. */
function cajaAcceso(estilo, acceso) {
  const fila = function (k, v) {
    return '<span style="color:' + estilo.suave + '">' + k + '</span><br><b style="font-size:18px;color:' + estilo.titulo +
      ';letter-spacing:0.02em">' + escapar(v) + '</b>';
  };
  return '<span style="display:block;border:1px solid ' + estilo.suave + ';border-radius:16px;padding:14px 18px">' +
    fila('Usuario', acceso.usuario) + '<br><br>' + fila('Contraseña', acceso.contrasena) + '</span>';
}

/**
 * El enlace va como un enlace normal, no como un botón: los emails con botones, imágenes y mucho diseño Gmail los
 * manda a «Promociones». Así parece (y es) un email de una persona y llega a «Principal».
 */
function enlaceEmail(estilo, url, texto) {
  return '<a href="' + escapar(url) + '" style="color:' + estilo.boton + ';font-weight:700">' + escapar(texto) + ' →</a>';
}

/** Firma: la despedida y el nombre. Sin foto: Gmail ya enseña la de su cuenta, y una imagen lo manda a «Promociones». */
function firma(estilo, despedida, nombre) {
  const n = '<span style="font-weight:' + (estilo.mayusculas ? 700 : 500) + ';color:' + estilo.titulo + '">' + escapar(nombre) + '</span>';
  return '<p style="margin:0 0 16px">' + escapar(despedida) + '<br>' + n + '</p>';
}

function avisar(p, asunto, d, quiereHablar) {
  const para = p.aviso || Session.getEffectiveUser().getEmail();
  const lineas = [
    'Nombre: ' + d.nombre, 'Email: ' + d.email, 'WhatsApp: ' + d.telefono, 'Origen: ' + d.origen,
  ];
  Object.keys(d.respuestas || {}).forEach(function (k) { lineas.push(k + ' ' + d.respuestas[k]); });
  if (d.mensaje) lineas.push('Mensaje: ' + d.mensaje);
  const tel = String(d.telefono || '').replace(/\D/g, '');
  if (tel) lineas.push('', (quiereHablar ? 'Escríbele ya: ' : 'WhatsApp: ') + 'https://wa.me/' + tel);
  lineas.push('', 'Hoja: ' + libro().getUrl());
  MailApp.sendEmail(para, asunto, lineas.join('\n'), { name: 'Embudo webinar' });
}

// ---------- Curso privado (/curso de la web) ----------

/** Contraseña fácil de escribir en el móvil: 4 letras o números, guion, 4 más (sin 0/o, 1/l/i). */
function nuevaContrasena() {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
  const azar = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  let c = '';
  for (let i = 0; i < 8; i++) c += letras[parseInt(azar.substr(i * 4, 4), 16) % letras.length];
  return c.slice(0, 4) + '-' + c.slice(4);
}

/** Lo que se guarda en la hoja: sal y huella SHA-256 (con la hoja no se puede saber la contraseña). */
function huellaContrasena(contrasena, sal) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + ':' + contrasena, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function contrasenaGuardada(contrasena) {
  const sal = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  return sal + ':' + huellaContrasena(contrasena, sal);
}

function contrasenaCorrecta(guardada, contrasena) {
  const partes = String(guardada || '').split(':');
  const limpia = String(contrasena || '').trim().toLowerCase();
  return partes.length === 2 && Boolean(limpia) && huellaContrasena(limpia, partes[0]) === partes[1];
}

/** La fila del lead con acceso al curso para ese email (la más reciente). */
function filaCurso(hoja, cab, email) {
  const filas = hoja.getDataRange().getValues();
  const cEmail = cab.indexOf('Email'), cClave = cab.indexOf('Curso clave');
  for (let i = filas.length - 1; i >= 1; i--) {
    if (filas[i][cClave] && String(filas[i][cEmail]).trim().toLowerCase() === email) return i + 1;
  }
  return 0;
}

/** Comprueba el email y la contraseña del curso. Devuelve su id, su nombre y las lecciones que ya ha visto. */
function cursoEntrar(d) {
  const hoja = hojaLeads();
  const cab = cabeceras(hoja, []);
  const email = String(d.email || '').trim().toLowerCase();
  const fila = email ? filaCurso(hoja, cab, email) : 0;
  if (!fila || !contrasenaCorrecta(leer(hoja, fila, cab, 'Curso clave'), d.contrasena)) return { ok: false, error: 'acceso' };
  poner(hoja, fila, cab, 'Curso visto', ahora());
  return {
    ok: true,
    id: String(leer(hoja, fila, cab, 'Id')),
    nombre: String(leer(hoja, fila, cab, 'Nombre') || ''),
    hechas: String(leer(hoja, fila, cab, 'Curso progreso') || '').split(',').filter(String),
  };
}

/**
 * Apunta una lección vista: la lista, el % de las lecciones que cuentan (d.obligatorias) y la última que ha visto.
 * Al terminar el curso pasa a "Segunda llamada" y avisa para quedar con él.
 */
function cursoProgreso(d) {
  const hoja = hojaLeads();
  const cab = cabeceras(hoja, []);
  const fila = buscarFila(hoja, cab, d.id, '');
  if (!fila) return;
  const limpio = function (x) { return String(x || '').replace(/[^a-z0-9-]/g, '').slice(0, 60); };
  const hechas = String(leer(hoja, fila, cab, 'Curso progreso') || '').split(',').filter(String);
  const leccion = limpio(d.leccion);
  if (leccion && hechas.indexOf(leccion) === -1) hechas.push(leccion);
  const obligatorias = (Array.isArray(d.obligatorias) ? d.obligatorias : []).map(limpio).filter(String);
  const vistas = obligatorias.filter(function (x) { return hechas.indexOf(x) !== -1; }).length;
  poner(hoja, fila, cab, 'Curso progreso', hechas.join(','));
  poner(hoja, fila, cab, 'Curso visto', ahora());
  if (obligatorias.length) poner(hoja, fila, cab, 'Curso %', Math.round((vistas / obligatorias.length) * 100));
  if (d.titulo) poner(hoja, fila, cab, 'Curso última', String(d.titulo).slice(0, 120));
  if (obligatorias.length && vistas === obligatorias.length && !leer(hoja, fila, cab, 'Curso terminado')) {
    poner(hoja, fila, cab, 'Curso terminado', ahora());
    validacionEstado(hoja, cab);
    avanzar(hoja, fila, cab, 'Segunda llamada');
    avisarCurso(hoja, fila, cab, 'Ha terminado el curso (toca la segunda llamada): ');
  }
}

/** Ha pulsado WhatsApp al final del curso. */
function cursoWhatsapp(d) {
  const hoja = hojaLeads();
  const cab = cabeceras(hoja, []);
  const fila = buscarFila(hoja, cab, d.id, '');
  if (!fila || leer(hoja, fila, cab, 'Curso WhatsApp')) return;
  poner(hoja, fila, cab, 'Curso WhatsApp', ahora());
  validacionEstado(hoja, cab);
  avanzar(hoja, fila, cab, 'Segunda llamada');
  avisarCurso(hoja, fila, cab, 'Quiere la segunda llamada: ');
}

function avisarCurso(hoja, fila, cab, asunto) {
  const p = personaDeFila(hoja, fila, cab);
  const nombre = leer(hoja, fila, cab, 'Nombre');
  avisar(p, asunto + nombre, {
    nombre: nombre, email: leer(hoja, fila, cab, 'Email'), telefono: leer(hoja, fila, cab, 'WhatsApp'), origen: 'curso',
  }, true);
}

/** La persona del equipo del lead (la de su web) o, si no está, la de esta hoja. */
function personaDeFila(hoja, fila, cab) {
  return PERSONAS[leer(hoja, fila, cab, 'Persona')] || PERSONAS[PERSONA];
}

// ---------- Recordatorios (activador cada hora, lo crea instalar()) ----------

function recordatorios() {
  const hoja = hojaLeads();
  const cab = cabeceras(hoja, []);
  const filas = hoja.getDataRange().getValues();
  const limite = Date.now() - HORAS_RECORDATORIO * 3600 * 1000;
  for (let i = 1; i < filas.length; i++) {
    const v = filas[i];
    const enviado = v[cab.indexOf('Email webinar')];
    if (!enviado || v[cab.indexOf('Webinar abierto')] || v[cab.indexOf('Webinar visto')] || v[cab.indexOf('Recordatorio')]) continue;
    if (v[cab.indexOf('Quiere hablar')] || estadoDe(v[cab.indexOf('Estado')]) === DESCARTADO) continue;
    if (new Date(enviado).getTime() > limite) continue;
    const p = PERSONAS[v[cab.indexOf('Persona')]];
    if (!p) continue;
    emailRecordatorio(p, textosEmail(v[cab.indexOf('Persona')], null), v[cab.indexOf('Nombre')], v[cab.indexOf('Email')], v[cab.indexOf('Id')]);
    hoja.getRange(i + 1, cab.indexOf('Recordatorio') + 1).setValue(ahora());
    avanzar(hoja, i + 1, cab, 'Recontactado');
  }
}

/** Estado normalizado (los nombres antiguos pasan a los del CRM). */
function estadoDe(valor) {
  const v = String(valor || '').trim();
  const antiguos = { '': 'Nuevo lead', 'Nuevo': 'Nuevo lead', 'Hablando por WhatsApp': 'WhatsApp', 'Llamada agendada': 'Videollamada',
    'Dentro': 'Compra', 'No encaja': DESCARTADO, 'Baja': DESCARTADO, 'baja': DESCARTADO };
  return antiguos[v] !== undefined ? antiguos[v] : v;
}

/** Mueve el lead a `estado` solo si está en una columna anterior (nunca hacia atrás ni desde Descartado). */
function avanzar(hoja, fila, cab, estado) {
  const actual = estadoDe(leer(hoja, fila, cab, 'Estado'));
  const i = ESTADOS.indexOf(actual);
  if (actual === DESCARTADO || (i !== -1 && i >= ESTADOS.indexOf(estado))) return;
  poner(hoja, fila, cab, 'Estado', estado);
}

// ---------- Hoja ----------

function hojaLeads() {
  const hoja = libro().getSheetByName(HOJA);
  if (hoja) return hoja;
  // Hoja recién creada: se aprovecha la primera pestaña.
  const primera = libro().getSheets()[0];
  return primera.getLastRow() <= 1 ? primera.setName(HOJA) : libro().insertSheet(HOJA);
}

function libro() {
  return ID_HOJA ? SpreadsheetApp.openById(ID_HOJA) : SpreadsheetApp.getActiveSpreadsheet();
}

/** Cabeceras actuales; añade al final las que falten (columnas fijas y preguntas nuevas). */
function cabeceras(hoja, extra) {
  const n = hoja.getLastColumn();
  const cab = n ? hoja.getRange(1, 1, 1, n).getValues()[0].map(String) : [];
  const faltan = COLUMNAS.concat(extra).filter(function (c) { return c && cab.indexOf(c) === -1; });
  if (faltan.length) {
    hoja.getRange(1, cab.length + 1, 1, faltan.length).setValues([faltan]).setFontWeight('bold');
    hoja.setFrozenRows(1);
    return cab.concat(faltan);
  }
  return cab;
}

function buscarFila(hoja, cab, id, email) {
  const filas = hoja.getDataRange().getValues();
  const cId = cab.indexOf('Id'), cEmail = cab.indexOf('Email');
  for (let i = filas.length - 1; i >= 1; i--) {
    if (id && filas[i][cId] === id) return i + 1;
    if (email && String(filas[i][cEmail]).toLowerCase() === String(email).toLowerCase()) return i + 1;
  }
  return 0;
}

function poner(hoja, fila, cab, columna, valor) {
  hoja.getRange(fila, cab.indexOf(columna) + 1).setValue(comoTexto(valor));
}

/** Lo que escribe la gente va a la hoja como texto, nunca como fórmula ("+34 600…" daría #ERROR!). */
function comoTexto(valor) {
  return typeof valor === 'string' && /^[=+\-@]/.test(valor) ? "'" + valor : valor;
}

function leer(hoja, fila, cab, columna) {
  return hoja.getRange(fila, cab.indexOf(columna) + 1).getValue();
}

function ahora() {
  return new Date();
}

// ---------- CRM (la URL de la aplicación web; con ?crm=CLAVE entra directo, sin ella pide la clave) ----------

const CAMPOS_EDITABLES = ['Estado', 'Notas'];
const FIJAS = COLUMNAS.concat(['Instagram']);

function doGet(e) {
  const k = (e && e.parameter && e.parameter.crm) || '';
  // Sin clave válida la página se abre igual, pero solo con la pantalla de acceso: los datos los
  // sirve crmDatos, que vuelve a comprobar la clave.
  const t = plantillaCrm();
  t.clave = claveValida(k) ? k : '';
  return t.evaluate()
    .setTitle('Leads')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/** El archivo HTML del CRM; vale "CRM" o "crm", que es fácil equivocarse al crearlo. */
function plantillaCrm() {
  try {
    return HtmlService.createTemplateFromFile('CRM');
  } catch (e) {
    return HtmlService.createTemplateFromFile('crm');
  }
}

function claveValida(k) {
  const clave = PropertiesService.getScriptProperties().getProperty('CLAVE');
  return Boolean(clave) && k === clave;
}

/** Leads para el CRM, del más nuevo al más antiguo. */
function crmDatos(k) {
  if (!claveValida(k)) throw new Error('Clave no válida');
  const hoja = hojaLeads();
  const cab = cabeceras(hoja, []);
  const filas = hoja.getDataRange().getValues().slice(1);
  const fecha = function (v) { return v instanceof Date ? v.toISOString() : (v ? String(v) : ''); };
  const leads = filas.filter(function (v) { return v[cab.indexOf('Id')]; }).map(function (v) {
    const col = function (c) { return v[cab.indexOf(c)]; };
    const respuestas = {};
    cab.forEach(function (c, i) { if (c && FIJAS.indexOf(c) === -1 && v[i] !== '') respuestas[c] = String(v[i]); });
    return {
      id: String(col('Id')), fecha: fecha(col('Fecha')), origen: String(col('Origen') || ''),
      nombre: String(col('Nombre') || ''), email: String(col('Email') || ''), telefono: String(col('WhatsApp') || ''),
      emailWebinar: fecha(col('Email webinar')), abierto: fecha(col('Webinar abierto')), visto: fecha(col('Webinar visto')),
      pulsado: fecha(col('WhatsApp pulsado')), recordatorio: fecha(col('Recordatorio')), quiereHablar: fecha(col('Quiere hablar')),
      instagram: String(col('Instagram') || ''),
      estado: estadoDe(col('Estado')), notas: String(col('Notas') || ''), respuestas: respuestas,
      // Curso (nunca la contraseña)
      cursoAlta: fecha(col('Curso alta')), cursoVisto: fecha(col('Curso visto')), cursoTerminado: fecha(col('Curso terminado')),
      cursoWhatsapp: fecha(col('Curso WhatsApp')), cursoPorcentaje: Number(col('Curso %')) || 0,
      cursoUltima: String(col('Curso última') || ''),
    };
  });
  leads.reverse();
  // yo: el nombre de la persona de esta hoja, para el mensaje de WhatsApp de las tarjetas
  const yo = PERSONAS[PERSONA] ? PERSONAS[PERSONA].nombre : '';
  return { leads: leads, estados: ESTADOS, horasRecordatorio: HORAS_RECORDATORIO, hoja: libro().getUrl(), yo: yo };
}

/** Cambia el estado o las notas de un lead desde el CRM. */
function crmGuardar(k, id, campo, valor) {
  if (!claveValida(k)) throw new Error('Clave no válida');
  if (CAMPOS_EDITABLES.indexOf(campo) === -1) throw new Error('Campo no editable: ' + campo);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const hoja = hojaLeads();
    const cab = cabeceras(hoja, []);
    const fila = buscarFila(hoja, cab, id, '');
    if (!fila) throw new Error('Lead no encontrado');
    poner(hoja, fila, cab, campo, String(valor).slice(0, 2000));
    return true;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Da acceso al curso (o lo vuelve a enviar con una contraseña nueva): guarda la contraseña cifrada, mueve el lead
 * a "Curso" y le envía el email con su usuario (su email) y su contraseña. Devuelve el acceso para que el CRM lo
 * enseñe una sola vez (y se pueda mandar también por WhatsApp); en la hoja no queda.
 */
function crmDarCurso(k, id) {
  if (!claveValida(k)) throw new Error('Clave no válida');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const hoja = hojaLeads();
    const cab = cabeceras(hoja, []);
    const fila = buscarFila(hoja, cab, id, '');
    if (!fila) throw new Error('Lead no encontrado');
    const email = String(leer(hoja, fila, cab, 'Email') || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Este lead no tiene un email válido');
    const p = personaDeFila(hoja, fila, cab);
    const persona = Object.keys(PERSONAS).filter(function (k2) { return PERSONAS[k2] === p; })[0];
    const contrasena = nuevaContrasena();
    const t = textosEmail(persona, null);
    const enlace = p.web.replace(/\/$/, '') + '/curso';
    enviarEmailLead(p, t, 'curso', leer(hoja, fila, cab, 'Nombre'), email, enlace, { usuario: email, contrasena: contrasena });
    // Solo si el email ha salido: así nunca se queda una contraseña que nadie ha recibido.
    poner(hoja, fila, cab, 'Curso clave', contrasenaGuardada(contrasena));
    poner(hoja, fila, cab, 'Curso alta', ahora());
    validacionEstado(hoja, cab);
    avanzar(hoja, fila, cab, 'Curso');
    return {
      estado: estadoDe(leer(hoja, fila, cab, 'Estado')), alta: new Date().toISOString(),
      usuario: email, contrasena: contrasena, enlace: enlace,
    };
  } finally {
    lock.releaseLock();
  }
}

// ---------- Hoja y CRM juntos ----------

/** Menú "Leads" en la hoja (Google lo ejecuta solo al abrirla). */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Leads')
    .addItem('Abrir CRM', 'abrirCrm')
    .addItem('Preparar la hoja (desplegable de Estado)', 'prepararHoja')
    .addToUi();
}

/** Abre el CRM en una pestaña nueva desde el menú de la hoja. */
function abrirCrm() {
  const url = urlCrm();
  const html = url
    ? '<script>window.open(' + JSON.stringify(url) + ', "_blank"); google.script.host.close();</script>' +
      '<p style="font-family:sans-serif">Si no se abre, <a href="' + url + '" target="_blank">pulsa aquí</a>.</p>'
    : '<p style="font-family:sans-serif">Primero publica el script como aplicación web (Implementar → Nueva implementación).</p>';
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(320).setHeight(90), 'Abriendo el CRM…');
}

function urlCrm() {
  const url = ScriptApp.getService().getUrl();
  return url ? url + '?crm=' + PropertiesService.getScriptProperties().getProperty('CLAVE') : '';
}

/**
 * Deja la columna Estado con los mismos nombres que el CRM: traduce los antiguos y pone un desplegable,
 * así da igual cambiar el estado en la hoja o en el CRM.
 */
function prepararHoja() {
  const hoja = hojaLeads();
  const cab = cabeceras(hoja, []);
  const col = cab.indexOf('Estado') + 1;
  const filas = Math.max(hoja.getMaxRows() - 1, 1);
  const rango = hoja.getRange(2, col, filas, 1);
  const valores = rango.getValues().map(function (f, i) { return [i < hoja.getLastRow() - 1 ? estadoDe(f[0]) : f[0]]; });
  rango.setValues(valores);
  validacionEstado(hoja, cab);
}

/** Desplegable de la columna Estado con los nombres de ESTADOS (también los nuevos, como "Curso"). */
function validacionEstado(hoja, cab) {
  const rango = hoja.getRange(2, cab.indexOf('Estado') + 1, Math.max(hoja.getMaxRows() - 1, 1), 1);
  rango.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build());
}

// ---------- Instalación (ejecutar una vez a mano) ----------

/** Crea la clave, las cabeceras y el activador de recordatorios, y pide los permisos de Gmail. */
function instalar() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CLAVE')) props.setProperty('CLAVE', CLAVE_INICIAL || Utilities.getUuid().replace(/-/g, ''));
  cabeceras(hojaLeads(), []);
  prepararHoja();
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'recordatorios'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('recordatorios').timeBased().everyHours(1).create();
  console.log('Listo. CLAVE (cópiala en LEADS_WEBHOOK_SECRET): ' + props.getProperty('CLAVE'));
  console.log('Emails que te quedan hoy: ' + MailApp.getRemainingDailyQuota());
  const crm = urlCrm();
  if (crm) console.log('CRM (guárdalo en favoritos, no lo compartas): ' + crm);
}

/** Escribe en el registro el enlace privado del CRM. */
function enlaceCrm() {
  const crm = urlCrm();
  if (!crm) return console.log('Primero publica el script como aplicación web (Implementar → Nueva implementación).');
  // Desde el editor, Google da la URL de pruebas (/dev), que solo abre quien edita el script.
  if (/\/dev\?/.test(crm)) {
    return console.log('CRM: copia la URL de la aplicación web (Implementar → Gestionar implementaciones, termina en /exec) y añade al final ?crm=' +
      PropertiesService.getScriptProperties().getProperty('CLAVE'));
  }
  console.log('CRM: ' + crm);
}

/**
 * Comprueba desde qué email salen los emails de esta hoja y te envía uno de prueba a ti (y al remitente, si es otro).
 * Ejecútalo después de añadir el alias en Gmail: la primera vez pide permiso para «enviar emails en tu nombre».
 */
function probarRemitente() {
  const p = PERSONAS[PERSONA];
  if (!p) throw new Error('PERSONA tiene que ser una de: ' + Object.keys(PERSONAS).join(', '));
  const yo = Session.getEffectiveUser().getEmail();
  const desde = aliasRemitente(p) || yo;
  console.log('Los emails a los leads salen desde: ' + desde + '. Las respuestas van a: ' + (p.responder || p.remitente || yo) +
    '. Los avisos de leads llegan a: ' + (p.aviso || yo) + '.');
  const para = p.remitente && p.remitente !== yo ? yo + ',' + p.remitente : yo;
  enviarEmail(p, para, 'Prueba del embudo: remitente', 'Este email ha salido desde ' + desde + '. Si al responder ' +
    'la respuesta va a ' + (p.responder || p.remitente || yo) + ', está todo bien.', { name: p.nombre });
  console.log('Email de prueba enviado a ' + para + '.');
}

/** Prueba de punta a punta: crea un lead de ejemplo y te envía el email del webinar a ti. */
function probar() {
  const yo = Session.getEffectiveUser().getEmail();
  if (!PERSONAS[PERSONA]) throw new Error('PERSONA tiene que ser una de: ' + Object.keys(PERSONAS).join(', '));
  registrarLead({
    persona: PERSONA, origen: 'prueba', nombre: 'Prueba', email: yo, telefono: '+34600000000',
    id: 'prueba' + Date.now().toString(36), respuestas: { '¿Pregunta de prueba?': 'Respuesta de prueba' },
  });
}
