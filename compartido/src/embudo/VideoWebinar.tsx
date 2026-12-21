import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useEmbudo } from './contexto';

// Vídeo del webinar (contenido.json → enlaces.webinar): Mux (el que usamos), YouTube, Vimeo o archivo .mp4, o aviso de 'muy pronto'
// si aún no hay enlace. Reproductor es la caja del vídeo sola (también la usa el curso). Con onProgreso informa del % visto de verdad (segundos distintos reproducidos,
// así que arrastrar la barra hasta el final no cuenta).

type Progreso = (porcentaje: number) => void;

type JugadorYT = {
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  playVideo(): void;
  pauseVideo(): void;
  seekTo(segundos: number, permitirBuscar: boolean): void;
  mute(): void;
  unMute(): void;
};

declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, opciones: object) => JugadorYT };
    onYouTubeIframeAPIReady?: () => void;
    Hls?: (new (opciones?: object) => { loadSource(src: string): void; attachMedia(v: HTMLVideoElement): void; destroy(): void }) & {
      isSupported(): boolean;
    };
    Vimeo?: { Player: new (el: HTMLIFrameElement) => { on(evento: string, cb: (d: { seconds: number; duration: number }) => void): void } };
  }
}

function cargarScript(src: string): Promise<void> {
  return new Promise((ok, mal) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => ok();
    s.onerror = () => mal(new Error(src));
    document.head.appendChild(s);
  });
}

/** Lleva la cuenta de los segundos vistos y avisa cuando cambia el porcentaje. */
function contador(onProgreso?: Progreso) {
  const vistos = new Set<number>();
  let ultimo = -1;
  return (segundo: number, duracion: number) => {
    if (!onProgreso || !(duracion > 0) || segundo < 0) return;
    vistos.add(Math.floor(segundo));
    const p = Math.min(100, Math.round((vistos.size / Math.max(1, Math.floor(duracion))) * 100));
    if (p !== ultimo) onProgreso((ultimo = p));
  };
}

const marco = 'absolute inset-0 h-full w-full border-0';

const minutos = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

type Estado = 'inicio' | 'play' | 'pausa' | 'fin';

/** Sigue si la caja del vídeo está en pantalla completa y la pone o la quita. */
function usePantallaCompleta(caja: React.RefObject<HTMLDivElement | null>) {
  const [activa, setActiva] = useState(false);
  const posible = typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);
  useEffect(() => {
    const cambio = () => setActiva(document.fullscreenElement === caja.current);
    document.addEventListener('fullscreenchange', cambio);
    return () => document.removeEventListener('fullscreenchange', cambio);
  }, [caja]);
  const alternar = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else caja.current?.requestFullscreen().catch(() => {});
  };
  return { activa, posible, alternar };
}

/** Capa que recoge los toques: portada antes de empezar y al terminar, y el botón grande de reproducir. */
function Portada({
  estado,
  imagen,
  rellenar,
  onAlternar,
}: {
  estado: Estado;
  imagen: string;
  /** La miniatura de YouTube trae franjas negras: se rellena la caja. La de Mux se ve entera. */
  rellenar?: boolean;
  onAlternar: () => void;
}) {
  const portada = estado === 'inicio' || estado === 'fin';
  return (
    <button
      type="button"
      onClick={onAlternar}
      aria-label={estado === 'play' ? 'Pausa' : 'Reproducir'}
      className="absolute inset-0 h-full w-full cursor-pointer border-0 bg-transparent p-0"
    >
      {portada && imagen && (
        <img src={imagen} alt="" className={`absolute inset-0 h-full w-full bg-black ${rellenar ? 'object-cover' : 'object-contain'}`} />
      )}
      {estado !== 'play' && (
        <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm sm:h-20 sm:w-20">
          {estado === 'fin' ? (
            <svg viewBox="0 0 24 24" className="h-7 w-7 sm:h-8 sm:w-8" fill="currentColor" aria-hidden="true">
              <path d="M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 sm:h-8 sm:w-8" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </span>
      )}
    </button>
  );
}

/** Nuestra barra de controles: reproducir/pausa, barra de tiempo, sonido y pantalla completa. Sin botón de descarga. */
function Mandos({
  estado,
  tiempo,
  silencio,
  completa,
  onAlternar,
  onBuscar,
  onSonido,
}: {
  estado: Estado;
  tiempo: { t: number; d: number };
  silencio: boolean;
  completa: ReturnType<typeof usePantallaCompleta>;
  onAlternar: () => void;
  onBuscar: (segundo: number) => void;
  onSonido: () => void;
}) {
  const boton = 'flex h-9 w-9 flex-none items-center justify-center rounded-full text-white hover:bg-white/15';
  const buscar = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tiempo.d) return;
    const r = e.currentTarget.getBoundingClientRect();
    onBuscar(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * tiempo.d);
  };
  return (
    <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-6 text-white sm:gap-3 sm:px-4 sm:pb-3">
      <button type="button" onClick={onAlternar} className={boton} aria-label={estado === 'play' ? 'Pausa' : 'Reproducir'}>
        {estado === 'play' ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>
      <div className="group relative h-6 flex-1 cursor-pointer" onClick={buscar} role="presentation">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-white/30">
          <div className="h-full rounded-full bg-white" style={{ width: `${tiempo.d ? (tiempo.t / tiempo.d) * 100 : 0}%` }} />
        </div>
      </div>
      <span className="flex-none text-[11px] font-medium tabular-nums opacity-90">
        {minutos(tiempo.t)} / {minutos(tiempo.d)}
      </span>
      <button type="button" onClick={onSonido} className={boton} aria-label={silencio ? 'Activar sonido' : 'Silenciar'}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          {silencio ? (
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z" />
          ) : (
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" />
          )}
        </svg>
      </button>
      {completa.posible && (
        <button type="button" onClick={completa.alternar} className={boton} aria-label={completa.activa ? 'Salir de pantalla completa' : 'Pantalla completa'}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            {completa.activa ? (
              <path d="M5 16h3v3h2v-5H5zm3-8H5v2h5V5H8zm6 11h2v-3h3v-2h-5zm2-11V5h-2v5h5V8z" />
            ) : (
              <path d="M7 14H5v5h5v-2H7zm-2-4h2V7h3V5H5zm12 7h-3v2h5v-5h-2zM14 5v2h3v3h2V5z" />
            )}
          </svg>
        </button>
      )}
    </div>
  );
}

const HLS_JS = 'https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.js';

/**
 * Vídeo alojado en Mux (plan gratuito: hasta 10 vídeos y 100.000 minutos al mes). Se ve entero, tal cual se subió, con
 * nuestros controles y nuestra portada: sin marca, sin botón de descarga y sin vídeos sugeridos. Llega en streaming
 * (HLS): la calidad se adapta a la conexión y empieza al momento. Safari lo reproduce solo; el resto, con hls.js.
 */
function Mux({ id, titulo, onProgreso }: { id: string; titulo: string; onProgreso?: Progreso }) {
  const caja = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [estado, setEstado] = useState<Estado>('inicio');
  const [tiempo, setTiempo] = useState({ t: 0, d: 0 });
  const [silencio, setSilencio] = useState(false);
  const completa = usePantallaCompleta(caja);
  const marcar = useRef(contador(onProgreso));
  useEffect(() => {
    marcar.current = contador(onProgreso);
  }, [onProgreso]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const src = `https://stream.mux.com/${id}.m3u8`;
    let hls: { destroy(): void } | undefined;
    let vivo = true;
    if (v.canPlayType('application/vnd.apple.mpegurl')) v.src = src;
    else
      cargarScript(HLS_JS)
        .then(() => {
          const H = window.Hls;
          if (!vivo || !H) return;
          if (!H.isSupported()) {
            v.src = src;
            return;
          }
          const h = new H({ capLevelToPlayerSize: true });
          h.loadSource(src);
          h.attachMedia(v);
          hls = h;
        })
        .catch(() => {
          v.src = src;
        });
    return () => {
      vivo = false;
      hls?.destroy();
    };
  }, [id]);

  const alternar = () => {
    const v = video.current;
    if (!v) return;
    if (estado === 'play') return v.pause();
    if (estado === 'fin') v.currentTime = 0;
    v.play().catch(() => {});
  };

  return (
    <div ref={caja} className={`${marco} overflow-hidden bg-black`} onContextMenu={(e) => e.preventDefault()}>
      <video
        ref={video}
        className="absolute inset-0 h-full w-full object-contain"
        title={titulo}
        playsInline
        preload="metadata"
        disablePictureInPicture
        controlsList="nodownload"
        onLoadedMetadata={(e) => setTiempo({ t: e.currentTarget.currentTime, d: e.currentTarget.duration })}
        onTimeUpdate={(e) => {
          const { currentTime: t, duration: d } = e.currentTarget;
          marcar.current(t, d);
          setTiempo({ t, d });
        }}
        onPlay={() => setEstado('play')}
        onPause={(e) => setEstado(e.currentTarget.ended ? 'fin' : 'pausa')}
        onEnded={() => setEstado('fin')}
      />
      <Portada estado={estado} imagen={`https://image.mux.com/${id}/thumbnail.jpg?width=1280`} onAlternar={alternar} />
      {estado !== 'inicio' && (
        <Mandos
          estado={estado}
          tiempo={tiempo}
          silencio={silencio}
          completa={completa}
          onAlternar={alternar}
          onBuscar={(t) => {
            const v = video.current;
            if (!v) return;
            v.currentTime = t;
            setTiempo((x) => ({ ...x, t }));
            if (estado === 'fin') setEstado('pausa');
          }}
          onSonido={() => {
            const v = video.current;
            if (!v) return;
            v.muted = !silencio;
            setSilencio(!silencio);
          }}
        />
      )}
    </div>
  );
}

/**
 * YouTube sin la marca de YouTube: sin sus controles, con los nuestros encima. El iframe es tres veces más alto que la
 * caja y se ve solo su tercio central, así que el título, el logo, «Ver en YouTube» y «Más vídeos» (que YouTube pone en
 * los bordes del iframe) quedan fuera. Una capa encima recoge los toques, para que nadie llegue a YouTube desde el
 * vídeo. Antes de empezar y al terminar se ve nuestra portada (al final se para medio segundo antes, sin la pantalla de
 * vídeos sugeridos). Si el navegador no deja empezar desde nuestro botón, se deja tocar el de YouTube.
 */
function YouTube({ id, titulo, onProgreso }: { id: string; titulo: string; onProgreso?: Progreso }) {
  const caja = useRef<HTMLDivElement>(null);
  const hueco = useRef<HTMLDivElement>(null);
  const jugador = useRef<JugadorYT | null>(null);
  const [listo, setListo] = useState(false);
  const [estado, setEstado] = useState<Estado>('inicio');
  const [tiempo, setTiempo] = useState({ t: 0, d: 0 });
  const [silencio, setSilencio] = useState(false);
  const [directo, setDirecto] = useState(false);
  const completa = usePantallaCompleta(caja);

  useEffect(() => {
    const marcar = contador(onProgreso);
    let sondeo: ReturnType<typeof setInterval> | undefined;
    let vivo = true;
    const crear = () => {
      if (!vivo || !hueco.current || !window.YT) return;
      const p = new window.YT.Player(hueco.current, {
        videoId: id,
        width: '100%',
        height: '100%',
        host: 'https://www.youtube-nocookie.com',
        playerVars: { controls: 0, disablekb: 1, fs: 0, rel: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1 },
        events: {
          onReady: () => {
            jugador.current = p;
            setListo(true);
            setTiempo({ t: 0, d: p.getDuration() });
          },
          onStateChange: (e: { data: number }) => {
            clearInterval(sondeo);
            if (e.data === 1) {
              setEstado('play');
              setDirecto(false);
              sondeo = setInterval(() => {
                const t = p.getCurrentTime();
                const d = p.getDuration();
                marcar(t, d);
                setTiempo({ t, d });
                // Para justo antes del final: así YouTube no enseña su pantalla de vídeos sugeridos.
                if (d > 0 && t >= d - 0.6) {
                  clearInterval(sondeo);
                  p.pauseVideo();
                  setEstado('fin');
                }
              }, 250);
            } else if (e.data === 2) {
              setEstado((s) => (s === 'fin' ? s : 'pausa'));
            } else if (e.data === 0) {
              setEstado('fin');
            }
          },
        },
      });
    };
    if (window.YT?.Player) crear();
    else {
      const previo = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previo?.();
        crear();
      };
      cargarScript('https://www.youtube.com/iframe_api').catch(() => {});
    }
    return () => {
      vivo = false;
      clearInterval(sondeo);
    };
  }, [id, onProgreso]);

  const alternar = useCallback(() => {
    const p = jugador.current;
    if (!p) return;
    if (estado === 'play') return p.pauseVideo();
    if (estado === 'fin') p.seekTo(0, true);
    p.playVideo();
    // Algunos móviles no dejan empezar un vídeo desde fuera de su reproductor: entonces se toca el de YouTube.
    setTimeout(() => {
      const s = p.getPlayerState();
      if (s !== 1 && s !== 3) setDirecto(true);
    }, 1500);
  }, [estado]);

  const buscar = (t: number) => {
    const p = jugador.current;
    if (!p) return;
    p.seekTo(t, true);
    setTiempo((x) => ({ ...x, t }));
    if (estado === 'fin') setEstado('pausa');
  };

  const sonido = () => {
    const p = jugador.current;
    if (!p) return;
    if (silencio) p.unMute();
    else p.mute();
    setSilencio(!silencio);
  };

  return (
    <div ref={caja} className={`${marco} overflow-hidden bg-black`}>
      <div className={`absolute inset-x-0 top-[-100%] h-[300%] ${directo ? '' : 'pointer-events-none'}`} aria-hidden={!directo}>
        <div ref={hueco} className="h-full w-full" title={titulo} />
      </div>

      {!directo && <Portada estado={estado} imagen={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} rellenar onAlternar={alternar} />}

      {listo && estado !== 'inicio' && !directo && (
        <Mandos
          estado={estado}
          tiempo={tiempo}
          silencio={silencio}
          completa={completa}
          onAlternar={alternar}
          onBuscar={buscar}
          onSonido={sonido}
        />
      )}
    </div>
  );
}

function Vimeo({ id, hash, titulo, onProgreso }: { id: string; hash?: string; titulo: string; onProgreso?: Progreso }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (!onProgreso) return;
    const marcar = contador(onProgreso);
    cargarScript('https://player.vimeo.com/api/player.js')
      .then(() => {
        if (!ref.current || !window.Vimeo) return;
        new window.Vimeo.Player(ref.current).on('timeupdate', (d) => marcar(d.seconds, d.duration));
      })
      .catch(() => {});
  }, [onProgreso]);
  return (
    <iframe
      ref={ref}
      className={marco}
      src={`https://player.vimeo.com/video/${id}${hash ? `?h=${hash}` : ''}`}
      title={titulo}
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
    />
  );
}

function Archivo({ url, onProgreso }: { url: string; onProgreso?: Progreso }) {
  const marcar = useRef(contador(onProgreso)).current;
  return (
    <video
      className={marco}
      src={url}
      controls
      controlsList="nodownload"
      disablePictureInPicture
      onContextMenu={(e) => e.preventDefault()}
      playsInline
      preload="metadata"
      onTimeUpdate={(e) => marcar(e.currentTarget.currentTime, e.currentTarget.duration)}
    />
  );
}

/** Vídeo de Mux, YouTube, Vimeo o archivo .mp4 en una caja 16:9. Sin enlace pinta `pronto` (el aviso de "muy pronto"). */
export function Reproductor({
  url,
  titulo,
  pronto,
  onProgreso,
}: {
  url: string;
  titulo: string;
  pronto?: ReactNode;
  onProgreso?: Progreso;
}) {
  const yt = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  // Mux: el enlace de reproducción (stream.mux.com/ID.m3u8 o player.mux.com/ID) o el «Playback ID» solo.
  const mux = url.match(/(?:stream|player|image)\.mux\.com\/([A-Za-z0-9]{20,})/) ?? url.trim().match(/^([A-Za-z0-9]{30,})$/);
  return (
    <div className="relative aspect-video overflow-hidden rounded-[22.5px] border border-[color:var(--form-borde)] bg-superficie">
      {!url ? (
        pronto
      ) : yt ? (
        <YouTube id={yt[1]} titulo={titulo} onProgreso={onProgreso} />
      ) : mux ? (
        <Mux id={mux[1]} titulo={titulo} onProgreso={onProgreso} />
      ) : vm ? (
        <Vimeo id={vm[1]} hash={vm[2]} titulo={titulo} onProgreso={onProgreso} />
      ) : (
        <Archivo url={url} onProgreso={onProgreso} />
      )}
    </div>
  );
}

export default function VideoWebinar({ onProgreso }: { onProgreso?: Progreso }) {
  const { contenido, video: url } = useEmbudo();
  const t = contenido.webinar;
  return (
    <Reproductor
      url={url}
      titulo={t.titulo.replaceAll('*', '')}
      onProgreso={onProgreso}
      pronto={
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <span className="text-[11px] font-bold uppercase text-acento">{t.prontoEtiqueta}</span>
          <p className="titular text-xl font-bold sm:text-3xl">{t.prontoTitulo}</p>
          <p className="text-sm font-medium text-secundario">{t.prontoTexto}</p>
        </div>
      }
    />
  );
}
