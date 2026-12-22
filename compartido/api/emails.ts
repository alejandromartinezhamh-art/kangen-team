import { plantillasEmail, type TextosEmail } from '../src/email';

// GET /api/emails: los emails del embudo de esta web (webinar, recordatorio y acceso al curso), ya montados con sus
// textos y su diseño de contenido.json → email (compartido/src/email.ts). La hoja de Google (Embudo.gs) los pide cada
// vez que envía uno, así que cambiar un email es cambiar la web: no hace falta volver a pegar el script.
// Solo lleva lo que reciben los leads (nada privado). Si falla, la hoja usa la última copia que guardó.

export async function GET(request: Request): Promise<Response> {
  try {
    const res = await fetch(new URL('/contenido.json', request.url), { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`contenido.json ${res.status}`);
    const contenido = (await res.json()) as { email?: TextosEmail };
    if (!contenido.email?.webinar) throw new Error('contenido.json sin emails');
    return Response.json(plantillasEmail(contenido.email), {
      headers: { 'cache-control': 'public, max-age=0, s-maxage=60' },
    });
  } catch (e) {
    console.error('No se pudieron montar los emails', e);
    return Response.json({ error: 'No disponibles' }, { status: 503 });
  }
}
