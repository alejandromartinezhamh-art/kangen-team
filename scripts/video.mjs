// Vídeo vertical de una pieza: npm run video -- <carpeta> [--planos] [--sin-pruebas]
// La carpeta de trabajo va fuera del repositorio (es público): lleva pieza.json y el material (voz, clips, fotos).
// Tres tipos de vídeo (contenido/videos/README.md):
//   · hablado  — la persona a cámara: se transcribe la toma, se quitan solos los silencios, las muletillas y las tomas
//                repetidas (recorte.json dice qué se ha quitado), y se pone el gancho, los subtítulos y, si hay, los
//                planos de recurso (B-roll) encima.
//   · voz      — su nota de voz sobre sus clips y fotos, con subtítulos al ritmo de la voz.
//   · rotulos  — sin voz: un texto grande sobre cada clip o foto, cada uno el tiempo de leerlo.
// Con «ganchos» en pieza.json sale además una versión por gancho (video-b.mp4, video-c.mp4…) para publicarlas como
// Reels de prueba y ver qué gancho gana. --sin-pruebas hace solo la principal.
// Con --planos solo hace planos.jpg: un fotograma por segundo de cada clip, para elegir qué trozo usar antes de montar.
// Cada texto en pantalla dura al menos lo que se tarda en leerlo, y las fotos se recortan alrededor de la cara.
// Lo que se puede tocar (también desde el estudio): colores, caja, tamaño y altura de las letras (estilo), dónde va
// cada texto (posicionSubtitulos, posicionGancho, ganchos[].posicion y medios[].posicion, en % de la pantalla) y cómo es
// (formatoSubtitulos, formatoGancho, ganchos[].formato y medios[].formato: tamaño, giro, letra, colores…), velocidad,
// recorte de la voz (principio, final y pausas largas) y frases quitadas o corregidas (transcripcion.json). Las
// cuentas son las de scripts/montaje-video.mjs, las mismas que usa el estudio para enseñarlo.
// Guía y formato de pieza.json: contenido/videos/README.md.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { carasEnFotos } from './encuadre.mjs';
import { claseFormato, clasePosicion, cssTextosVideo, encuadreFoto, estiloFormato, estiloPosicion, estiloVideo, formatoDe, urlLetrasVideo, mapaVoz, subtitulosDeVoz, tramosDeVoz, velocidadDe } from './montaje-video.mjs';
import { instalarModelo, transcribirParakeet } from './transcribir.mjs';

const HYPERFRAMES = 'hyperframes@0.9.52';
const ANCHO = 1080;
const ALTO = 1920;
const raiz = path.resolve(import.meta.dirname, '..');

const carpeta = process.argv[2] ? path.resolve(process.argv[2]) : '';
if (!carpeta || !existsSync(path.join(carpeta, 'pieza.json'))) {
  console.error('Uso: npm run video -- <carpeta con pieza.json>. Formato: contenido/videos/README.md');
  process.exit(1);
}
if (carpeta.startsWith(raiz + path.sep)) {
  console.error('La carpeta de trabajo tiene que estar fuera del repositorio: es público y ahí no van fotos, voces ni historias.');
  process.exit(1);
}

const pieza = JSON.parse(readFileSync(path.join(carpeta, 'pieza.json'), 'utf8'));
pieza.medios ??= [];
const tomas = [pieza.hablado ?? []].flat();
// El tipo de vídeo (hablado, voz o rotulos) sale de lo que trae la pieza; "tipo" lo fuerza. ("estilo" son las letras.)
const tipo = pieza.tipo ?? (tomas.length ? 'hablado' : pieza.voz ? 'voz' : 'rotulos');
if (!['hablado', 'voz', 'rotulos'].includes(tipo)) {
  console.error(`Tipo de vídeo «${tipo}» desconocido: hablado, voz o rotulos.`);
  process.exit(1);
}
if (tipo === 'hablado' && !tomas.length) {
  console.error('El vídeo hablado necesita «hablado»: el clip (o los clips) en los que la persona habla a cámara.');
  process.exit(1);
}
const obra = path.join(carpeta, 'obra');
const entorno = { ...process.env, DO_NOT_TRACK: '1', HYPERFRAMES_SKIP_SKILLS: '1' };
const esClip = (archivo) => /\.(mov|mp4|m4v|webm)$/i.test(archivo);

// ---------- Utilidades
function hf(args, { cwd = obra, salida = 'inherit' } = {}) {
  const r = spawnSync('npx', ['--yes', HYPERFRAMES, ...args], { cwd, env: entorno, encoding: 'utf8', stdio: ['ignore', salida, 'inherit'] });
  if (r.status !== 0) throw new Error(`hyperframes ${args[0]} ha fallado${r.stdout ? ': ' + r.stdout.trim().slice(-400) : ''}`);
  return r.stdout ?? '';
}
const ffmpeg = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const duracion = (archivo) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', archivo], { encoding: 'utf8' }).trim());
const r2 = (n) => Math.round(n * 100) / 100;
// Lo que se tarda en leer un texto en pantalla: unas 3 palabras por segundo y nunca menos de 2 segundos, quieto.
// Es la misma cuenta que usa la comprobación de scripts/carrusel-animado.mjs.
const palabrasDe = (texto) => texto.replace(/\*/g, '').split(/\s+/).filter(Boolean).length;
const lectura = (texto) => r2(Math.max(2, 0.7 + palabrasDe(texto) / 3));
const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// «Otra *manera*» → la palabra entre asteriscos va en cursiva y con el color de énfasis, como en las webs.
const conEnfasis = (t) => escapar(t).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const aclarar = (hex, parte) => {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return '#' + n.map((c) => Math.round(c + (255 - c) * parte).toString(16).padStart(2, '0')).join('');
};
const sinExt = (archivo) => path.basename(archivo).replace(/\.[^.]+$/, '');

// ---------- Colores de la persona (equipo/<persona>/design.md)
function colores(persona) {
  const base = { superficie: '#d9d9d9', acento: '#c0392b', estructura: '#333333' };
  const archivo = path.join(raiz, 'equipo', persona ?? '', 'design.md');
  if (!persona || !existsSync(archivo)) return { ...base, acentoClaro: aclarar(base.acento, 0.45) };
  const texto = readFileSync(archivo, 'utf8');
  for (const [, nombre, hex] of texto.matchAll(/\|\s*`([\w-]+)`\s*\|[^|\n]*\|\s*`(#[0-9a-fA-F]{6})`/g)) base[nombre] = hex;
  const claro = texto.match(/claro\s+`(#[0-9a-fA-F]{6})`/i)?.[1];
  return { ...base, acentoClaro: claro ?? aclarar(base.acento, 0.45) };
}
const color = { ...colores(pieza.persona), ...(pieza.colores ?? {}) };
// Las letras: blancas, la palabra que se dice en su color de superficie y la de *énfasis* en su coral, salvo que la
// pieza diga otra cosa en "estilo".
const estilo = estiloVideo(pieza.estilo, { resalte: color.superficie, enfasis: color.acentoClaro });
const velocidad = velocidadDe(pieza.velocidad);

// ---------- Los ganchos: el principal y las versiones de prueba. Cada uno es un texto, o { texto, hablado, posicion, formato }:
// hablado si en el vídeo hablado la persona ha grabado también esa otra forma de empezar (sustituye a su primera frase),
// y posicion y formato si se ha movido o cambiado (si no, van como el principal: posicionGancho y formatoGancho).
const ganchos = [pieza.gancho ?? '', ...(process.argv.includes('--sin-pruebas') ? [] : pieza.ganchos ?? [])]
  .map((g, i) => ({ letra: 'abcdefgh'[i], ...(typeof g === 'string' ? { texto: g } : g) }))
  .map((g) => ({ ...g, posicion: g.posicion ?? pieza.posicionGancho ?? null, formato: g.formato ?? pieza.formatoGancho ?? null }));
const tomasGancho = ganchos.flatMap((g) => (g.hablado ? [g.hablado] : []));

// ---------- Preparar las herramientas (la primera vez tarda unos minutos)
function preparar() {
  hf(['telemetry', 'disable'], { cwd: carpeta, salida: 'ignore' });
  hf(['browser', 'ensure'], { cwd: carpeta, salida: 'ignore' });
  if (tomas.length || (pieza.voz && !transcripcionGuardada())) instalarModelo();
}

// Transcribe un audio de obra/audio palabra a palabra (scripts/transcribir.mjs: Parakeet, de GitHub, también en las
// sesiones en la nube). Si al lado de pieza.json hay una transcripción corregida a mano con ese nombre, manda esa (así se
// arreglan nombres propios y números sin volver a transcribir).
async function transcribir(audio, corregida) {
  const propia = path.join(carpeta, corregida);
  if (existsSync(propia)) return JSON.parse(readFileSync(propia, 'utf8'));
  const palabras = await transcribirParakeet(path.join(obra, audio));
  writeFileSync(propia, JSON.stringify(palabras, null, 2));
  return palabras;
}

// ---------- La transcripción de la voz: la de transcripcion.json si es de esta misma voz (corregida a mano o desde el
// estudio, con las frases quitadas en "fuera": true); si no, null y se transcribe. Un transcripcion.json antiguo (solo
// la lista de palabras) se usa tal cual.
function transcripcionGuardada() {
  const archivo = path.join(carpeta, 'transcripcion.json');
  if (!existsSync(archivo)) return null;
  const t = JSON.parse(readFileSync(archivo, 'utf8'));
  if (Array.isArray(t)) return t;
  return t.voz === pieza.voz && Array.isArray(t.palabras) ? t.palabras : null;
}

// ---------- Recorte del vídeo hablado: qué trozos de la toma se quedan.
// 1. Se parte en frases (por punto o por una pausa de más de 0,7 s).
// 2. Fuera las frases que son solo muletillas («eh», «em», «mmm») y los avisos de repetir («otra vez», «repito»).
// 3. Fuera las tomas repetidas: si una frase empieza igual que una de las tres siguientes y se le parece (o se quedó a
//    medias), se queda la última, que suele ser la buena.
// 4. Dentro de cada frase, las pausas de más de 0,45 s se acortan.
const MULETILLA = /^(e+h*m*|e+m+|m{2,}|a+h+|uh+m*)[.,…]*$/i;
const RETOMAR = /\b(otra vez|repito|desde el principio|vuelvo a empezar|empiezo otra vez|empiezo de nuevo|corta|corten)\b/i;
const normal = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zñ0-9]/g, '');
function recortar(palabras, archivo) {
  const partes = [];
  let actual = [];
  palabras.forEach((p, i) => {
    const anterior = palabras[i - 1];
    if (anterior && (p.start - anterior.end > 0.7 || /[.?!…]$/.test(anterior.text))) {
      partes.push(actual);
      actual = [];
    }
    actual.push(p);
  });
  if (actual.length) partes.push(actual);
  const claves = partes.map((f) => f.map((p) => normal(p.text)).filter((w) => w && !MULETILLA.test(w)));
  const motivo = new Map();
  partes.forEach((f, i) => {
    const texto = f.map((p) => p.text).join(' ');
    if (!claves[i].length) motivo.set(i, 'muletilla');
    else if (RETOMAR.test(texto) && claves[i].length <= 6) motivo.set(i, 'aviso de repetir');
  });
  partes.forEach((_, i) => {
    if (motivo.has(i)) return;
    const a = claves[i];
    const siguientes = partes.map((_, j) => j).filter((j) => j > i && !motivo.has(j)).slice(0, 3);
    for (const j of siguientes) {
      const b = claves[j];
      if (a.length < 2 || b.length < 2 || a[0] !== b[0] || a[1] !== b[1]) continue;
      const aMedias = a.length < b.length && a.slice(0, -1).every((w, k) => w === b[k]);
      const comunes = new Set(a.filter((w) => b.includes(w))).size;
      const parecido = comunes / new Set([...a, ...b]).size;
      if (aMedias || parecido >= 0.5) {
        motivo.set(i, 'toma repetida');
        break;
      }
    }
  });
  const quedan = [];
  const quitado = [];
  partes.forEach((f, i) => {
    const texto = f.map((p) => p.text).join(' ');
    if (motivo.has(i)) {
      quitado.push({ desde: r2(f[0].start), hasta: r2(f.at(-1).end), motivo: motivo.get(i), texto });
      return;
    }
    // Las muletillas sueltas dentro de una frase también se van.
    const buenas = f.filter((p) => !MULETILLA.test(normal(p.text)) || !normal(p.text));
    let tramo = null;
    buenas.forEach((p, k) => {
      if (tramo && p.start - buenas[k - 1].end <= 0.45) tramo.hasta = p.end;
      else {
        if (tramo) quedan.push(tramo);
        tramo = { desde: p.start, hasta: p.end };
      }
    });
    if (tramo) quedan.push(tramo);
  });
  // Un poco de aire antes y después de cada trozo, sin pisar al siguiente.
  const fin = duracion(path.join(carpeta, archivo));
  const trozos = quedan.map((t, i) => ({
    archivo,
    desde: r2(Math.max(0, t.desde - 0.1, quedan[i - 1] ? (quedan[i - 1].hasta + t.desde) / 2 : 0)),
    hasta: r2(Math.min(fin, t.hasta + 0.18, quedan[i + 1] ? (t.hasta + quedan[i + 1].desde) / 2 : fin)),
  }));
  return { trozos, quitado };
}

// Recorte de cada toma. Si al lado de pieza.json hay un recorte.json (escrito por este script y corregido a mano), manda
// ese: es la forma de devolver una frase que se quitó por error o de quitar otra.
const transcripciones = {};
const recortes = {};
async function recortarTomas() {
  const archivoRecorte = path.join(carpeta, 'recorte.json');
  const guardado = existsSync(archivoRecorte) ? JSON.parse(readFileSync(archivoRecorte, 'utf8')) : {};
  for (const [i, archivo] of [...tomas, ...tomasGancho].entries()) {
    const audio = `audio/toma-${i}.wav`;
    ffmpeg(['-i', path.join(carpeta, archivo), '-vn', '-ac', '1', '-ar', '16000', path.join(obra, audio)]);
    transcripciones[archivo] = await transcribir(audio, tomas.length === 1 && archivo === tomas[0] ? 'transcripcion.json' : `transcripcion-${sinExt(archivo)}.json`);
    recortes[archivo] = guardado[archivo] ?? recortar(transcripciones[archivo], archivo);
  }
  writeFileSync(archivoRecorte, JSON.stringify(recortes, null, 2));
  for (const [archivo, { trozos, quitado }] of Object.entries(recortes)) {
    const queda = trozos.reduce((s, t) => s + t.hasta - t.desde, 0);
    console.log(`\n${archivo}: de ${r2(duracion(path.join(carpeta, archivo)))} s se quedan ${r2(queda)} s en ${trozos.length} trozos.`);
    for (const q of quitado) console.log(`  Fuera (${q.motivo}, ${q.desde}-${q.hasta} s): «${q.texto}»`);
  }
}

// Las palabras que se oyen en el trozo [desde, hasta) de una toma, con su tiempo dentro del vídeo ya recortado.
function palabrasDelTrozo(t, inicio) {
  return (transcripciones[t.archivo] ?? [])
    .filter((p) => p.start >= t.desde - 0.02 && p.end <= t.hasta + 0.05 && (!MULETILLA.test(normal(p.text)) || !normal(p.text)))
    .map((p) => ({ ...p, start: r2(inicio + p.start - t.desde), end: r2(inicio + p.end - t.desde) }));
}

// El segundo t de una toma sin recortar, en el vídeo ya recortado. Si ese momento se ha quitado (una pausa, una toma
// repetida), el siguiente que se queda.
function enElRecorte(trozos, archivo, t) {
  let hecho = 0;
  for (const tr of trozos) {
    if (tr.archivo === archivo && t < tr.hasta) return r2(hecho + Math.max(0, t - tr.desde));
    hecho += tr.hasta - tr.desde;
  }
  return r2(Math.max(0, hecho - 1));
}

// ---------- Revisar los clips antes de montar: un fotograma por segundo de cada uno, y avisos de luz y nitidez
function revisarClips(lista) {
  const filas = [];
  lista.filter((archivo) => esClip(archivo)).forEach((archivo, i) => {
    const origen = path.join(carpeta, archivo);
    const fila = path.join(carpeta, `.plano-${i}.jpg`);
    ffmpeg(['-i', origen, '-vf', 'fps=1,scale=240:426:force_original_aspect_ratio=decrease,pad=240:426:-1:-1:color=black,tile=8x1', '-frames:v', '1', fila]);
    filas.push({ fila, archivo, segundos: Math.floor(duracion(origen)) });
    const datos = execFileSync('ffmpeg', ['-v', 'error', '-i', origen, '-vf', 'fps=2,scale=320:-2,blurdetect=block_width=32:block_height=32,signalstats,metadata=print:file=-', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const luz = [...datos.matchAll(/YAVG=([\d.]+)/g)].map((x) => Number(x[1]));
    const borroso = [...datos.matchAll(/lavfi\.blur=([\d.]+)/g)].map((x) => Number(x[1])).sort((a, b) => a - b);
    const media = luz.reduce((s, x) => s + x, 0) / (luz.length || 1);
    if (media < 50) console.warn(`Aviso: ${archivo} está oscuro (luz media ${Math.round(media)} de 255).`);
    if (borroso[Math.floor(borroso.length / 2)] > 8) console.warn(`Aviso: ${archivo} parece movido o desenfocado.`);
  });
  if (!filas.length) return;
  ffmpeg([...filas.flatMap((f) => ['-i', f.fila]), '-filter_complex', filas.length > 1 ? `vstack=inputs=${filas.length}` : 'null', path.join(carpeta, 'planos.jpg')]);
  filas.forEach((f) => rmSync(f.fila));
  console.log('planos.jpg: cada fila es un clip y cada imagen, un segundo (de 0 a 7):');
  filas.forEach((f, i) => console.log(`  Fila ${i + 1}: ${f.archivo} (${f.segundos} s)`));
  console.log('Mira que cada plano enseñe lo que dice su texto: nada de suelo, pies, techo, movidos ni caras de otros.');
}

// ---------- Montaje
const medios = pieza.medios.map((m) => (typeof m === 'string' ? { archivo: m } : { ...m }));
revisarClips([...tomas, ...tomasGancho, ...medios.map((m) => m.archivo)]);
if (process.argv.includes('--planos')) process.exit(0);
preparar();
rmSync(obra, { recursive: true, force: true });
hf(['init', 'obra', '--example', 'blank', '--resolution', 'portrait', '--non-interactive', '--skip-skills'], { cwd: carpeta, salida: 'ignore' });
mkdirSync(path.join(obra, 'medios'), { recursive: true });
mkdirSync(path.join(obra, 'audio'), { recursive: true });
const FILTRO_VOZ = 'highpass=f=80,afftdn=nf=-25,loudnorm=I=-14:TP=-1.5:LRA=11';

// 1. La base de cada versión: la voz (o el audio de la toma), cuánto dura y los subtítulos.
//    · voz: la nota de voz, recortada (scripts/montaje-video.mjs), mono, sin graves de fondo, con algo menos de ruido
//      y al volumen de las redes (-14 LUFS).
//    · hablado: los trozos que se quedan de la toma, pegados, con su sonido tratado igual. Si un gancho de prueba trae
//      su propia toma, sustituye a la primera frase de la toma principal.
const bases = {};
if (tipo === 'voz') {
  // Primero limpia y con los tiempos de la grabación; de ahí salen las palabras. Después, solo los trozos que se quedan
  // (recorte, pausas largas y frases quitadas), a su velocidad sin cambiarle el tono y al volumen de las redes.
  const limpia = path.join(obra, 'audio/voz.wav');
  ffmpeg(['-i', path.join(carpeta, pieza.voz), '-vn', '-ac', '1', '-ar', '48000', '-af', 'highpass=f=80,afftdn=nf=-25', limpia]);
  let palabras = transcripcionGuardada();
  if (!palabras) {
    ffmpeg(['-i', limpia, '-ac', '1', '-ar', '16000', path.join(obra, 'audio/voz-16k.wav')]);
    palabras = await transcribirParakeet(path.join(obra, 'audio/voz-16k.wav'));
  }
  palabras = palabras.map((p) => ({ text: String(p.text), start: Number(p.start), end: Number(p.end), ...(p.fuera ? { fuera: true } : {}) }));
  writeFileSync(path.join(carpeta, 'transcripcion.json'), JSON.stringify({ voz: pieza.voz, palabras }, null, 1));
  // Los trozos: los que diga la pieza (el estudio los guarda tal cual los ha enseñado) o los de su recorte.
  const tramos = pieza.tramos?.length ? pieza.tramos : tramosDeVoz({ duracion: duracion(limpia), ...(pieza.recorte ?? {}), palabras });
  if (!tramos.length) throw new Error('Con este recorte no queda nada de la voz: revisa "recorte" y las frases quitadas.');
  const filtros = tramos.map(([a, b], i) => {
    const largo = b - a;
    return `[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=${Math.max(0, largo - 0.01).toFixed(3)}:d=0.01[t${i}]`;
  });
  const unir = `${tramos.map((_, i) => `[t${i}]`).join('')}concat=n=${tramos.length}:v=0:a=1${velocidad !== 1 ? `,atempo=${velocidad}` : ''},loudnorm=I=-14:TP=-1.5:LRA=11[voz]`;
  ffmpeg(['-i', limpia, '-filter_complex', [...filtros, unir].join(';'), '-map', '[voz]', '-ar', '48000', path.join(obra, 'audio/voz-final.wav')]);
  const durVoz = duracion(path.join(obra, 'audio/voz-final.wav'));
  const cues = estilo.subtitulos ? subtitulosDeVoz(palabras, mapaVoz(tramos, velocidad)) : [];
  const quitado = duracion(limpia) - durVoz * velocidad;
  if (quitado > 0.3 || velocidad !== 1) console.log(`Voz: ${r2(duracion(limpia))} s grabados → ${r2(durVoz)} s en el vídeo (${r2(quitado)} s quitados, velocidad ${velocidad}).`);
  for (const g of ganchos) bases[g.letra] = { audio: 'audio/voz-final.wav', dura: durVoz, cues };
}
if (tipo === 'hablado') {
  await recortarTomas();
  const principal = tomas.flatMap((archivo) => recortes[archivo].trozos);
  // La primera frase de la toma principal: los trozos hasta la primera pausa larga o el primer punto.
  const primeras = transcripciones[tomas[0]];
  const finPrimera = primeras.find((p, i) => /[.?!…]$/.test(p.text) || (primeras[i + 1] && primeras[i + 1].start - p.end > 0.7))?.end ?? 0;
  for (const g of ganchos) {
    const trozos = g.hablado
      ? [...recortes[g.hablado].trozos, ...principal.filter((t) => !(t.archivo === tomas[0] && t.hasta <= finPrimera + 0.2))]
      : principal;
    const entradas = [...new Set(trozos.map((t) => t.archivo))];
    const cortes = trozos.map((t, i) => {
      const n = entradas.indexOf(t.archivo);
      return `[${n}:v]trim=${t.desde}:${t.hasta},setpts=PTS-STARTPTS,scale=${ANCHO}:${ALTO}:force_original_aspect_ratio=increase,crop=${ANCHO}:${ALTO},fps=30,setsar=1[v${i}];` +
        `[${n}:a]atrim=${t.desde}:${t.hasta},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${r2(Math.max(0, t.hasta - t.desde - 0.03))}:d=0.03[a${i}]`;
    });
    const unir = `${trozos.map((_, i) => `[v${i}][a${i}]`).join('')}concat=n=${trozos.length}:v=1:a=1[v][a0];[a0]${FILTRO_VOZ}[a]`;
    const video = `medios/hablado-${g.letra}.mp4`;
    const audio = `audio/voz-${g.letra}.wav`;
    const intermedio = path.join(obra, `medios/hablado-${g.letra}-sonido.mp4`);
    ffmpeg([...entradas.flatMap((a) => ['-i', path.join(carpeta, a)]), '-filter_complex', [...cortes, unir].join(';'), '-map', '[v]', '-map', '[a]',
      '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '1', intermedio.replace(/\.mp4$/, '.mkv')]);
    ffmpeg(['-i', intermedio.replace(/\.mp4$/, '.mkv'), '-an', '-c:v', 'copy', '-movflags', '+faststart', path.join(obra, video)]);
    ffmpeg(['-i', intermedio.replace(/\.mp4$/, '.mkv'), '-vn', '-c:a', 'pcm_s16le', path.join(obra, audio)]);
    rmSync(intermedio.replace(/\.mp4$/, '.mkv'));
    let t = 0;
    const palabras = trozos.flatMap((tr) => {
      const lista = palabrasDelTrozo(tr, t);
      t += tr.hasta - tr.desde;
      return lista;
    });
    const dura = duracion(path.join(obra, audio));
    const cues = estilo.subtitulos ? subtitulosDeVoz(palabras, mapaVoz([[0, dura]])) : [];
    bases[g.letra] = { audio, video, dura, cues, trozos };
  }
}

// 2. El tiempo de cada clip o foto.
//    · voz y rótulos: van uno detrás de otro. Los que traen «segundos» lo respetan; el resto se reparte lo que dura la
//      voz (sin voz, 3 segundos a velocidad normal). Un clip con texto dura al menos lo que se tarda en leerlo (sin voz se alarga; con voz, se avisa).
//    · hablado: son planos de recurso encima de la persona, durante «segundos» (3 si no se dice). Entran en el segundo
//      «en» de la toma tal cual se grabó (el que se ve en el estudio): al recortar, ese momento se mueve con su frase.
for (const m of medios.filter((m) => m.texto)) {
  const minimo = r2(lectura(m.texto) + 0.3);
  if (tipo === 'rotulos' && (m.segundos ?? 3) < minimo) m.segundos = minimo;
  else if (tipo !== 'rotulos' && m.segundos && m.segundos < minimo) console.warn(`Aviso: «${m.texto}» dura ${m.segundos} s y necesita ${minimo} s para leerse.`);
}
const duraBase = bases.a ? bases.a.dura + 0.6 : 0;
if (tipo === 'hablado') {
  medios.forEach((m) => {
    m.dura = r2(Math.max(m.segundos ?? 3, m.texto ? lectura(m.texto) + 0.3 : 0));
    if (m.en == null) console.warn(`Aviso: el plano ${m.archivo} no dice en qué segundo entra («en»); lo pongo al principio.`);
  });
} else {
  const fijos = medios.reduce((n, m) => n + (m.segundos ?? 0), 0);
  const libres = medios.filter((m) => !m.segundos).length;
  const total = tipo === 'voz' ? duraBase : fijos + libres * (3 / velocidad);
  const reparto = libres ? Math.max(1.5, (total - fijos) / libres) : 0;
  let t = 0;
  // Sin voz, el primer plano dura al menos lo que se tarda en leer el gancho más largo y, si lleva texto, también ese
  // texto: los dos están en pantalla a la vez.
  const primero = medios[0]?.texto ?? '';
  const minimoGancho =
    tipo === 'rotulos' ? Math.max(0, ...ganchos.map((g) => (g.texto ? lectura(`${g.texto} ${primero}`) + 0.4 : 0))) : 0;
  medios.forEach((m, i) => {
    m.inicio = r2(t);
    m.dura = r2(i === medios.length - 1 ? Math.max(1, total - t) : (m.segundos ?? reparto));
    if (i === 0) m.dura = r2(Math.max(m.dura, minimoGancho));
    t += m.dura;
  });
}

// 3. Cada clip, recortado a vertical y sin sonido; las fotos, algo más grandes para poder acercarlas despacio y
//    recortadas alrededor de la cara (si la hay), para que no se corte ni al acercarse.
const fotos = medios.filter((m) => !esClip(m.archivo));
const carasFotos = fotos.length ? await carasEnFotos(fotos.map((m) => path.join(carpeta, m.archivo))) : [];
fotos.forEach((m, i) => (m.medidas = carasFotos[i]));
// La cara, centrada en horizontal y a un tercio de altura (scripts/montaje-video.mjs: el estudio la enseña igual).
function recorteFoto(m) {
  const e = encuadreFoto(m.medidas, ANCHO * 1.25, ALTO * 1.25);
  if (e.grande) console.warn(`Aviso: en ${m.archivo} la cara es muy grande para el vídeo; mira la hoja.`);
  return e;
}
medios.forEach((m, i) => {
  const origen = path.join(carpeta, m.archivo);
  const numero = String(i + 1).padStart(2, '0');
  m.video = esClip(m.archivo);
  if (m.video) {
    const disponible = Math.max(0.5, duracion(origen) - (m.desde ?? 0));
    const lento = Math.min(1.5, Math.max(1, m.dura / disponible)); // si el clip es corto, se ralentiza un poco…
    const falta = Math.max(0, m.dura - disponible * lento); // …y si aún falta, se queda en la última imagen
    const filtro = [`scale=${ANCHO}:${ALTO}:force_original_aspect_ratio=increase`, `crop=${ANCHO}:${ALTO}`, 'fps=30', 'setsar=1', `setpts=${lento}*PTS`];
    if (falta > 0) filtro.push(`tpad=stop_mode=clone:stop_duration=${r2(falta + 0.2)}`);
    m.src = `medios/${numero}.mp4`;
    ffmpeg(['-ss', String(m.desde ?? 0), '-i', origen, '-t', String(m.dura + 0.2), '-vf', filtro.join(','), '-an', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(obra, m.src)]);
  } else {
    m.src = `medios/${numero}.jpg`;
    const { x, y, origen: centro } = recorteFoto(m);
    m.origen = centro;
    ffmpeg(['-i', origen, '-vf', `scale=${ANCHO * 1.25}:${ALTO * 1.25}:force_original_aspect_ratio=increase,crop=${ANCHO * 1.25}:${ALTO * 1.25}:${Math.round(x)}:${Math.round(y)}`, '-q:v', '2', path.join(obra, m.src)]);
  }
});
if (pieza.musica) copyFileSync(path.join(carpeta, pieza.musica), path.join(obra, 'audio', 'musica' + path.extname(pieza.musica)));

// 4. La composición (HTML) de cada versión. Zona segura: nada de texto en los 250 px de arriba ni en los 420 de abajo
//    (botones de la red).
function composicion(g) {
  const base = bases[g.letra];
  // En el hablado, cada plano de recurso entra cuando se dice lo que se decía en su segundo de la toma sin recortar.
  const planos = medios.map((m) => ({ ...m, inicio: tipo === 'hablado' ? enElRecorte(base.trozos, m.toma ?? tomas[0], m.en ?? 0) : m.inicio }));
  const total = r2(tipo === 'rotulos' ? planos.reduce((s, m) => Math.max(s, m.inicio + m.dura), 0) : base.dura + 0.6);
  const cues = base?.cues ?? [];
  const durGancho = r2(Math.min(Math.max(pieza.segundosGancho ?? 3.4, g.texto ? lectura(g.texto) + 0.4 : 0), total));
  const hablado = tipo === 'hablado';
  const html = `<!doctype html>
<html lang="es" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${ANCHO}, height=${ALTO}" />
<link href="${urlLetrasVideo()}" rel="stylesheet" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${ANCHO}px; height: ${ALTO}px; overflow: hidden; background: #000; }
  #root { position: relative; width: 100%; height: 100%; overflow: hidden; font-family: 'Inter Tight', system-ui, sans-serif; color: #fff; }
  .medio { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1; }
  .persona { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
  .velo { position: absolute; inset: 0; z-index: 2;
    background: linear-gradient(to bottom, rgba(0,0,0,${hablado ? '.25' : '.55'}) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) ${hablado ? '55%' : '48%'}, rgba(0,0,0,.62) 78%, rgba(0,0,0,.7) 100%); }
${cssTextosVideo(estilo, '', { acento: color.acento, superficie: color.superficie })}
  /* Aquí el centrado de un texto movido lo hace GSAP (xPercent/yPercent): el translate de CSS lo leería con el texto
     aún oculto, sin alto, y el texto bajaría medio alto. */
  .texto.movido { translate: none; }
  /* El giro también lo pone GSAP (rotation), por lo mismo. */
  .texto.girado { rotate: none; }
  .prueba { position: absolute; top: 150px; right: 60px; z-index: 4; padding: 12px 22px; border-radius: 999px; background: rgba(0,0,0,.6);
    font-size: 28px; font-weight: 700; letter-spacing: .08em; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${ANCHO}" data-height="${ALTO}">
${hablado ? `  <video id="persona" class="clip persona" src="${base.video}" muted playsinline data-start="0" data-duration="${r2(base.dura)}" data-track-index="0"></video>` : ''}
${planos
  .map((m, i) =>
    m.video
      ? `  <video id="m${i}" class="clip medio" src="${m.src}" muted playsinline data-start="${m.inicio}" data-duration="${m.dura}" data-track-index="${hablado ? 5 : 0}"></video>`
      : `  <img id="m${i}" class="clip medio" src="${m.src}" alt="" data-start="${m.inicio}" data-duration="${m.dura}" data-track-index="${hablado ? 5 : 0}" />`,
  )
  .join('\n')}
  <div class="velo"></div>
${g.texto ? `  <div id="gancho" class="clip texto ${hablado ? 'caja' : 'gancho'}${clasePosicion(g.posicion)}${claseFormato(g.formato)}" style="${estiloPosicion(g.posicion)} ${estiloFormato(g.formato)}" data-start="0" data-duration="${durGancho}" data-track-index="1"><span class="linea">${conEnfasis(g.texto)}</span></div>` : ''}
${planos
  .map((m, i) => (m.texto ? `  <div id="r${i}" class="clip texto rotulo${clasePosicion(m.posicion)}${claseFormato(m.formato)}" style="${estiloPosicion(m.posicion)} ${estiloFormato(m.formato)}" data-start="${m.inicio}" data-duration="${m.dura}" data-track-index="6"><span class="linea">${conEnfasis(m.texto)}</span></div>` : ''))
  .filter(Boolean)
  .join('\n')}
${cues
  .map((c, i) => `  <div id="c${i}" class="clip texto cue${clasePosicion(pieza.posicionSubtitulos)}${claseFormato(pieza.formatoSubtitulos)}" style="${estiloPosicion(pieza.posicionSubtitulos)} ${estiloFormato(pieza.formatoSubtitulos)}" data-start="${r2(c.inicio)}" data-duration="${r2(c.fin - c.inicio)}" data-track-index="2"><span class="linea">${c.palabras.map((p, n) => `<span id="c${i}w${n}">${escapar(n === c.palabras.length - 1 ? p.text.replace(/[.,;:]+$/, '') : p.text)}</span>`).join('')}</span></div>`)
  .join('\n')}
${pieza.vozDePrueba ? '  <div class="prueba">VOZ DE PRUEBA</div>' : ''}
${base ? `  <audio id="voz" class="clip" src="${base.audio}" data-start="0" data-duration="${r2(base.dura)}" data-track-index="3" data-volume="1"></audio>` : ''}
${pieza.musica ? `  <audio id="musica" class="clip" src="audio/musica${path.extname(pieza.musica)}" data-start="0" data-duration="${total}" data-track-index="4" data-volume="${base ? 0.12 : 0.6}" data-fade-in="0.4" data-fade-out="1"></audio>` : ''}
</div>
<script>
  const tl = gsap.timeline({ paused: true });
  gsap.set('.movido', { xPercent: -50, yPercent: -50 });
  ${JSON.stringify([
    ...(g.texto && formatoDe(g.formato)?.giro ? [['#gancho', formatoDe(g.formato).giro]] : []),
    ...planos.flatMap((m, i) => (m.texto && formatoDe(m.formato)?.giro ? [['#r' + i, formatoDe(m.formato).giro]] : [])),
    ...(formatoDe(pieza.formatoSubtitulos)?.giro ? cues.map((_, i) => ['#c' + i, formatoDe(pieza.formatoSubtitulos).giro]) : []),
  ])}.forEach(([id, giro]) => gsap.set(id, { rotation: giro }));
  const medios = ${JSON.stringify(planos.map((m, i) => ({ id: '#m' + i, inicio: m.inicio, dura: m.dura, video: m.video, texto: !!m.texto, origen: m.origen ?? '50% 45%' })))};
  const cues = ${JSON.stringify(cues.map((c, i) => ({ id: '#c' + i, inicio: r2(c.inicio), palabras: c.palabras.map((p, n) => ({ id: `#c${i}w${n}`, a: r2(p.a), b: r2(p.b) })) })))};
  medios.forEach((m, i) => {
    // Las fotos se acercan despacio para que no se vean quietas.
    if (!m.video) tl.fromTo(m.id, { scale: 1, transformOrigin: m.origen }, { scale: 1.1, duration: m.dura, ease: 'none' }, m.inicio);
    // El rótulo entra con calma y se queda quieto; sale un poco antes del corte para que no se monte con el siguiente.
    if (m.texto) {
      tl.fromTo('#r' + i, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, m.inicio + 0.1);
      tl.to('#r' + i, { opacity: 0, duration: 0.25, ease: 'power1.in' }, Math.max(m.inicio + 0.6, m.inicio + m.dura - 0.3));
    }
  });
  ${g.texto ? `tl.fromTo('#gancho', { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 0.05);
  tl.to('#gancho', { opacity: 0, duration: 0.25, ease: 'power1.in' }, ${r2(durGancho - 0.25)});` : ''}
  cues.forEach((c) => {
    tl.fromTo(c.id, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.14, ease: 'power3.out' }, c.inicio);
    c.palabras.forEach((p) => {
      tl.set(p.id, { color: '${formatoDe(pieza.formatoSubtitulos)?.resalte ?? estilo.resalte}' }, p.a);
      tl.set(p.id, { color: '${formatoDe(pieza.formatoSubtitulos)?.color ?? estilo.letra}' }, Math.max(p.b, p.a + 0.08));
    });
  });
  window.__timelines["main"] = tl;
  tl.seek(0);
</script>
</body>
</html>
`;
  return { html, total, cues };
}

// 5. Render de cada versión y hoja de fotogramas de la principal para revisarla de un vistazo.
function hoja(salida, total, destino) {
  const instantes = [0.6, total * 0.25, total * 0.5, total * 0.75, total - 0.7].map((s) => Math.max(0, s));
  instantes.forEach((s, i) => ffmpeg(['-ss', String(r2(s)), '-i', salida, '-frames:v', '1', '-vf', 'scale=360:640', path.join(obra, `f${i}.png`)]));
  ffmpeg([...instantes.flatMap((_, i) => ['-i', path.join(obra, `f${i}.png`)]), '-filter_complex', `hstack=inputs=${instantes.length}`, destino]);
  readdirSync(obra).filter((a) => /^f\d\.png$/.test(a)).forEach((a) => rmSync(path.join(obra, a)));
}
const hechos = [];
for (const g of ganchos) {
  const { html, total, cues } = composicion(g);
  writeFileSync(path.join(obra, 'index.html'), html);
  const nombre = g.letra === 'a' ? 'video.mp4' : `video-${g.letra}.mp4`;
  const salida = path.join(carpeta, nombre);
  console.log(`\nRenderizando ${nombre}${g.texto ? ` (gancho: «${g.texto.replace(/\*/g, '')}»)` : ''}…`);
  hf(['render', '--output', salida, '--fps', '30', '--quality', 'standard']);
  hoja(salida, total, path.join(carpeta, g.letra === 'a' ? 'hoja.png' : `hoja-${g.letra}.png`));
  hechos.push({ nombre, gancho: g.texto, segundos: r2(duracion(salida)), mb: r2(statSync(salida).size / 1048576), cues });
}

for (const h of hechos) console.log(`\n${h.nombre} (${h.segundos} s, ${h.mb} MB)${h.gancho ? ` · gancho: «${h.gancho.replace(/\*/g, '')}»` : ''}`);
console.log(`\nHojas de fotogramas en ${carpeta} (hoja.png${hechos.length > 1 ? ', hoja-b.png…' : ''}).`);
if (hechos[0].cues.length) console.log('Subtítulos: ' + hechos[0].cues.map((c) => c.palabras.map((p) => p.text).join(' ')).join(' / '));
if (tipo !== 'rotulos') console.log('Si alguna palabra está mal escrita, corrígela en transcripcion.json y vuelve a ejecutar.');
if (tipo === 'hablado') console.log('Si sobra o falta una frase, cámbialo en recorte.json (trozos que se quedan) y vuelve a ejecutar.');
if (hechos.length > 1) {
  writeFileSync(path.join(carpeta, 'ganchos.txt'), hechos.map((h) => `${h.nombre}\t${(h.gancho ?? '').replace(/\*/g, '')}`).join('\n') + '\n');
  console.log('ganchos.txt: qué gancho lleva cada versión (para apuntar el ganador en Notion).');
}
// La voz clonada es voz hecha con IA: el vídeo se publica con la etiqueta de IA de cada red (y Etiqueta IA en Notion).
if (pieza.vozClonada) console.log('Voz clonada: al publicarlo, con la etiqueta de IA de cada red y la casilla Etiqueta IA de la pieza en Notion.');
