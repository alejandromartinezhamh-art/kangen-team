// Transcripción palabra a palabra con Parakeet (sherpa-onnx), sin pasar por huggingface.co.
// scripts/video.mjs transcribe con `hyperframes transcribe`, que baja el modelo de huggingface.co. Las sesiones en la nube
// no llegan a ese sitio, así que, si no está, se usa esto: el mismo modelo (Parakeet TDT 0.6B v3, multilingüe) de la copia
// que publica sherpa-onnx en GitHub, y el mismo motor que instala HyperFrames desde npm.
// Uso suelto: node scripts/transcribir.mjs <audio> [salida.json]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const VERSION_MOTOR = '1.13.8';
const MODELO = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2';
const cache = path.join(process.env.XDG_CACHE_HOME ?? path.join(os.homedir(), '.cache'), 'kangen');
const carpetaModelo = path.join(cache, 'parakeet-tdt-0.6b-v3-int8');
const archivos = ['encoder.int8.onnx', 'decoder.int8.onnx', 'joiner.int8.onnx', 'tokens.txt'];

function motor() {
  // El que ya haya instalado HyperFrames, o uno propio desde npm.
  const hf = path.join(os.homedir(), '.cache', 'hyperframes', 'optional');
  const candidatos = existsSync(hf) ? readdirSync(hf).filter((d) => d.startsWith('sherpa-onnx-node@')).map((d) => path.join(hf, d)) : [];
  candidatos.push(path.join(cache, 'sherpa'));
  for (const base of candidatos) if (existsSync(path.join(base, 'node_modules', 'sherpa-onnx-node'))) return createRequire(path.join(base, 'x.js'))('sherpa-onnx-node');
  const propio = path.join(cache, 'sherpa');
  mkdirSync(propio, { recursive: true });
  console.log('Instalando el motor de reconocimiento de voz (solo la primera vez)…');
  execFileSync('npm', ['install', '--prefix', propio, '--no-audit', '--no-fund', `sherpa-onnx-node@${VERSION_MOTOR}`], { stdio: 'inherit' });
  return createRequire(path.join(propio, 'x.js'))('sherpa-onnx-node');
}

export function instalarModelo() {
  if (archivos.every((a) => existsSync(path.join(carpetaModelo, a)))) return;
  console.log('Bajando el modelo de reconocimiento de voz de GitHub (unos 490 MB, solo la primera vez)…');
  const temporal = `${carpetaModelo}.bajando`;
  rmSync(temporal, { recursive: true, force: true });
  mkdirSync(temporal, { recursive: true });
  execFileSync('bash', ['-c', `curl -sSfL "${MODELO}" | tar -xj -C "${temporal}" --strip-components=1`], { stdio: 'inherit' });
  rmSync(carpetaModelo, { recursive: true, force: true });
  mkdirSync(carpetaModelo, { recursive: true });
  for (const a of archivos) execFileSync('mv', [path.join(temporal, a), path.join(carpetaModelo, a)]);
  rmSync(temporal, { recursive: true, force: true });
}

// Parte el audio en ventanas de hasta 24 s, cortando en el momento más callado cerca del final de cada una.
function ventanas(muestras, frecuencia) {
  const lista = [];
  const paso = Math.round(frecuencia * 0.05);
  let inicio = 0;
  while (inicio < muestras.length) {
    let fin = Math.min(muestras.length, inicio + frecuencia * 24);
    if (fin < muestras.length) {
      let mejor = fin;
      let menor = Infinity;
      for (let t = fin - frecuencia * 6; t < fin; t += paso) {
        let energia = 0;
        for (let i = t; i < t + paso; i++) energia += muestras[i] * muestras[i];
        if (energia < menor) [menor, mejor] = [energia, t + Math.round(paso / 2)];
      }
      fin = mejor;
    }
    lista.push({ desde: inicio, hasta: fin });
    inicio = fin;
  }
  return lista;
}

// Devuelve [{ id, text, start, end }], como el transcript.json de HyperFrames. El audio, en WAV.
export async function transcribirParakeet(audio) {
  instalarModelo();
  const sherpa = motor();
  const reconocedor = new sherpa.OfflineRecognizer({
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: {
      transducer: Object.fromEntries(['encoder', 'decoder', 'joiner'].map((p) => [p, path.join(carpetaModelo, `${p}.int8.onnx`)])),
      tokens: path.join(carpetaModelo, 'tokens.txt'),
      numThreads: Math.max(1, Math.min(4, os.cpus().length)),
      provider: 'cpu',
      modelType: 'nemo_transducer',
      debug: 0,
    },
  });
  const onda = sherpa.readWave(audio);
  const palabras = [];
  for (const v of ventanas(onda.samples, onda.sampleRate)) {
    const flujo = reconocedor.createStream();
    flujo.acceptWaveform({ sampleRate: onda.sampleRate, samples: onda.samples.subarray(v.desde, v.hasta) });
    reconocedor.decode(flujo);
    const r = reconocedor.getResult(flujo);
    const desplazamiento = v.desde / onda.sampleRate;
    (r.tokens ?? []).forEach((texto, i) => {
      const inicio = desplazamiento + (r.timestamps?.[i] ?? 0);
      const fin = inicio + (r.durations?.[i] || 0.08);
      if (texto.startsWith(' ') || !palabras.length) palabras.push({ text: texto.trim(), start: inicio, end: fin });
      else Object.assign(palabras.at(-1), { text: palabras.at(-1).text + texto, end: fin });
    });
  }
  ajustarAlSonido(palabras, onda.samples, onda.sampleRate);
  const ms = (s) => Math.round(s * 1000) / 1000;
  return palabras.filter((p) => p.text).map((p, i) => ({ id: `w${i}`, text: p.text, start: ms(p.start), end: ms(p.end) }));
}

// El modelo alarga la última palabra de cada frase hasta la siguiente (se come el silencio de en medio), y para recortar
// pausas hace falta saber dónde acaba de verdad la voz. Se mira el volumen cada 10 ms: el principio y el final de cada
// palabra se ajustan a donde hay voz.
function ajustarAlSonido(palabras, muestras, frecuencia) {
  const paso = Math.round(frecuencia / 100);
  const db = [];
  for (let i = 0; i + paso <= muestras.length; i += paso) {
    let e = 0;
    for (let k = i; k < i + paso; k++) e += muestras[k] * muestras[k];
    db.push(10 * Math.log10(e / paso + 1e-10));
  }
  if (!db.length) return;
  const orden = [...db].sort((a, b) => a - b);
  const fondo = orden[Math.floor(orden.length * 0.1)];
  const voz = orden[Math.floor(orden.length * 0.9)];
  const umbral = fondo + 0.25 * (voz - fondo);
  const hayVoz = (t) => (db[Math.floor(t * 100)] ?? -Infinity) > umbral;
  palabras.forEach((p, i) => {
    const siguiente = palabras[i + 1]?.start ?? db.length / 100;
    p.end = Math.min(p.end, siguiente);
    let fin = p.end;
    while (fin - 0.01 > p.start + 0.06 && !hayVoz(fin - 0.01)) fin -= 0.01;
    // Un poco de cola: las consonantes finales (s, n) se oyen bajito.
    p.end = Math.min(p.end, fin + 0.04);
    let inicio = p.start;
    while (inicio + 0.01 < p.end - 0.06 && !hayVoz(inicio)) inicio += 0.01;
    p.start = Math.max(p.start, inicio - 0.02);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const [audio, salida] = process.argv.slice(2);
  if (!audio) {
    console.error('Uso: node scripts/transcribir.mjs <audio> [salida.json]');
    process.exit(1);
  }
  // Pasa el audio a WAV mono de 16 kHz, que es lo que espera el modelo.
  const wav = path.join(os.tmpdir(), `transcribir-${process.pid}.wav`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', audio, '-vn', '-ac', '1', '-ar', '16000', wav]);
  const palabras = await transcribirParakeet(wav);
  rmSync(wav);
  if (salida) writeFileSync(salida, JSON.stringify(palabras, null, 2));
  console.log(palabras.map((p) => p.text).join(' '));
}
