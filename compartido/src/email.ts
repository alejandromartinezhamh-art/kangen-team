// Emails del embudo (contenido.json → email). La hoja de Google los envía con compartido/apps-script/Embudo.gs;
// esto pinta el mismo HTML para la vista previa del editor. Si cambias uno, cambia el otro.
//
// En los textos: {nombre} = el nombre de la persona; **texto** = negrita.

export interface PlantillaEmail {
  asunto: string;
  saludo: string;
  antes: string[];
  boton: string;
  despues: string[];
}

export interface ColoresEmail {
  boton: string;
  textoBoton: string;
  titulo: string;
  texto: string;
  suave: string;
}

export interface TextosEmail {
  webinar: PlantillaEmail;
  recordatorio: PlantillaEmail;
  /** Acceso al curso (lo envía el CRM: "Dar acceso al curso"), con su usuario y su contraseña antes del botón */
  curso?: PlantillaEmail;
  despedida: string;
  firma: string;
  pie: string;
  colores: ColoresEmail;
  /** Nombre de la firma en negrita (el estilo de Alejandro) */
  mayusculas?: boolean;
}

const escapar = (s: string) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const rico = (s: string, nombre: string) =>
  escapar(s)
    .replace(/\{nombre\}/g, escapar(nombre))
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

/**
 * El enlace va como un enlace normal, no como un botón: los emails con botones, imágenes y mucho diseño Gmail los
 * manda a «Promociones». Así parece (y es) un email de una persona y llega a «Principal».
 */
function enlace(t: TextosEmail, url: string, texto: string) {
  return `<a href="${escapar(url)}" style="color:${t.colores.boton};font-weight:700">${escapar(texto)} →</a>`;
}

/** Usuario y contraseña del curso, en una caja. */
function cajaAcceso(t: TextosEmail, acceso: { usuario: string; contrasena: string }) {
  const fila = (k: string, v: string) =>
    `<span style="color:${t.colores.suave}">${k}</span><br><b style="font-size:18px;color:${t.colores.titulo};` +
    `letter-spacing:0.02em">${escapar(v)}</b>`;
  return (
    `<span style="display:block;border:1px solid ${t.colores.suave};border-radius:16px;padding:14px 18px">` +
    `${fila('Usuario', acceso.usuario)}<br><br>${fila('Contraseña', acceso.contrasena)}</span>`
  );
}

/** Firma: la despedida y el nombre. Sin foto: Gmail ya enseña la de su cuenta, y una imagen lo manda a «Promociones». */
function firma(t: TextosEmail) {
  const nombre = `<span style="font-weight:${t.mayusculas ? 700 : 500};color:${t.colores.titulo}">${escapar(t.firma)}</span>`;
  return `<p style="margin:0 0 16px">${escapar(t.despedida)}<br>${nombre}</p>`;
}

/** Asunto y HTML de un email, como los envía Embudo.gs. */
export function htmlEmail(
  t: TextosEmail,
  tipo: 'webinar' | 'recordatorio' | 'curso',
  datos: { nombre: string; enlace: string; acceso?: { usuario: string; contrasena: string } },
) {
  const e = t[tipo] ?? t.webinar;
  const parrafos = [
    rico(e.saludo, datos.nombre),
    ...e.antes.map((p) => rico(p, datos.nombre)),
    ...(datos.acceso ? [cajaAcceso(t, datos.acceso)] : []),
    enlace(t, datos.enlace, e.boton),
    ...e.despues.map((p) => rico(p, datos.nombre)),
  ];
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:${t.colores.texto};max-width:560px">` +
    parrafos.map((p) => `<p style="margin:0 0 16px">${p}</p>`).join('') +
    firma(t) +
    `<p style="margin:24px 0 0;font-size:12px;color:${t.colores.suave}">${escapar(t.pie)}</p></div>`;
  return { asunto: e.asunto.replace(/\{nombre\}/g, datos.nombre), html, texto: textoEmail(t, e, datos) };
}

const plano = (s: string, nombre: string) => String(s).replace(/\{nombre\}/g, nombre).replace(/\*\*([^*]+)\*\*/g, '$1');

/** La versión sin formato del email (la que ven los programas que no enseñan HTML). */
function textoEmail(
  t: TextosEmail,
  e: PlantillaEmail,
  datos: { nombre: string; enlace: string; acceso?: { usuario: string; contrasena: string } },
) {
  return [
    plano(e.saludo, datos.nombre),
    ...e.antes.map((p) => plano(p, datos.nombre)),
    ...(datos.acceso ? [`Usuario: ${datos.acceso.usuario}\nContraseña: ${datos.acceso.contrasena}`] : []),
    datos.enlace,
    ...e.despues.map((p) => plano(p, datos.nombre)),
    `${t.despedida}\n${t.firma}`,
    t.pie,
  ].join('\n\n');
}

/**
 * Los tres emails listos para enviar, con huecos que rellena la hoja de Google al enviarlos: {{nombre}}, {{enlace}}
 * y, en el del curso, {{usuario}} y {{contrasena}}. Los sirve /api/emails: así un cambio de textos o de diseño llega
 * a la hoja en cuanto se publica la web, sin tocar el script.
 */
export function plantillasEmail(t: TextosEmail) {
  const huecos = { nombre: '{{nombre}}', enlace: '{{enlace}}' };
  return {
    version: 1,
    firma: t.firma,
    webinar: htmlEmail(t, 'webinar', huecos),
    recordatorio: htmlEmail(t, 'recordatorio', huecos),
    curso: htmlEmail(t, 'curso', { ...huecos, acceso: { usuario: '{{usuario}}', contrasena: '{{contrasena}}' } }),
  };
}
