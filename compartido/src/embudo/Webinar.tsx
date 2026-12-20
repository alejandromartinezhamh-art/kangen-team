import { PieLegal } from '../Legal';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { ConfigPersona } from '../tipos';
import { useEmbudo } from './contexto';
import VideoWebinar from './VideoWebinar';
import Enfasis from './Enfasis';

// Página del webinar (/webinar, el enlace del email). Textos: contenido.json → webinar.

// Id del lead: llega en el enlace del email (?l=) o se guardó al terminar el cuestionario.
function useIdLead() {
  const [params] = useSearchParams();
  const [id] = useState(() => {
    const deUrl = params.get('l') ?? '';
    if (/^[a-z0-9]{6,40}$/i.test(deUrl)) return deUrl;
    try {
      return localStorage.getItem('lead_id') ?? '';
    } catch {
      return '';
    }
  });
  return id;
}

/** Apunta un evento del lead en la hoja (abrir el webinar, verlo, pulsar WhatsApp). */
function evento(persona: ConfigPersona, id: string, nombre: string) {
  if (!id) return;
  fetch('/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tipo: 'evento', evento: nombre, id, persona: persona.id }),
    keepalive: true,
  }).catch(() => {});
}

const CLAVE_VISTO = 'webinar_visto';

export default function Webinar() {
  const { persona, contenido, porcentajeWhatsapp, video } = useEmbudo();
  const id = useIdLead();
  const hayVideo = Boolean(video);
  const [visto, setVisto] = useState(0);
  // Sin vídeo todavía, el botón sale desde el principio; con vídeo, al llegar al porcentaje (o si ya lo vio antes).
  const [desbloqueado, setDesbloqueado] = useState(() => {
    if (!hayVideo) return true;
    try {
      return localStorage.getItem(CLAVE_VISTO) === '1';
    } catch {
      return false;
    }
  });
  const avisado = useRef(desbloqueado);

  // Apunta en la hoja que ha abierto el webinar (para el recordatorio y para saber a quién escribir).
  useEffect(() => evento(persona, id, 'webinar_abierto'), [persona, id]);

  const onProgreso = useCallback(
    (p: number) => {
      setVisto(p);
      if (p < porcentajeWhatsapp || avisado.current) return;
      avisado.current = true;
      setDesbloqueado(true);
      try {
        localStorage.setItem(CLAVE_VISTO, '1');
      } catch {
        // sin almacenamiento: la próxima vez tendrá que llegar otra vez al porcentaje
      }
      evento(persona, id, 'webinar_visto');
    },
    [persona, id, porcentajeWhatsapp],
  );

  const t = contenido.webinar;
  const whatsapp = persona.whatsapp
    ? `https://wa.me/${persona.whatsapp}?text=${encodeURIComponent(t.mensajeWhatsapp)}`
    : '';

  return (
    <>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-[18px] pt-[18px] text-xs font-bold uppercase sm:px-8">
        <Link to="/" className="no-underline">{contenido.general.marca}</Link>
        <span className="text-secundario">{t.barra}</span>
      </div>

      <header className="mx-auto max-w-6xl px-[18px] pb-10 pt-12 text-center sm:px-8 sm:pt-20">
        <p className="mb-3 text-[11px] font-bold uppercase text-acento">{t.etiqueta}</p>
        <h1 className="mx-auto max-w-4xl text-[clamp(2rem,9vw,4.6rem)] font-bold leading-[0.95] [text-wrap:balance]">
          <Enfasis texto={t.titulo} />
        </h1>
        <p className="mx-auto mt-6 max-w-2xl font-medium leading-relaxed text-secundario [text-wrap:pretty] sm:text-lg">{t.texto}</p>
      </header>

      <main className="mx-auto max-w-6xl px-[18px] sm:px-8">
        <VideoWebinar onProgreso={hayVideo ? onProgreso : undefined} />

        {hayVideo && !desbloqueado && (
          <div className="mx-auto mt-4 flex max-w-md items-center gap-4 text-[11px] font-bold uppercase text-secundario lg:max-w-none">
            <span className="flex-none">
              {t.visto} {visto} %
            </span>
            <div className="h-[2px] flex-1 bg-[color:var(--form-borde)]" aria-hidden="true">
              <div className="h-full bg-acento transition-[width] duration-500" style={{ width: `${visto}%` }} />
            </div>
          </div>
        )}

        <hr className="my-12 border-0 border-t border-dashed border-linea sm:my-24" />

        {/* En móvil y tableta todo va centrado, como el vídeo; en ordenador, dos columnas alineadas a la izquierda. */}
        <section className="grid gap-8 pb-16 text-center sm:pb-28 lg:grid-cols-[1fr_1.2fr] lg:items-start lg:gap-10 lg:text-left">
          <div className="mx-auto max-w-xl lg:mx-0 lg:max-w-none">
            <p className="mb-5 flex items-center justify-center gap-3 text-[11px] font-bold uppercase text-acento lg:mb-6 lg:justify-start">
              <span>01</span>
              <span className="h-px w-8 bg-acento" aria-hidden="true" />
              <span>{t.siguienteEtiqueta}</span>
            </p>
            <h2 className="text-[clamp(1.8rem,8vw,3rem)] font-bold leading-[0.95] [text-wrap:balance]">
              <Enfasis texto={t.siguienteTitulo} />
            </h2>
            <p className="mt-5 font-medium leading-relaxed text-secundario [text-wrap:pretty] lg:mt-6">
              {!desbloqueado ? t.textoAntes : whatsapp ? t.textoWhatsapp : t.textoSinWhatsapp}
            </p>
          </div>
          <div className="mx-auto w-full max-w-md lg:mx-0 lg:max-w-none lg:pt-12">
            {desbloqueado && whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener"
                onClick={() => evento(persona, id, 'whatsapp_clic')}
                className="flex min-h-[60px] w-full items-center justify-center gap-3 rounded-[36px] border border-texto bg-texto px-6 lg:min-h-[64px] lg:justify-between lg:gap-4 lg:px-7 text-[14px] font-bold uppercase leading-[1.15] text-fondo no-underline transition hover:bg-[color:var(--color-texto-hover)]"
              >
                <span>{t.boton}</span>
                <span className="text-[11px] opacity-60">→</span>
              </a>
            ) : !desbloqueado ? (
              <div
                className="flex min-h-[60px] w-full items-center justify-center gap-3 rounded-[36px] border border-dashed border-linea px-6 lg:min-h-[64px] lg:justify-between lg:gap-4 lg:px-7 text-[14px] font-bold uppercase leading-[1.15] text-secundario"
                aria-disabled="true"
              >
                <span>{t.bloqueado}</span>
                <span className="text-[11px]">{visto} %</span>
              </div>
            ) : null}
            <p className="mt-5 text-[11px] font-medium uppercase leading-relaxed text-secundario [text-wrap:pretty] lg:mt-6">{t.aviso}</p>
          </div>
        </section>
      </main>

      <PieLegal persona={persona} />
    </>
  );
}
