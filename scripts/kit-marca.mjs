// Kit de marca de una persona para su propio Claude: npm run kit-marca -- <persona>
// Crea dist/kit-marca/marca-<persona>.zip (una skill que ella sube en claude.ai → Customize → Skills → Upload a skill) y
// dist/kit-marca/marca-<persona>-hoja.png (la hoja de marca, para verla en Drive sin abrir el zip). Todo sale de su
// design.md, de los colores de su web (sitio/src/contenido.json) y de lo que ya es público en sitio/public: aquí no hay
// nada privado. Pasos: contenido/agentes-web/README.md → «Kit de marca de cada persona».
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');

const raiz = path.resolve(import.meta.dirname, '..');
const persona = process.argv[2];
if (!persona || !existsSync(path.join(raiz, 'equipo', persona, 'design.md'))) {
  console.error('Uso: npm run kit-marca -- <persona>   (con equipo/<persona>/design.md)');
  process.exit(1);
}

const dirPersona = path.join(raiz, 'equipo', persona);
const design = readFileSync(path.join(dirPersona, 'design.md'), 'utf8');
const contenido = JSON.parse(readFileSync(path.join(dirPersona, 'sitio/src/contenido.json'), 'utf8'));
const config = readFileSync(path.join(dirPersona, 'sitio/src/config.ts'), 'utf8');
const nombre = config.match(/nombre:\s*'([^']+)'/)?.[1] ?? persona[0].toUpperCase() + persona.slice(1);
const dominio = config.match(/dominio:\s*'([^']+)'/)?.[1];
const c = contenido.colores;
for (const k of ['fondo', 'superficie', 'borde', 'linea', 'secundario', 'texto', 'acento', 'estructura']) {
  if (!c?.[k]) throw new Error(`Falta colores.${k} en contenido.json`);
}

// Variables y tokens de su design.md (sección 8).
const bloqueCss = design.match(/```css\n([\s\S]*?)```/)?.[1];
const bloqueJson = design.match(/```json\n([\s\S]*?)```/)?.[1];
if (!bloqueCss || !bloqueJson) throw new Error('design.md no tiene los bloques ```css y ```json de la sección 8');
const variables = Object.fromEntries([...bloqueCss.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,8});/g)].map((m) => [m[1], m[2].toLowerCase()]));
// El acento claro es la variable cuya versión «-deep» es el acento de su web (terracota-deep → terracota).
const claro = Object.entries(variables).find(([k, v]) => v === c.acento.toLowerCase() && k.endsWith('-deep'));
const acentoClaro = (claro && variables[claro[0].replace(/-deep$/, '')]) ?? c.acento;
const canva = design.match(/### Para Canva[^\n]*\n([\s\S]*?)(\n## |\n### |$)/)?.[1]?.trim() ?? '';
const concepto = design.match(/\*\*Concepto:\*\*([\s\S]*?)\n\n/)?.[1]?.replace(/\s+/g, ' ').trim().replace(/^./, (l) => l.toUpperCase()) ?? '';

// Tabla de colores: la de su design.md (Token | Nombre | Hex | RGB | Uso).
const filasPaleta = [...design.matchAll(/^\| `([\w-]+)` \| ([^|]+) \| `(#[0-9a-fA-F]{6})` \| [^|]+ \| ([^|]+) \|$/gm)]
  .map(([, token, nombreColor, hex, uso]) => ({ token, nombre: nombreColor.trim().replace(/\s*\(.*\)$/, ''), hex, uso: uso.trim().replace(/`/g, '') }));
if (filasPaleta.length < 5) throw new Error('No se ha podido leer la tabla de la paleta de design.md');

const salida = path.join(raiz, 'dist', 'kit-marca');
const skill = `marca-${persona}`;
const carpeta = path.join(salida, skill);
rmSync(carpeta, { recursive: true, force: true });
rmSync(path.join(salida, `${skill}.zip`), { force: true });
mkdirSync(path.join(carpeta, 'logo'), { recursive: true });
mkdirSync(path.join(carpeta, 'fotos'), { recursive: true });
mkdirSync(path.join(carpeta, 'normas'), { recursive: true });

// 1. Documentos: su design.md, variables, tokens y normas.
cpSync(path.join(dirPersona, 'design.md'), path.join(carpeta, 'design.md'));
writeFileSync(path.join(carpeta, 'colores.css'), `/* Identidad de ${nombre}: pégalo en cualquier HTML. Detalle en design.md */\n:root {\n${bloqueCss.replace(/^:root \{\n|\}\n?$/g, '')}}\n`);
writeFileSync(path.join(carpeta, 'tokens.json'), bloqueJson);
for (const f of ['estrategia/mensaje.md', 'estrategia/normas-comunicacion.md', 'contenido/carruseles/README.md']) {
  const destino = f.endsWith('README.md') ? 'carruseles.md' : path.basename(f);
  cpSync(path.join(raiz, f), path.join(carpeta, 'normas', destino));
}

// 2. Plantilla de carruseles con sus colores (la misma del equipo).
let plantilla = readFileSync(path.join(raiz, 'contenido/carruseles/plantilla.html'), 'utf8');
const raizCarrusel = { fondo: c.fondo, lila: c.superficie, texto: c.texto, secundario: c.secundario, acento: c.acento,
  'acento-claro': acentoClaro, estructura: c.estructura, borde: c.borde };
for (const [v, hex] of Object.entries(raizCarrusel)) {
  plantilla = plantilla.replace(new RegExp(`--${v}: #[0-9a-fA-F]{3,8};`), `--${v}: ${hex};`);
}
plantilla = plantilla.replace('(aquí, los de Gemma)', `(aquí, los de ${nombre})`).replace(/\bGemma\b/g, nombre);
writeFileSync(path.join(carpeta, 'plantilla-carrusel.html'), plantilla);

// 3. Fotos públicas de su web (las mismas que ya salen en ella).
const publico = path.join(dirPersona, 'sitio/public');
const fotos = [];
if (existsSync(path.join(publico, 'foto.jpg'))) { cpSync(path.join(publico, 'foto.jpg'), path.join(carpeta, 'fotos/retrato.jpg')); fotos.push('retrato.jpg'); }
for (const f of existsSync(path.join(publico, 'fotos')) ? readdirSync(path.join(publico, 'fotos')) : []) {
  if (/\.(jpe?g|png|webp)$/i.test(f)) { cpSync(path.join(publico, 'fotos', f), path.join(carpeta, 'fotos', f)); fotos.push(f); }
}

// 4. Logo (monograma: su inicial en DM Serif Display cursiva) y hoja de marca, hechos con Chromium.
const inicial = nombre[0].toUpperCase();
const fuentes = '<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=DM+Serif+Display:ital@0;1&family=Caveat:wght@600;700&display=swap" rel="stylesheet">';
const monograma = (fondo, letra, radio) => `<!doctype html><html><head>${fuentes}<style>html,body{margin:0;background:transparent}
  div{width:1024px;height:1024px;border-radius:${radio}px;background:${fondo};color:${letra};display:grid;place-items:center;
  font:italic 400 720px/1 'DM Serif Display',Georgia,serif;padding-right:40px;box-sizing:border-box}</style></head><body><div>${inicial}</div></body></html>`;
const logos = [
  ['monograma-oscuro.png', monograma(c.texto, acentoClaro, 0)],
  ['monograma-claro.png', monograma(c.fondo, c.acento, 0)],
  ['monograma-redondo.png', monograma(c.texto, acentoClaro, 512)],
  ['monograma-transparente.png', monograma('transparent', c.acento, 0)],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const muestraFoto = fotos[0] ? `fotos/${fotos[0]}` : '';
const hoja = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Marca · ${nombre}</title>${fuentes}
<link rel="stylesheet" href="colores.css"><style>
:root{--f:${c.fondo};--s:${c.superficie};--b:${c.borde};--l:${c.linea};--t2:${c.secundario};--t:${c.texto};--a:${c.acento};--a2:${acentoClaro};--e:${c.estructura}}
*{box-sizing:border-box;margin:0;padding:0}body{background:var(--f);color:var(--t);font-family:'Inter Tight',system-ui,sans-serif;width:1200px;padding:64px}
h1,h2{letter-spacing:-.045em;line-height:.92;font-weight:700}h1{font-size:88px}h2{font-size:44px;margin-bottom:24px}
em{font-family:'DM Serif Display',Georgia,serif;font-style:italic;font-weight:400;color:var(--a);letter-spacing:-.02em}
.et{font-size:13px;font-weight:700;text-transform:uppercase;color:var(--a);display:flex;gap:12px;align-items:center;margin-bottom:20px}
.et i{width:32px;height:1px;background:var(--a)}.sec{border-top:1px dashed var(--l);padding:48px 0}
.top{display:grid;grid-template-columns:1.2fr 1fr;gap:48px;align-items:end;padding-bottom:48px}
.top img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 35%;border-radius:22.5px;filter:sepia(.06) saturate(1.02) contrast(1.12) brightness(.94)}
.top p{font-size:20px;line-height:1.55;color:var(--t2);font-weight:500;margin-top:28px}
.paleta{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.col{border-radius:22.5px;overflow:hidden;border:1px solid var(--b)}
.col div{height:120px}.col p{padding:14px 16px;font-size:14px;line-height:1.35;background:var(--f)}.col b{display:block;font-size:16px}
.tipo{display:grid;grid-template-columns:1fr 1fr;gap:24px}.tipo>div{border:1px solid var(--t);border-radius:22.5px;padding:32px}
.mano{font-family:Caveat,cursive;font-size:40px;color:var(--e)}.peq{font-size:13px;color:var(--t2);margin-top:12px;font-weight:600}
.btns{display:flex;gap:12px;flex-wrap:wrap}.btn{height:58px;border-radius:36px;padding:0 28px;display:flex;align-items:center;gap:40px;font-size:13px;font-weight:700;text-transform:uppercase}
.btn.r{background:var(--t);color:var(--f)}.btn.r span{opacity:.6;font-size:11px}.btn.o{border:1px solid var(--t);border-radius:22.5px}.btn.o span{color:var(--e);font-size:11px}
.paso{background:var(--s);border-radius:22.5px;padding:28px;width:300px}.paso b{font-size:36px;font-weight:800;color:var(--a);display:block;margin-bottom:12px}
.logos{display:flex;gap:16px}.logos img{width:120px;height:120px;border-radius:22.5px;border:1px solid var(--b)}
ul{list-style:none}li{border-bottom:1px dashed var(--l);padding:14px 0;font-size:19px;font-weight:600;display:flex;gap:18px}li span{color:var(--e);font-size:12px;font-weight:700;padding-top:5px}
</style></head><body>
<div class="top"><div><div class="et">Kit de marca <i></i> ${nombre}</div><h1>Mi marca, <em>siempre</em> igual</h1>
<p>${esc(concepto)}</p></div>${muestraFoto ? `<img src="${muestraFoto}" alt="">` : ''}</div>
<div class="sec"><div class="et">01 <i></i> Colores</div><div class="paleta">
${filasPaleta.filter((f) => f.token !== 'texto-hover').map((f) => `<div class="col"><div style="background:${f.hex}"></div><p><b>${esc(f.nombre)}</b>${f.hex}<br><span style="color:var(--t2)">${esc(f.uso.split('.')[0])}</span></p></div>`).join('')}
<div class="col"><div style="background:${acentoClaro}"></div><p><b>Acento claro</b>${acentoClaro}<br><span style="color:var(--t2)">Rellenos, botón de color y detalles</span></p></div>
</div></div>
<div class="sec"><div class="et">02 <i></i> Letras</div><div class="tipo">
<div><h2 style="margin:0">Otra <em>manera</em> de ganarse la vida</h2><p class="peq">Titulares · Inter Tight Bold, −4,5 % · una palabra en DM Serif Display cursiva</p></div>
<div><p style="font-size:18px;line-height:1.6;color:var(--t2);font-weight:500">Texto en Inter Tight Medium, en el color secundario. Frases normales, primera persona, sin promesas.</p>
<p class="mano" style="margin-top:12px">notas a mano en Caveat →</p><p class="peq">ETIQUETAS Y BOTONES EN MAYÚSCULAS, 11–13 PX BOLD</p></div></div></div>
<div class="sec"><div class="et">03 <i></i> Piezas</div><div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap">
<div class="btns"><div class="btn r">Quiero saber más <span>01</span></div><div class="btn o">Ver mi historia <span>02</span></div></div>
<div class="paso"><b>01</b><strong>Un paso</strong><p style="color:var(--t2);margin-top:6px">Tarjeta piedra, sin borde ni sombra.</p></div></div>
<ul style="margin-top:28px"><li><span>01</span>Líneas discontinuas para separar</li><li><span>02</span>Numeración y flechas en el color de estructura</li><li><span>03</span>Un solo acento por pantalla, nunca sombras</li></ul></div>
<div class="sec"><div class="et">04 <i></i> Logo</div><div class="logos">${logos.map(([f]) => `<img src="logo/${f}" alt="">`).join('')}</div></div>
</body></html>`;
writeFileSync(path.join(carpeta, 'hoja-de-marca.html'), hoja);

const navegador = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const pagina = await navegador.newPage({ viewport: { width: 1024, height: 1024 } });
for (const [archivo, html] of logos) {
  await pagina.setContent(html, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.locator('div').screenshot({ path: path.join(carpeta, 'logo', archivo), omitBackground: true });
}
const pHoja = await navegador.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
await pHoja.goto(`file://${path.join(carpeta, 'hoja-de-marca.html')}`, { waitUntil: 'networkidle' });
const faltan = await pHoja.evaluate(async () => {
  const letras = ['700 40px "Inter Tight"', 'italic 400 40px "DM Serif Display"', '600 40px "Caveat"'];
  await Promise.all(letras.map((f) => document.fonts.load(f)));
  await document.fonts.ready;
  return letras.filter((f) => !document.fonts.check(f));
});
if (faltan.length) throw new Error(`No se han cargado las letras: ${faltan.join(', ')}`);
await pHoja.screenshot({ path: path.join(carpeta, 'hoja-de-marca.png'), fullPage: true });
await navegador.close();

// 5. SKILL.md: lo que Claude tiene que saber para usar su marca.
const descripcion = `Kit de marca de ${nombre}: colores, letras, logo, fotos y plantillas. Úsala siempre que ${nombre} pida algo visual: carrusel, portada, story, post, presentación, documento o diseño.`;
if (descripcion.length > 200) throw new Error(`La descripción pasa de 200 caracteres (${descripcion.length})`);
const tablaColores = filasPaleta.filter((f) => f.token !== 'texto-hover').map((f) => `| ${f.nombre} | \`${f.hex}\` | ${f.uso} |`).join('\n');
writeFileSync(path.join(carpeta, 'SKILL.md'), `---
name: ${skill}
description: ${descripcion}
---

# Kit de marca de ${nombre}

Todo lo visual que hagas para ${nombre} (carruseles, portadas de Reels, stories, posts, presentaciones, documentos,
miniaturas, diseños para Canva) lleva esta identidad. La identidad es fija; la composición cambia con lo que se cuenta.
Si ${nombre} pide algo fuera de su marca, hazlo, pero díselo en una línea.

**Concepto:** ${concepto}

## Colores

| Color | Hex | Uso |
|---|---|---|
${tablaColores}
| Acento claro | \`${acentoClaro}\` | Rellenos grandes, botón de color (con texto blanco) y detalles decorativos; como letra, solo en titulares muy grandes |

- Fondo **${c.fondo}**, texto **${c.texto}**, texto secundario **${c.secundario}**.
- Un solo acento (**${c.acento}**) por pantalla: la palabra de énfasis del titular, etiquetas o un número grande.
- La estructura (numeración \`02 / 06\`, flechas, «Desliza →», «Guarda este post») en **${c.estructura}**; las líneas
  separadoras discontinuas en **${c.linea}**.
- Sin sombras ni degradados de colores. Las combinaciones válidas de contraste están en \`design.md\` → Contraste.

## Letras

- **Titulares**: Inter Tight Bold (700), interlineado 0,9, espaciado −0,045 em, en frases normales (no en mayúsculas).
- **Palabra de énfasis**: 1 o 2 palabras de cada titular en DM Serif Display *cursiva*, color ${c.acento}, sola (sin
  subrayado ni recuadro). Ejemplo: Otra *manera* de ganarse la vida.
- **Texto**: Inter Tight Medium (500), interlineado 1,6, color ${c.secundario}.
- **Etiquetas y botones**: Inter Tight Bold, 11–13 px, MAYÚSCULAS.
- **Notas a mano** (solo redes): Caveat 600–700.
- En HTML: \`<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=DM+Serif+Display:ital@0;1&family=Caveat:wght@600;700&display=swap" rel="stylesheet">\`

## Archivos de este kit

| Archivo | Para qué |
|---|---|
| \`hoja-de-marca.png\` · \`hoja-de-marca.html\` | Toda la marca de un vistazo. Enséñala si pregunta «¿cuál es mi marca?» |
| \`design.md\` | El sistema completo: contraste, tamaños, espaciado, componentes, fotos y tono |
| \`colores.css\` · \`tokens.json\` | Variables para HTML y tokens para Figma (Tokens Studio) |
| \`logo/\` | Monograma «${inicial}» en 1024 × 1024: oscuro, claro, redondo (foto de perfil) y transparente |
| \`fotos/\` | Sus fotos de la web (${fotos.join(', ') || 'ninguna'}). Más en su Google Drive → \`Landing Kangen ${nombre}\` → 01 Fotos originales |
| \`plantilla-carrusel.html\` | La plantilla de carruseles del equipo con sus colores: 4 estilos, 20 composiciones y dibujos |
| \`normas/\` | De qué hablamos (\`mensaje.md\`), lo que nunca se dice (\`normas-comunicacion.md\`) y las reglas de carruseles (\`carruseles.md\`) |

## Cómo hacer cada cosa

- **Carrusel o imagen para redes** (1080 × 1350): parte de \`plantilla-carrusel.html\` y sigue \`normas/carruseles.md\`
  (largo según la idea, un estilo por carrusel, al menos 4 composiciones, caras enteras y sin texto encima, como mucho
  25 palabras por imagen). Hazlo como artifact HTML para que lo vea y lo cambie contigo. Las imágenes finales (PNG) las
  genera el equipo: guarda el \`carrusel.html\` en su Drive → \`Landing Kangen ${nombre}/05 Contenido redes/Editados\` y
  escribe «Faltan las imágenes» en **Notas** de la pieza del Calendario de Notion.
- **Story o portada de Reel** (1080 × 1920): fondo ${c.fondo} o una foto suya a sangre, titular abajo con su palabra en
  cursiva, deja libres los 250 px de arriba y de abajo (ahí van los botones de la app).
- **Presentación o documento**: fondo ${c.fondo}, titulares en Inter Tight Bold con su palabra en cursiva, etiquetas
  numeradas \`01 —— TÍTULO\` en ${c.acento}, líneas discontinuas ${c.linea} entre secciones y tarjetas ${c.superficie}.
- **Canva**: ${canva.replace(/\n- /g, ' · ').replace(/^- /, '')}. Para crear su Kit de marca en Canva: Marca → Kit de
  marca → añade estos colores, las tres letras y \`logo/monograma-oscuro.png\`.
- **Fotos**: luz natural, filtro \`sepia(.06) saturate(1.02) contrast(1.12) brightness(.94)\`, cara en el tercio
  superior. Nunca fotos generadas con IA presentadas como reales.

## Lo que nunca va en una pieza

Aplica siempre \`normas/normas-comunicacion.md\`: nada de dinero, ingresos ni «libertad financiera», lujo o viajes como
resultado, salud, producto, agua, ni las marcas Kangen o Enagic. Hablamos de negocio, de cambiar de vida, de
alternativas y de invertir en uno mismo, en primera persona y sin promesas. Sin emojis en los diseños.${dominio ? `\nSu web: https://${dominio}` : ''}

> Copia del ${new Date().toISOString().slice(0, 10)}. Si cambia su marca, el equipo le prepara un kit nuevo: quita esta
> skill y sube la nueva.
`);

execFileSync('zip', ['-qr', `${skill}.zip`, skill], { cwd: salida });
cpSync(path.join(carpeta, 'hoja-de-marca.png'), path.join(salida, `${skill}-hoja.png`));
console.log(`${path.relative(raiz, path.join(salida, `${skill}.zip`))} (${fotos.length} fotos, ${logos.length} logos)`);
console.log(`${path.relative(raiz, path.join(salida, `${skill}-hoja.png`))}`);
