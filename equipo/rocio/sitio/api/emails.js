// GENERADO por scripts/generar-api.mjs desde compartido/api/emails.ts. No editar a mano.

// compartido/src/email.ts
var escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
var rico = (s, nombre) => escapar(s).replace(/\{nombre\}/g, escapar(nombre)).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
function enlace(t, url, texto) {
  return `<a href="${escapar(url)}" style="color:${t.colores.boton};font-weight:700">${escapar(texto)} \u2192</a>`;
}
function cajaAcceso(t, acceso) {
  const fila = (k, v) => `<span style="color:${t.colores.suave}">${k}</span><br><b style="font-size:18px;color:${t.colores.titulo};letter-spacing:0.02em">${escapar(v)}</b>`;
  return `<span style="display:block;border:1px solid ${t.colores.suave};border-radius:16px;padding:14px 18px">${fila("Usuario", acceso.usuario)}<br><br>${fila("Contrase\xF1a", acceso.contrasena)}</span>`;
}
function firma(t) {
  const nombre = `<span style="font-weight:${t.mayusculas ? 700 : 500};color:${t.colores.titulo}">${escapar(t.firma)}</span>`;
  return `<p style="margin:0 0 16px">${escapar(t.despedida)}<br>${nombre}</p>`;
}
function htmlEmail(t, tipo, datos) {
  const e = t[tipo] ?? t.webinar;
  const parrafos = [
    rico(e.saludo, datos.nombre),
    ...e.antes.map((p) => rico(p, datos.nombre)),
    ...datos.acceso ? [cajaAcceso(t, datos.acceso)] : [],
    enlace(t, datos.enlace, e.boton),
    ...e.despues.map((p) => rico(p, datos.nombre))
  ];
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:${t.colores.texto};max-width:560px">` + parrafos.map((p) => `<p style="margin:0 0 16px">${p}</p>`).join("") + firma(t) + `<p style="margin:24px 0 0;font-size:12px;color:${t.colores.suave}">${escapar(t.pie)}</p></div>`;
  return { asunto: e.asunto.replace(/\{nombre\}/g, datos.nombre), html, texto: textoEmail(t, e, datos) };
}
var plano = (s, nombre) => String(s).replace(/\{nombre\}/g, nombre).replace(/\*\*([^*]+)\*\*/g, "$1");
function textoEmail(t, e, datos) {
  return [
    plano(e.saludo, datos.nombre),
    ...e.antes.map((p) => plano(p, datos.nombre)),
    ...datos.acceso ? [`Usuario: ${datos.acceso.usuario}
Contrase\xF1a: ${datos.acceso.contrasena}`] : [],
    datos.enlace,
    ...e.despues.map((p) => plano(p, datos.nombre)),
    `${t.despedida}
${t.firma}`,
    t.pie
  ].join("\n\n");
}
function plantillasEmail(t) {
  const huecos = { nombre: "{{nombre}}", enlace: "{{enlace}}" };
  return {
    version: 1,
    firma: t.firma,
    webinar: htmlEmail(t, "webinar", huecos),
    recordatorio: htmlEmail(t, "recordatorio", huecos),
    curso: htmlEmail(t, "curso", { ...huecos, acceso: { usuario: "{{usuario}}", contrasena: "{{contrasena}}" } })
  };
}

// compartido/api/emails.ts
async function GET(request) {
  try {
    const res = await fetch(new URL("/contenido.json", request.url), { signal: AbortSignal.timeout(4e3) });
    if (!res.ok) throw new Error(`contenido.json ${res.status}`);
    const contenido = await res.json();
    if (!contenido.email?.webinar) throw new Error("contenido.json sin emails");
    return Response.json(plantillasEmail(contenido.email), {
      headers: { "cache-control": "public, max-age=0, s-maxage=60" }
    });
  } catch (e) {
    console.error("No se pudieron montar los emails", e);
    return Response.json({ error: "No disponibles" }, { status: 503 });
  }
}
export {
  GET
};
