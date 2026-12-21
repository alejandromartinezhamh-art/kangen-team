// Cuentas comunes del montaje de vídeo. Las usan scripts/video.mjs (el vídeo final) y el estudio
// (contenido/estudio/estudio.html, que las recibe al montarse con `npm run estudio -- pagina`): así lo que se ve y se
// oye en el estudio es lo que sale. Sin import ni nada de Node, porque el estudio las copia tal cual en la página.
// Guía: contenido/videos/README.md.

// ---------- Letras
// Tamaño de los subtítulos y altura a la que van, en un vídeo de 1080 × 1920. Nada de texto en los 250 px de arriba
// ni en los 420 de abajo: ahí van los botones de cada red.
export const TAMANOS_SUBTITULOS = { s: 64, m: 80, l: 96 };
export const ALTURAS_SUBTITULOS = { abajo: 1270, centro: 1040 };

const hexDe = (c) => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : null);
// Un color de la persona solo sirve para resaltar palabras sobre el vídeo si es claro (una paleta oscura no se lee).
const claro = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0) > 0.45;
const primeroClaro = (...cs) => cs.map(hexDe).find((c) => c && claro(c)) ?? null;

// El estilo de las letras con lo que falte puesto: letra (todos los textos), resalte (la palabra que se está
// diciendo), enfasis (la palabra entre *asteriscos*), fondo (caja de color detrás de los textos; '' sin caja),
// tamano y posicion (solo los subtítulos) y subtitulos (false los quita). base trae los colores de la persona.
export function estiloVideo(estilo = {}, base = {}) {
  estilo ??= {};
  return {
    letra: hexDe(estilo.letra) ?? '#ffffff',
    resalte: hexDe(estilo.resalte) ?? primeroClaro(base.resalte, base.enfasis) ?? '#d0c7ff',
    enfasis: hexDe(estilo.enfasis) ?? primeroClaro(base.enfasis) ?? '#ffa174',
    fondo: hexDe(estilo.fondo) ?? '',
    tamano: TAMANOS_SUBTITULOS[estilo.tamano] ? estilo.tamano : 'm',
    posicion: ALTURAS_SUBTITULOS[estilo.posicion] ? estilo.posicion : 'abajo',
    subtitulos: estilo.subtitulos !== false,
  };
}

// ---------- Dónde va cada texto
// Cada texto (gancho, rótulo de un plano, subtítulos) puede ir donde se quiera: { x, y } es el centro del texto en % de
// la pantalla (x de izquierda a derecha, y de arriba abajo), así sale igual en el móvil, en el ordenador y en el vídeo.
// Sin posición, cada uno va en su sitio de siempre (las reglas de cssTextosVideo).
export const PANTALLA = { ancho: 1080, alto: 1920 };
// Lo que tapan los botones de Instagram y TikTok, en px de 1080 × 1920: la franja de arriba (cuenta, «Seguir», el
// menú), la de abajo (nombre, texto de la publicación, música) y la columna de la derecha (me gusta, comentar, compartir).
export const ZONAS_RED = [
  { id: 'arriba', l: 0, t: 0, r: 1080, b: 250, texto: 'arriba, donde van tu nombre y los menús' },
  { id: 'abajo', l: 0, t: 1500, r: 1080, b: 1920, texto: 'abajo, donde van el texto de la publicación y la música' },
  { id: 'derecha', l: 970, t: 900, r: 1080, b: 1500, texto: 'a la derecha, donde van los botones de me gusta, comentar y compartir' },
];
// Las guías a las que se pega un texto al arrastrarlo (en %): el centro y los bordes de la zona segura.
export const GUIAS = { x: [50], y: [50], arriba: 250 / 19.2, abajo: 1500 / 19.2 };
const dentro = (n, a, b) => Math.min(b, Math.max(a, n));
export function posicionDe(p) {
  if (!p || typeof p !== 'object') return null;
  const x = Number(p.x), y = Number(p.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x: Math.round(dentro(x, 0, 100) * 10) / 10, y: Math.round(dentro(y, 0, 100) * 10) / 10 };
}
// Lo que lleva un texto movido: la clase «movido» y su sitio en variables (lo coloca cssTextosVideo). '' si no se ha movido.
export const clasePosicion = (p) => (posicionDe(p) ? ' movido' : '');
export function estiloPosicion(p) {
  const q = posicionDe(p);
  return q ? `--x: ${q.x}%; --y: ${q.y}%;` : '';
}

// ---------- Cómo es cada texto
// Además de su sitio, cada texto (el gancho, cada gancho de prueba, el texto de cada plano y los subtítulos) puede
// llevar su formato: tamaño (px de 1080 × 1920), ancho de la caja (solo si se ha movido), giro (grados), letra, grosor,
// cursiva, mayúsculas, alineación, colores (letras, palabra en *cursiva*, palabra que se dice en los subtítulos, caja y
// contorno), sombra, espaciado entre letras (em) e interlineado. Lo que no se dice sigue el estilo de todo el vídeo.
export const LETRAS_VIDEO = [
  { id: 'moderna', nombre: 'Moderna', familia: "'Inter Tight', system-ui, sans-serif", google: 'Inter+Tight:ital,wght@0,400;0,600;0,700;0,800;0,900;1,600;1,800' },
  { id: 'elegante', nombre: 'Elegante', familia: "'DM Serif Display', serif", google: 'DM+Serif+Display:ital@0;1' },
  { id: 'clasica', nombre: 'Clásica', familia: "'Playfair Display', serif", google: 'Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700' },
  { id: 'titular', nombre: 'Titular', familia: "'Anton', 'Inter Tight', sans-serif", google: 'Anton' },
  { id: 'redonda', nombre: 'Redonda', familia: "'Nunito', sans-serif", google: 'Nunito:ital,wght@0,400;0,600;0,800;0,900;1,600;1,800' },
  { id: 'mano', nombre: 'A mano', familia: "'Caveat', cursive", google: 'Caveat:wght@400;600;700' },
  { id: 'rotulador', nombre: 'Rotulador', familia: "'Permanent Marker', cursive", google: 'Permanent+Marker' },
  { id: 'maquina', nombre: 'Máquina de escribir', familia: "'Courier Prime', monospace", google: 'Courier+Prime:ital,wght@0,400;0,700;1,400;1,700' },
];
// La hoja de Google Fonts con todas las letras (la cargan el estudio y el vídeo).
export const urlLetrasVideo = () => `https://fonts.googleapis.com/css2?${LETRAS_VIDEO.map((l) => `family=${l.google}`).join('&')}&display=swap`;
export const FORMATO = { tamano: [28, 260], ancho: [240, 1080], giro: [-180, 180], espaciado: [-0.1, 0.5], interlineado: [0.8, 2.2] };
export const PESOS = [[400, 'Fina'], [600, 'Normal'], [800, 'Gruesa'], [900, 'Muy gruesa']];
export function formatoDe(f) {
  if (!f || typeof f !== 'object') return null;
  const o = {};
  const numero = (k, decimales = 0) => {
    if (f[k] == null || f[k] === '') return;
    const n = Number(f[k]);
    if (Number.isFinite(n)) o[k] = Math.round(dentro(n, ...FORMATO[k]) * 10 ** decimales) / 10 ** decimales;
  };
  numero('tamano'); numero('ancho'); numero('giro', 1); numero('espaciado', 3); numero('interlineado', 2);
  if (o.giro === 0) delete o.giro;
  if (LETRAS_VIDEO.some((l) => l.id === f.letra)) o.letra = f.letra;
  if (PESOS.some(([p]) => p === Number(f.peso))) o.peso = Number(f.peso);
  for (const k of ['cursiva', 'mayusculas', 'sombra']) if (typeof f[k] === 'boolean') o[k] = f[k];
  if (['left', 'center', 'right'].includes(f.alinear)) o.alinear = f.alinear;
  for (const k of ['color', 'enfasis', 'resalte', 'contorno']) { const c = hexDe(f[k]); if (c) o[k] = c; }
  if (f.fondo === 'ninguno') o.fondo = 'ninguno';
  else { const c = hexDe(f.fondo); if (c) o.fondo = c; }
  return Object.keys(o).length ? o : null;
}
// Las propiedades CSS de un formato, como [propiedad, valor] (el estudio las pone una a una; el vídeo, en style).
export function propiedadesFormato(f) {
  const q = formatoDe(f);
  if (!q) return [];
  const p = [];
  if (q.tamano) p.push(['font-size', `${q.tamano}px`]);
  if (q.ancho) p.push(['--ancho', `${q.ancho}px`]);
  if (q.giro) p.push(['--giro', `${q.giro}deg`]);
  if (q.letra) p.push(['font-family', LETRAS_VIDEO.find((l) => l.id === q.letra).familia]);
  if (q.peso) p.push(['font-weight', String(q.peso)]);
  if (q.cursiva != null) p.push(['font-style', q.cursiva ? 'italic' : 'normal']);
  if (q.mayusculas != null) p.push(['text-transform', q.mayusculas ? 'uppercase' : 'none']);
  if (q.alinear) p.push(['text-align', q.alinear]);
  if (q.color) p.push(['color', q.color]);
  if (q.enfasis) p.push(['--enfasis', q.enfasis]);
  if (q.resalte) p.push(['--resalte', q.resalte]);
  if (q.fondo && q.fondo !== 'ninguno') p.push(['--fondo', q.fondo]);
  if (q.contorno) p.push(['--contorno', q.contorno]);
  if (q.espaciado != null) p.push(['letter-spacing', `${q.espaciado}em`]);
  if (q.interlineado) p.push(['line-height', String(q.interlineado)]);
  return p;
}
export const estiloFormato = (f) => propiedadesFormato(f).map(([k, v]) => `${k}: ${v};`).join(' ');
// Las clases de un formato (las reglas están en cssTextosVideo). '' si no lleva formato.
export function claseFormato(f) {
  const q = formatoDe(f);
  if (!q) return '';
  return ' formato' + (q.enfasis ? ' con-enfasis' : '') + (q.fondo ? (q.fondo === 'ninguno' ? ' sin-fondo' : ' con-fondo') : '')
    + (q.contorno ? ' con-contorno' : '') + (q.sombra === false ? ' sin-sombra' : q.sombra ? ' con-sombra' : '') + (q.giro ? ' girado' : '');
}

// Los estilos de los textos del vídeo (gancho, rótulos y subtítulos). prefijo limita las reglas a una parte de la
// página (el estudio usa '.pantalla '). Cada texto lleva dentro un <span class="linea"> para la caja de color.
// colores trae los de la persona para la caja del gancho a cámara: acento (la caja si no hay «fondo») y superficie (la
// palabra en cursiva dentro de la caja).
export function cssTextosVideo(e, prefijo = '', colores = {}) {
  const p = prefijo;
  const cajaGancho = e.fondo || hexDe(colores.acento) || '#c0392b';
  const enfasisCaja = hexDe(colores.superficie) ?? e.enfasis;
  const caja = e.fondo
    ? `background: ${e.fondo}; padding: .04em .3em; border-radius: .22em; -webkit-box-decoration-break: clone; box-decoration-break: clone;`
    : '';
  return `
  ${p}.texto { position: absolute; left: 90px; right: 90px; z-index: 3; text-align: center; font-weight: 800; letter-spacing: -0.02em; color: ${e.letra};
    text-shadow: ${e.fondo ? 'none' : '0 4px 28px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.6)'}; }
  ${p}.texto em { font-family: 'DM Serif Display', serif; font-style: italic; font-weight: 400; letter-spacing: 0; color: ${e.enfasis}; }
  ${p}.texto .linea { ${caja} }
  ${p}.gancho { top: 290px; font-size: 88px; line-height: ${e.fondo ? 1.24 : 1.04}; }
  ${p}.rotulo { top: 660px; font-size: 104px; line-height: ${e.fondo ? 1.22 : 1.04}; }
  ${p}.cue { top: ${ALTURAS_SUBTITULOS[e.posicion]}px; font-size: ${TAMANOS_SUBTITULOS[e.tamano]}px; line-height: ${e.fondo ? 1.32 : 1.1}; }
  ${p}.cue .linea span { display: inline-block; margin: 0 .1em; }
  ${p}.texto.caja { top: 270px; left: 70px; right: 70px; font-size: 70px; line-height: 1.32; text-shadow: none; }
  ${p}.texto.caja .linea { background: ${cajaGancho}; padding: .06em .26em; border-radius: 14px; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  ${p}.texto.caja em { color: ${enfasisCaja}; }
  ${p}.texto.movido { left: var(--x); top: var(--y); right: auto; width: var(--ancho, 900px); translate: -50% -50%; }
  ${p}.texto.caja.movido { width: var(--ancho, 940px); }
  ${p}.texto.girado { rotate: var(--giro); }
  ${p}.texto.con-enfasis em { color: var(--enfasis); }
  ${p}.texto.con-fondo { text-shadow: none; }
  ${p}.texto.con-fondo .linea { background: var(--fondo); padding: .06em .26em; border-radius: .2em; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  ${p}.texto.sin-fondo .linea { background: none; padding: 0; }
  ${p}.texto.sin-fondo { text-shadow: 0 4px 28px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.6); }
  ${p}.texto.con-contorno { -webkit-text-stroke: .05em var(--contorno); paint-order: stroke fill; }
  ${p}.texto.sin-sombra { text-shadow: none; }
  ${p}.texto.con-sombra { text-shadow: 0 4px 28px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.6); }`;
}

// ---------- Encuadre de las fotos
// Dónde se corta una foto para llenar una pantalla de W × H: la cara (si la hay) centrada en horizontal y a un tercio de
// altura, sin salirse de la foto. Devuelve la escala (k), el trozo que sobra a la izquierda y arriba (x, y, en px ya
// escalados) y el punto desde el que se acerca despacio (origen, en % de la pantalla). medidas: { ancho, alto, caras }.
export function encuadreFoto(medidas, W = PANTALLA.ancho, H = PANTALLA.alto) {
  const { ancho, alto } = medidas;
  const caras = medidas.caras ?? [];
  const k = Math.max(W / ancho, H / alto);
  const sobraX = ancho * k - W, sobraY = alto * k - H;
  if (!caras.length) return { k, x: sobraX / 2, y: sobraY / 2, origen: '50% 45%', grande: false };
  const c = { l: Math.min(...caras.map((x) => x.l)) * k, r: Math.max(...caras.map((x) => x.r)) * k, t: Math.min(...caras.map((x) => x.t)) * k, b: Math.max(...caras.map((x) => x.b)) * k };
  const x = Math.min(sobraX, Math.max(0, (c.l + c.r) / 2 - W / 2));
  const y = Math.min(sobraY, Math.max(0, (c.t + c.b) / 2 - H * 0.36));
  const origen = `${(((c.l + c.r) / 2 - x) / W * 100).toFixed(1)}% ${(((c.t + c.b) / 2 - y) / H * 100).toFixed(1)}%`;
  return { k, x, y, origen, grande: c.r - c.l > W || c.b - c.t > H * 0.6 };
}

// ---------- Ritmo
// La velocidad acelera o frena la voz sin cambiarle el tono (y, sin voz, lo que dura cada plano sin tiempo fijo).
export const VELOCIDAD = { min: 0.8, max: 1.5 };
export const velocidadDe = (v) => Math.min(VELOCIDAD.max, Math.max(VELOCIDAD.min, Number(v) || 1));

// ---------- Recortes de la voz
// Una pausa de más de `larga` segundos se deja en 2 × `margen`. Una frase quitada deja `corte` a cada lado.
export const PAUSA = { larga: 0.6, margen: 0.15, corte: 0.12, final: 0.25 };
const r3 = (n) => Math.round(n * 1000) / 1000;

// Los trozos de la voz original que se quedan, en segundos: [[desde, hasta], …].
// voz: { duracion, desde, hasta, pausas, palabras: [{ text, start, end, fuera }] } (palabras con fuera: true se quitan).
// silencios: [[a, b], …] del análisis del sonido; solo se usan para las pausas cuando aún no hay palabras.
export function tramosDeVoz(voz = {}, silencios = []) {
  const dur = Number(voz.duracion) || 0;
  const ini = Math.max(0, Math.min(Number(voz.desde) || 0, dur));
  const hasta = voz.hasta == null || voz.hasta === '' ? dur : Number(voz.hasta);
  const fin = Math.max(ini, Math.min(Number.isFinite(hasta) ? hasta : dur, dur));
  const palabras = (voz.palabras || []).filter((p) => p.end > ini && p.start < fin).sort((a, b) => a.start - b.start);
  const quitar = [];
  // Frases quitadas: desde poco después de la palabra anterior que se queda hasta poco antes de la siguiente.
  for (let i = 0; i < palabras.length; i++) {
    if (!palabras[i].fuera) continue;
    let j = i;
    while (j + 1 < palabras.length && palabras[j + 1].fuera) j++;
    const antes = palabras[i - 1], despues = palabras[j + 1];
    quitar.push([
      antes ? Math.min(antes.end + PAUSA.corte, palabras[i].start) : ini,
      despues ? Math.max(despues.start - PAUSA.corte, palabras[j].end) : fin,
    ]);
    i = j;
  }
  // Pausas largas: entre palabras si ya están (lo exacto) y, si no, los silencios del sonido.
  if (voz.pausas) {
    const quedan = palabras.filter((p) => !p.fuera);
    const huecos = quedan.length
      ? [[ini, quedan[0].start], ...quedan.slice(1).map((p, k) => [quedan[k].end, p.start]), [quedan.at(-1).end, fin]]
      : silencios.map(([a, b]) => [Math.max(a, ini), Math.min(b, fin)]);
    for (const [a, b] of huecos) {
      if (b - a <= 0) continue;
      const alPrincipio = a <= ini + 0.01, alFinal = b >= fin - 0.01;
      if (alPrincipio && alFinal) continue;
      if (alPrincipio && b - a > PAUSA.margen) quitar.push([ini, b - PAUSA.margen]);
      else if (alFinal && b - a > PAUSA.final) quitar.push([a + PAUSA.final, fin]);
      else if (!alPrincipio && !alFinal && b - a > PAUSA.larga) quitar.push([a + PAUSA.margen, b - PAUSA.margen]);
    }
  }
  quitar.sort((x, y) => x[0] - y[0]);
  const tramos = [];
  let cursor = ini;
  for (const [a, b] of quitar) {
    if (b <= cursor) continue;
    if (a > cursor) tramos.push([cursor, Math.min(a, fin)]);
    cursor = Math.max(cursor, b);
  }
  if (cursor < fin) tramos.push([cursor, fin]);
  return tramos.filter(([a, b]) => b - a >= 0.05).map(([a, b]) => [r3(a), r3(b)]);
}

// De la voz original al vídeo y al revés, con los trozos que se quedan y la velocidad.
export function mapaVoz(tramos, velocidad = 1) {
  const v = velocidadDe(velocidad);
  const acum = [];
  let s = 0;
  for (const [a, b] of tramos) { acum.push(s); s += b - a; }
  return {
    tramos, velocidad: v, total: s / v,
    // Segundo del vídeo en el que suena el segundo t de la voz original (lo quitado salta al trozo siguiente).
    aVideo(t) {
      for (let i = 0; i < tramos.length; i++) {
        const [a, b] = tramos[i];
        if (t < a) return acum[i] / v;
        if (t <= b) return (acum[i] + t - a) / v;
      }
      return s / v;
    },
    seQueda: (t) => tramos.some(([a, b]) => t >= a - 1e-6 && t <= b + 1e-6),
    // Segundo de la voz original que suena en el segundo u del vídeo (null si ya ha terminado).
    aVoz(u) {
      const x = u * v;
      for (let i = 0; i < tramos.length; i++) if (x < acum[i] + tramos[i][1] - tramos[i][0]) return tramos[i][0] + x - acum[i];
      return null;
    },
  };
}

// ---------- Subtítulos
// Las palabras en frases cortas (como mucho 4 palabras o 22 letras; se corta en los signos y en las pausas de más de
// medio segundo). Devuelve las posiciones de las palabras de cada frase: [[0, 1, 2], [3, 4], …].
export function frasesDeVoz(palabras) {
  const grupos = [];
  let actual = [];
  palabras.forEach((p, i) => {
    const anterior = palabras[i - 1];
    const letras = actual.reduce((n, k) => n + String(palabras[k].text).length + 1, 0);
    if (actual.length && anterior && (actual.length >= 4 || letras + String(p.text).length > 22 || /[.,;:?!…]$/.test(anterior.text) || p.start - anterior.end > 0.5)) {
      grupos.push(actual);
      actual = [];
    }
    actual.push(i);
  });
  if (actual.length) grupos.push(actual);
  return grupos;
}

// Los subtítulos con los tiempos del vídeo: [{ inicio, fin, palabras: [{ text, a, b }] }].
export function subtitulosDeVoz(palabras, mapa) {
  const cues = [];
  for (const grupo of frasesDeVoz(palabras)) {
    const quedan = grupo.map((k) => palabras[k]).filter((p) => !p.fuera && mapa.seQueda((p.start + p.end) / 2));
    if (quedan.length) cues.push({ palabras: quedan.map((p) => ({ text: p.text, a: r3(mapa.aVideo(p.start)), b: r3(mapa.aVideo(p.end)) })) });
  }
  cues.forEach((c, i) => {
    c.inicio = c.palabras[0].a;
    const siguiente = cues[i + 1]?.palabras[0].a ?? Infinity;
    c.fin = r3(Math.max(c.inicio + 0.3, Math.min(siguiente, c.palabras.at(-1).b + 0.35)));
  });
  return cues;
}
