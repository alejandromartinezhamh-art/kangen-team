// Mapa de formatos: npm run mapa-formatos -- <videos.json> [mapa.html] [--elecciones elecciones.json] [--probado 5]
//   [--min-veces 3] [--fecha "2 dic 2026"] [--creditos 0] [--revisados 228]
// Filas = estructuras (cómo se ordenan las palabras), columnas = planos (cómo se graba y se monta), según
// contenido/mapa-formatos/taxonomia.json. Calor = suma de min(veces su mediana, 50) de los vídeos ganadores de cada
// casilla; la etiqueta es la mediana. Hueco = casilla vacía cuyas dos mitades sí funcionan en nuestro nicho. Pasos y
// formato de los datos: contenido/mapa-formatos/README.md. La página sale lista para publicarla como artifact.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opcion = (nombre, porDefecto) => {
  const i = args.indexOf(`--${nombre}`);
  if (i === -1) return porDefecto;
  const valor = args[i + 1];
  args.splice(i, 2);
  return valor;
};
const rutaElecciones = opcion('elecciones', null);
const PROBADO = Number(opcion('probado', 5));
const MIN_VECES = Number(opcion('min-veces', 3));
const fecha = opcion('fecha', new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }));
const creditos = opcion('creditos', null);
// Publicaciones revisadas en total (si en videos.json solo van los ganadores clasificados).
const revisados = opcion('revisados', null);
const [rutaDatos, rutaSalida = 'mapa-formatos.html'] = args;
if (!rutaDatos) {
  console.error('Uso: npm run mapa-formatos -- <videos.json> [mapa.html] [--elecciones elecciones.json]');
  process.exit(1);
}

const tax = JSON.parse(readFileSync(path.join(raiz, 'contenido/mapa-formatos/taxonomia.json'), 'utf8'));
const videos = JSON.parse(readFileSync(rutaDatos, 'utf8'));
const elecciones = rutaElecciones ? JSON.parse(readFileSync(rutaElecciones, 'utf8')) : null;

// ---------- comprobar los datos ----------
const claveE = new Set(tax.estructuras.map((e) => e.clave));
const claveP = new Set(tax.planos.map((p) => p.clave));
const errores = [];
videos.forEach((v, i) => {
  const quien = v.id || v.enlace || `#${i + 1}`;
  if (!claveE.has(v.estructura)) errores.push(`${quien}: estructura sin clasificar «${v.estructura}»`);
  if (!claveP.has(v.plano)) errores.push(`${quien}: plano sin clasificar «${v.plano}»`);
  if (!['dentro', 'al-lado'].includes(v.nicho)) errores.push(`${quien}: nicho debe ser «dentro» o «al-lado»`);
  if (!(typeof v.veces === 'number' && v.veces > 0)) errores.push(`${quien}: falta «veces» (visualizaciones / mediana de su cuenta)`);
  if (!v.id) v.id = `v${i + 1}`;
});
if (errores.length) {
  console.error(`SIN CLASIFICAR (${errores.length}). Añade la etiqueta a la taxonomía o corrige el vídeo:\n- ${errores.join('\n- ')}`);
  process.exit(1);
}
const imposible = new Set(tax.imposibles.map(([e, p]) => `${e}|${p}`));

// ---------- cálculos ----------
const mediana = (xs) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const ganadores = videos.filter((v) => v.veces >= MIN_VECES);
const dentro = ganadores.filter((v) => v.nicho === 'dentro');
const alLado = ganadores.filter((v) => v.nicho === 'al-lado');
const bajoUmbral = (revisados ? Number(revisados) : videos.length) - ganadores.length;

const casilla = (lista, e, p) => lista.filter((v) => v.estructura === e && v.plano === p);
const celdas = {};
for (const e of tax.estructuras) {
  for (const p of tax.planos) {
    const vs = casilla(dentro, e.clave, p.clave);
    celdas[`${e.clave}|${p.clave}`] = {
      e: e.clave, p: p.clave, vs,
      lado: casilla(alLado, e.clave, p.clave),
      n: vs.length,
      mediana: mediana(vs.map((v) => v.veces)),
      calor: vs.reduce((s, v) => s + Math.min(v.veces, 50), 0),
      cuentas: new Set(vs.map((v) => v.cuenta)).size,
      imposible: imposible.has(`${e.clave}|${p.clave}`),
    };
  }
}
const eje = (clave, campo) => dentro.filter((v) => v[campo] === clave);
const medGlobal = mediana(dentro.map((v) => v.veces));
// La mediana de una fila o columna con pocos vídeos se acerca a la del nicho (k = 5): cuatro vídeos enormes no
// pueden ganar a cuarenta buenos.
const encogida = (vs) => (vs.length * mediana(vs.map((v) => v.veces)) + 5 * medGlobal) / (vs.length + 5);

const filas = tax.estructuras.filter((e) => ganadores.some((v) => v.estructura === e.clave));
const columnas = tax.planos.filter((p) => ganadores.some((v) => v.plano === p.clave));
const ausentesE = tax.estructuras.filter((e) => !filas.includes(e));
const ausentesP = tax.planos.filter((p) => !columnas.includes(p));

// Calor por quintiles de las casillas ocupadas.
const calores = Object.values(celdas).filter((c) => c.n).map((c) => c.calor).sort((a, b) => a - b);
const nivel = (calor) => {
  if (!calor) return 0;
  const pos = calores.filter((x) => x <= calor).length / calores.length;
  return Math.min(5, Math.ceil(pos * 5));
};

for (const c of Object.values(celdas)) {
  const nE = eje(c.e, 'estructura').length;
  const nP = eje(c.p, 'plano').length;
  c.hueco = !c.n && !c.imposible && nE >= PROBADO && nP >= PROBADO;
  c.puntos = c.hueco ? encogida(eje(c.e, 'estructura')) * encogida(eje(c.p, 'plano')) : 0;
  c.probadoAlLado = !c.n && !c.hueco && !c.imposible && c.lado.length >= 2;
  c.nivel = nivel(c.calor);
}
const huecos = Object.values(celdas).filter((c) => c.hueco).sort((a, b) => b.puntos - a.puntos);
const alLadoCeldas = Object.values(celdas).filter((c) => c.probadoAlLado)
  .sort((a, b) => mediana(b.lado.map((v) => v.veces)) - mediana(a.lado.map((v) => v.veces)));
const ocupadas = Object.values(celdas).filter((c) => c.n);
const masLlena = [...ocupadas].sort((a, b) => b.n - a.n || b.calor - a.calor)[0];
const masCaliente = [...ocupadas].filter((c) => c.n >= Math.min(5, PROBADO)).sort((a, b) => b.mediana - a.mediana)[0];

// Formato héroe de cada cuenta: la casilla donde más ganan.
const cuentas = [...new Set(dentro.map((v) => v.cuenta))].map((cuenta) => {
  const suyos = dentro.filter((v) => v.cuenta === cuenta);
  const porCasilla = {};
  for (const v of suyos) (porCasilla[`${v.estructura}|${v.plano}`] ||= []).push(v);
  const heroes = Object.entries(porCasilla).sort((a, b) => b[1].length - a[1].length || mediana(b[1].map((v) => v.veces)) - mediana(a[1].map((v) => v.veces))).slice(0, 2);
  return { cuenta, n: suyos.length, mejor: Math.max(...suyos.map((v) => v.veces)), red: suyos[0].red, heroes };
}).sort((a, b) => b.n - a.n || b.mejor - a.mejor);

// ---------- página ----------
const nombreE = Object.fromEntries(tax.estructuras.map((e) => [e.clave, e.nombre]));
const nombreP = Object.fromEntries(tax.planos.map((p) => [p.clave, p.nombre]));
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const veces = (x) => `×${(Math.round(x * 10) / 10).toLocaleString('es-ES')}`;
const mejorDe = (vs) => [...vs].sort((a, b) => b.veces - a.veces)[0];
const enlaceVideo = (v) => v ? `<a href="${esc(v.enlace)}" target="_blank" rel="noopener">${esc(v.cuenta)} · ${veces(v.veces)}</a>${v.gancho ? ` <span class="gancho">«${esc(v.gancho)}»</span>` : ''}` : '<span class="nada">sin ejemplo</span>';

const celdaHtml = (c) => {
  const id = `${c.e}|${c.p}`;
  if (c.n) {
    return `<td class="c ocupada n${c.nivel}" data-celda="${esc(id)}" tabindex="0" title="${esc(nombreE[c.e])} · ${esc(nombreP[c.p])}"><span class="num">${c.n}</span><span class="badge">${veces(c.mediana)}</span>${c.n < 3 ? '' : `<span class="cuentas">${c.cuentas} cuenta${c.cuentas === 1 ? '' : 's'}</span>`}</td>`;
  }
  if (c.hueco) return `<td class="c hueco" data-celda="${esc(id)}" tabindex="0"><span class="etq">Hueco</span><span class="sub">nadie aún</span></td>`;
  if (c.probadoAlLado) return `<td class="c lado" data-celda="${esc(id)}" tabindex="0"><span class="etq">Al lado</span><span class="sub">${c.lado.length} ejemplos</span></td>`;
  if (c.imposible) return '<td class="c imposible" aria-label="no cabe">—</td>';
  return '<td class="c vacia"></td>';
};

const detalle = Object.fromEntries(Object.values(celdas).filter((c) => c.n || c.hueco || c.probadoAlLado).map((c) => [
  `${c.e}|${c.p}`,
  {
    titulo: `${nombreE[c.e]} · ${nombreP[c.p]}`,
    resumen: c.n
      ? `${c.n} vídeo${c.n === 1 ? '' : 's'} ganador${c.n === 1 ? '' : 'es'} de ${c.cuentas} cuenta${c.cuentas === 1 ? '' : 's'} · mediana ${veces(c.mediana)}${c.n < 3 ? ' · pocos vídeos: es una pista, no una conclusión' : ''}`
      : c.hueco
        ? `Nadie lo hace en el nicho, y las dos mitades funcionan: ${eje(c.e, 'estructura').length} ganadores con esta estructura y ${eje(c.p, 'plano').length} con este plano. La receta: mira el mejor de cada mitad y júntalos.`
        : `Nadie lo hace en el nicho, pero funciona en un tema vecino: ${c.lado.length} ejemplos.`,
    videos: (c.n ? c.vs : []).concat(c.n ? [] : c.lado).sort((a, b) => b.veces - a.veces)
      .map((v) => ({ enlace: v.enlace, cuenta: v.cuenta, red: v.red, veces: v.veces, gancho: v.gancho || '', nicho: v.nicho })),
    receta: c.hueco ? [mejorDe(eje(c.e, 'estructura')), mejorDe(eje(c.p, 'plano'))].map((v) => ({ enlace: v.enlace, cuenta: v.cuenta, veces: v.veces, gancho: v.gancho || '', mitad: v.estructura === c.e ? nombreE[c.e] : nombreP[c.p] })) : [],
  },
]));

const lead = elecciones?.lead || (masLlena
  ? `Lo que más se hace: <b>${esc(nombreE[masLlena.e])} · ${esc(nombreP[masLlena.p])}</b> (${masLlena.n} vídeos, mediana ${veces(masLlena.mediana)}).${masCaliente && masCaliente !== masLlena ? ` Lo que mejor funciona con 5 vídeos o más: <b>${esc(nombreE[masCaliente.e])} · ${esc(nombreP[masCaliente.p])}</b> (${masCaliente.n} vídeos, mediana ${veces(masCaliente.mediana)}, ${masCaliente.cuentas} cuentas).` : ''} ${huecos.length} hueco${huecos.length === 1 ? '' : 's'} donde las dos mitades funcionan y nadie las junta.`
  : 'Todavía no hay vídeos ganadores en el nicho.');

const eleccionesHtml = elecciones?.picks?.length ? `
<section aria-labelledby="t-prueba">
  <h2 id="t-prueba">Prueba estos tres primero</h2>
  <div class="picks">${elecciones.picks.map((p) => `
    <article class="pick ${p.tipo === 'apuesta' ? 'apuesta' : ''}">
      <p class="eyebrow">${p.tipo === 'apuesta' ? 'Apuesta · hueco' : esc(p.etiqueta || 'Probado')}</p>
      <h3>${esc(nombreE[p.estructura] || p.estructura)} <span>·</span> ${esc(nombreP[p.plano] || p.plano)}</h3>
      <p>${p.porque}</p>
      ${p.esqueleto?.length ? `<ol class="esqueleto">${p.esqueleto.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
      ${p.comoGrabar ? `<p class="grabar"><b>Cómo se graba.</b> ${esc(p.comoGrabar)}</p>` : ''}
      ${p.modelos?.length ? `<p class="modelos"><b>Para mirar:</b> ${p.modelos.map((id) => enlaceVideo(videos.find((v) => v.id === id))).join(' · ')}</p>` : ''}
    </article>`).join('')}
  </div>
</section>` : '';

const fichas = (lista, tipo) => lista.map((x) => {
  const suyos = dentro.filter((v) => v[tipo] === x.clave);
  const ej = mejorDe(suyos);
  return `<div class="ficha" id="${tipo}-${x.clave}"><h4>${esc(x.nombre)}</h4><p>${esc(x.que)}.</p><p class="ej">${suyos.length ? `${suyos.length} ganadores · mejor: ${enlaceVideo(ej)}` : '<span class="nada">ninguno en estos datos</span>'}</p></div>`;
}).join('');

const html = `<title>Mapa de formatos</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap">
<style>
/* Cuaderno de investigación: una tabla de calor que se lee de un vistazo, y debajo lo que hay que hacer. */
:root {
  --fondo: #f3f5f7; --papel: #ffffff; --tinta: #17212b; --suave: #5b6875; --linea: #dde3e9;
  --calor: 232, 93, 47; --hueco: #13895f; --hueco-fondo: #e3f4ec; --lado: #7a5bc7;
  --display: "Bricolage Grotesque", "Inter", system-ui, sans-serif;
  --texto: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --mono: "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --fondo: #0f151b; --papel: #172029; --tinta: #e5eaef; --suave: #98a5b2; --linea: #2a3540;
  --calor: 255, 122, 77; --hueco: #3fcf95; --hueco-fondo: #12342a; --lado: #a98cf0; color-scheme: dark } }
:root[data-theme="dark"] {
  --fondo: #0f151b; --papel: #172029; --tinta: #e5eaef; --suave: #98a5b2; --linea: #2a3540;
  --calor: 255, 122, 77; --hueco: #3fcf95; --hueco-fondo: #12342a; --lado: #a98cf0; color-scheme: dark }
body { background: var(--fondo); color: var(--tinta); font: 15px/1.55 var(--texto); }
main > * { min-width: 0; }
main { max-width: 1180px; margin: 0 auto; padding-block: 32px 64px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 40px; }
h1, h2, h3, h4 { font-family: var(--display); text-wrap: balance; margin: 0; line-height: 1.15; }
h1 { font-size: clamp(28px, 5vw, 44px); font-weight: 700; letter-spacing: -0.01em; }
h2 { font-size: 24px; font-weight: 700; margin-bottom: 14px; }
h3 { font-size: 18px; font-weight: 700; }
h4 { font-size: 15px; font-weight: 700; }
p { margin: 0; }
a { color: inherit; text-decoration-color: var(--suave); text-underline-offset: 2px; }
a:focus-visible, [tabindex]:focus-visible { outline: 2px solid var(--hueco); outline-offset: 2px; }
.eyebrow { font: 500 11px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--suave); }
header { display: grid; gap: 12px; }
.meta { font: 500 12px/1.4 var(--mono); color: var(--suave); }
.lead { font-size: 17px; max-width: 70ch; }
.leyenda { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 12px; color: var(--suave); align-items: center; }
.leyenda i { display: inline-block; width: 14px; height: 14px; border-radius: 3px; vertical-align: -2px; margin-right: 6px; }
.tabla { overflow-x: auto; background: var(--papel); border: 1px solid var(--linea); border-radius: 10px; }
table { border-collapse: separate; border-spacing: 3px; font-variant-numeric: tabular-nums; }
th { font: 600 12px/1.25 var(--texto); text-align: left; vertical-align: bottom; padding: 6px; }
thead th { min-width: 84px; max-width: 110px; }
thead th small, tbody th small { display: block; font: 500 10px/1.3 var(--mono); color: var(--suave); letter-spacing: .04em; margin-top: 3px; }
tbody th { min-width: 150px; vertical-align: middle; }
.c { width: 92px; height: 62px; border-radius: 6px; text-align: center; vertical-align: middle; position: relative; font-size: 12px; }
.vacia { background: transparent; border: 1px dashed var(--linea); }
.imposible { color: var(--linea); }
.ocupada { cursor: pointer; color: var(--tinta); }
.n1 { background: rgba(var(--calor), .10); } .n2 { background: rgba(var(--calor), .22); } .n3 { background: rgba(var(--calor), .38); }
.n4 { background: rgba(var(--calor), .58); } .n5 { background: rgba(var(--calor), .82); color: #fff; }
.num { display: block; font: 700 18px/1 var(--display); }
.badge { display: inline-block; margin-top: 4px; font: 500 11px/1 var(--mono); padding: 2px 5px; border-radius: 99px; background: var(--papel); color: var(--tinta); }
.cuentas { display: block; font-size: 10px; margin-top: 3px; opacity: .8; }
.hueco { background: var(--hueco-fondo); box-shadow: inset 0 0 0 2px var(--hueco); cursor: pointer; color: var(--hueco); }
.lado { border: 2px dashed var(--lado); cursor: pointer; color: var(--lado); }
.etq { display: block; font: 700 11px/1 var(--mono); text-transform: uppercase; letter-spacing: .06em; }
.sub { display: block; font-size: 10px; margin-top: 4px; }
.c[aria-pressed="true"] { outline: 3px solid var(--tinta); outline-offset: 1px; }
#panel { background: var(--papel); border: 1px solid var(--linea); border-radius: 10px; padding: 18px; display: grid; gap: 10px; }
#panel ul { margin: 0; padding-left: 18px; display: grid; gap: 6px; }
.gancho { color: var(--suave); }
.nada { color: var(--suave); font-style: italic; }
.picks { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
.pick { background: var(--papel); border: 1px solid var(--linea); border-radius: 10px; padding: 18px; display: grid; gap: 10px; align-content: start; min-width: 0; }
.pick.apuesta { box-shadow: inset 0 0 0 2px var(--hueco); }
.pick h3 span { color: var(--suave); }
.esqueleto { margin: 0; padding-left: 20px; display: grid; gap: 4px; }
.grabar, .modelos { font-size: 14px; }
.huecos { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
.huecos article { border-left: 3px solid var(--hueco); padding: 4px 0 4px 14px; display: grid; gap: 6px; min-width: 0; }
.huecos article.lado-c { border-left-color: var(--lado); border-style: none none none dashed; }
.cuentas-t { width: 100%; border-collapse: collapse; font-size: 14px; }
.cuentas-t th, .cuentas-t td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--linea); vertical-align: top; }
.cuentas-t td.n { font-family: var(--mono); white-space: nowrap; }
.fichas { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px 20px; }
.ficha { display: grid; gap: 4px; min-width: 0; } .ficha .ej { font-size: 13px; color: var(--suave); }
.metodo { font-size: 14px; color: var(--suave); max-width: 75ch; display: grid; gap: 8px; }
@media (prefers-reduced-motion: no-preference) { .c { transition: transform .12s; } .ocupada:hover, .hueco:hover, .lado:hover { transform: scale(1.04); } }
</style>
<main>
<header>
  <p class="eyebrow">Mapa de formatos · ${esc(elecciones?.nicho || 'nuestro nicho')}</p>
  <h1>¿Qué formatos funcionan y dónde está el hueco?</h1>
  <p class="meta">${new Set(dentro.map((v) => v.cuenta)).size} cuentas · ${dentro.length} vídeos ganadores en el nicho · ${alLado.length} al lado · ${esc(fecha)}${creditos !== null ? ` · ${esc(creditos)} créditos` : ''}</p>
  <p class="lead">${lead}</p>
</header>

<section aria-labelledby="t-mapa">
  <h2 id="t-mapa">El mapa</h2>
  <div class="leyenda">
    <span><i style="background:rgba(var(--calor),.82)"></i>más calor (cuántos ganan × cuánto)</span>
    <span><i style="background:rgba(var(--calor),.12)"></i>poco</span>
    <span><i style="box-shadow:inset 0 0 0 2px var(--hueco);background:var(--hueco-fondo)"></i>hueco: las dos mitades funcionan</span>
    <span><i style="border:2px dashed var(--lado)"></i>funciona al lado</span>
    <span>— no cabe</span>
    <span>Número = vídeos · ×N = mediana de veces su cuenta</span>
  </div>
  <div class="tabla" role="region" aria-label="Mapa de estructuras por planos" tabindex="0">
  <table>
    <thead><tr><th>Estructura ↓ · Plano →</th>${columnas.map((p) => `<th><a href="#plano-${p.clave}">${esc(p.nombre)}</a><small>${eje(p.clave, 'plano').length} · ${veces(mediana(eje(p.clave, 'plano').map((v) => v.veces)))}</small></th>`).join('')}</tr></thead>
    <tbody>${filas.map((e) => `<tr><th><a href="#estructura-${e.clave}">${esc(e.nombre)}</a><small>${eje(e.clave, 'estructura').length} · ${veces(mediana(eje(e.clave, 'estructura').map((v) => v.veces)))}</small></th>${columnas.map((p) => celdaHtml(celdas[`${e.clave}|${p.clave}`])).join('')}</tr>`).join('')}</tbody>
  </table>
  </div>
  <div id="panel" style="margin-top:14px" aria-live="polite"><p class="eyebrow">Toca una casilla</p><p>Verás sus vídeos, de cuántas cuentas vienen y, en un hueco, los dos vídeos que hay que mirar para juntarlos.</p></div>
</section>
${eleccionesHtml}
<section aria-labelledby="t-huecos">
  <h2 id="t-huecos">Los huecos</h2>
  ${huecos.length || alLadoCeldas.length ? `<div class="huecos">${huecos.slice(0, 12).map((c) => {
    const [a, b] = [mejorDe(eje(c.e, 'estructura')), mejorDe(eje(c.p, 'plano'))];
    return `<article><h4>${esc(nombreE[c.e])} · ${esc(nombreP[c.p])}</h4><p>La estructura: ${enlaceVideo(a)}</p><p>El plano: ${enlaceVideo(b)}</p></article>`;
  }).join('')}${alLadoCeldas.slice(0, 6).map((c) => `<article class="lado-c"><h4>${esc(nombreE[c.e])} · ${esc(nombreP[c.p])}</h4><p>Funciona al lado: ${c.lado.slice(0, 2).map(enlaceVideo).join(' · ')}</p></article>`).join('')}</div>`
    : `<p class="nada">Con estos datos no hay huecos: hace falta que una estructura y un plano tengan al menos ${PROBADO} vídeos ganadores cada uno.</p>`}
</section>

<section aria-labelledby="t-cuentas">
  <h2 id="t-cuentas">Las cuentas y su formato héroe</h2>
  <div class="tabla"><table class="cuentas-t">
    <thead><tr><th>Cuenta</th><th>Ganadores</th><th>Mejor</th><th>Donde más gana</th></tr></thead>
    <tbody>${cuentas.map((c) => `<tr><td>${esc(c.cuenta)} <span class="gancho">${esc(c.red || '')}</span></td><td class="n">${c.n}</td><td class="n">${veces(c.mejor)}</td><td>${c.heroes.map(([k, vs]) => { const [e, p] = k.split('|'); return `${esc(nombreE[e])} · ${esc(nombreP[p])} (${vs.length})`; }).join('<br>')}</td></tr>`).join('')}</tbody>
  </table></div>
</section>

<section aria-labelledby="t-fichas">
  <h2 id="t-fichas">Qué es cada cosa</h2>
  <h3 style="margin:6px 0 12px">Estructuras: cómo se ordenan las palabras</h3>
  <div class="fichas">${fichas(tax.estructuras, 'estructura')}</div>
  <h3 style="margin:24px 0 12px">Planos: cómo se graba y se monta</h3>
  <div class="fichas">${fichas(tax.planos, 'plano')}</div>
</section>

<section aria-labelledby="t-metodo" class="metodo">
  <h2 id="t-metodo" style="color:var(--tinta)">Cómo se ha hecho</h2>
  <p>Cuenta como ganador un vídeo con al menos ${veces(MIN_VECES)} las visualizaciones de la mediana de su cuenta (o de sus seguidores, si no se conoce la mediana). ${bajoUmbral} publicaci${bajoUmbral === 1 ? 'ón' : 'ones'} de las revisadas no llegan, se pagaron o no cumplen nuestras normas, y no están en el mapa. Fuera también los anuncios pagados y las colaboraciones de marca (muchas visualizaciones y menos del 2 % de interacción).</p>
  <p>Calor = suma de las veces de cada ganador, con un tope de ×50 por vídeo para que un solo bombazo no pinte una casilla. Hueco = casilla vacía cuya estructura y cuyo plano tienen al menos ${PROBADO} ganadores en el nicho; se ordenan por la mediana de las dos mitades, acercada a la del nicho cuando hay pocos vídeos.</p>
  <p>«Al lado» son vídeos de un tema vecino (mentalidad en general, otros creadores): no cuentan para el calor, sirven de ejemplo.${ausentesE.length || ausentesP.length ? ` Sin vídeos en estos datos: ${[...ausentesE, ...ausentesP].map((x) => esc(x.nombre)).join(', ')}.` : ''}</p>
  <p>Un mapa con menos de 15 vídeos por lado de una comparación es una pista, no una conclusión.</p>
</section>
</main>
<script>
const DETALLE = ${JSON.stringify(detalle).replace(/</g, '\\u003c')};
const panel = document.getElementById('panel');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const veces = (x) => '×' + (Math.round(x * 10) / 10).toLocaleString('es-ES');
const linea = (v) => '<li><a href="' + esc(v.enlace) + '" target="_blank" rel="noopener">' + esc(v.cuenta) + '</a> · ' + veces(v.veces) + (v.red ? ' · ' + esc(v.red) : '') + (v.nicho === 'al-lado' ? ' · al lado' : '') + (v.gancho ? ' <span class="gancho">«' + esc(v.gancho) + '»</span>' : '') + '</li>';
function abrir(td) {
  const d = DETALLE[td.dataset.celda];
  if (!d) return;
  document.querySelectorAll('[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
  td.setAttribute('aria-pressed', 'true');
  panel.innerHTML = '<p class="eyebrow">Casilla</p><h3>' + esc(d.titulo) + '</h3><p>' + d.resumen + '</p>' +
    (d.receta.length ? '<ul>' + d.receta.map((v) => '<li><b>' + esc(v.mitad) + ':</b> <a href="' + esc(v.enlace) + '" target="_blank" rel="noopener">' + esc(v.cuenta) + '</a> · ' + veces(v.veces) + (v.gancho ? ' <span class="gancho">«' + esc(v.gancho) + '»</span>' : '') + '</li>').join('') + '</ul>' : '') +
    (d.videos.length ? '<ul>' + d.videos.map(linea).join('') + '</ul>' : '');
}
document.querySelectorAll('td[data-celda]').forEach((td) => {
  td.setAttribute('role', 'button');
  td.setAttribute('aria-pressed', 'false');
  td.addEventListener('click', () => abrir(td));
  td.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(td); } });
});
</script>
`;

writeFileSync(rutaSalida, html);
const top = [...ocupadas].sort((a, b) => b.calor - a.calor).slice(0, 5);
console.log(`Mapa: ${dentro.length} ganadores en el nicho (${new Set(dentro.map((v) => v.cuenta)).size} cuentas), ${alLado.length} al lado, ${bajoUmbral} por debajo de ${veces(MIN_VECES)} → ${rutaSalida}`);
console.log(`Más calor: ${top.map((c) => `${nombreE[c.e]} · ${nombreP[c.p]} (${c.n}, ${veces(c.mediana)})`).join(' | ') || '—'}`);
console.log(`Huecos: ${huecos.slice(0, 8).map((c) => `${nombreE[c.e]} · ${nombreP[c.p]}`).join(' | ') || 'ninguno'}`);
console.log(`Funciona al lado: ${alLadoCeldas.slice(0, 5).map((c) => `${nombreE[c.e]} · ${nombreP[c.p]} (${c.lado.length})`).join(' | ') || 'ninguno'}`);
