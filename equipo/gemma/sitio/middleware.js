// Landing propia de Gemma: la portada (/) y /l/instagram muestran la landing que diseñó ella, publicada en su propio
// proyecto de Vercel («gemma-ona-landing»). No se copia aquí porque lleva su historia y sus fotos, y el repositorio es
// público. El resto de la web (webinar, cuestionario, curso, páginas legales y /api/lead) sigue siendo el embudo común.
// El formulario de la landing envía a /api/lead de esta web y lleva a /webinar?l=<id>, como el cuestionario.
const LANDING = 'https://gemma-ona-landing.vercel.app/';

export const config = { matcher: ['/', '/l/instagram'] };

export default async function middleware(request) {
  try {
    const res = await fetch(LANDING, { headers: { 'user-agent': request.headers.get('user-agent') || '' } });
    if (!res.ok) return;
    return new Response(res.body, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400',
      },
    });
  } catch {
    // Si la landing no responde, se ve la página del embudo de siempre.
    return;
  }
}
