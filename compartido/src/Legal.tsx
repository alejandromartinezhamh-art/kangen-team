import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ConfigPersona } from './tipos';

// Textos legales de todas las webs del equipo (/legal, /privacidad, /cookies) y de las landings sueltas: las
// landings copian estas páginas tal cual (las mismas rutas y el mismo texto), así que si cambias algo aquí, vuelve a
// generarlas. Los datos (titular, NIF, domicilio) vienen de config.ts → legal, que los lee de variables de Vercel
// (VITE_LEGAL_*) para no escribirlos en el repositorio. Revisadlos con un asesor antes de lanzar anuncios.

function Pagina({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-[18px] py-12 leading-relaxed sm:px-8 sm:py-16">
      <Link to="/" className="text-sm underline opacity-70">← Volver</Link>
      <h1 className="mb-8 mt-6 text-3xl font-bold">{titulo}</h1>
      <div className="space-y-4 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_table]:w-full [&_td]:border-b [&_td]:border-[color:var(--form-borde,rgba(0,0,0,.1))] [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top [&_th]:py-2 [&_th]:pr-3 [&_th]:text-left">
        {children}
      </div>
    </main>
  );
}

function Email({ email }: { email: string }) {
  return <a href={`mailto:${email}`} className="underline">{email}</a>;
}

export function AvisoLegal({ persona }: { persona: ConfigPersona }) {
  const { legal } = persona;
  return (
    <Pagina titulo="Aviso legal">
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio
        electrónico (LSSI-CE), se informa de los datos del titular de esta web.
      </p>
      <p>
        <strong>Titular:</strong> {legal.titular}
        <br />
        <strong>NIF:</strong> {legal.nif}
        <br />
        <strong>Domicilio:</strong> {legal.domicilio}
        <br />
        <strong>Email:</strong> <Email email={legal.email} />
        {persona.instagram && (
          <>
            <br />
            <strong>Instagram:</strong>{' '}
            <a href={`https://www.instagram.com/${persona.instagram}/`} className="underline">@{persona.instagram}</a>
          </>
        )}
      </p>
      <h2>Objeto</h2>
      <p>
        Esta web presenta el proyecto de emprendimiento por cuenta propia de {legal.titular} y permite acceder a un
        webinar gratuito sobre su modelo de negocio. Es un proyecto independiente: no es una web oficial de ninguna
        empresa ni una oferta de empleo.
      </p>
      <h2>Condiciones de uso</h2>
      <p>
        El acceso a la web es gratuito y supone aceptar estas condiciones. Quien la usa se compromete a hacerlo de forma
        lícita y a facilitar datos veraces en los formularios. La web está dirigida a personas mayores de 18 años.
      </p>
      <h2>Propiedad intelectual</h2>
      <p>
        Los textos, fotografías, diseño y contenidos de esta web pertenecen a su titular o se usan con permiso de sus
        autores. No se pueden copiar, distribuir ni modificar sin autorización expresa.
      </p>
      <h2>Responsabilidad</h2>
      <p>
        Se procura que la información sea correcta y esté actualizada, pero no se garantiza la ausencia de errores ni la
        disponibilidad continua de la web. No se asume responsabilidad por el contenido de webs de terceros a las que se
        pueda enlazar.
      </p>
      <h2>Ley aplicable</h2>
      <p>
        Estas condiciones se rigen por la legislación española. Para cualquier controversia, las partes se someten a los
        juzgados y tribunales que correspondan según la normativa de consumidores y usuarios.
      </p>
      <h2>Aviso sobre ingresos y resultados</h2>
      <p>
        En esta web y en el webinar se comparten experiencias personales. No son típicas ni garantizan resultados: lo que
        consiga cada persona depende de su esfuerzo, su tiempo, su constancia y su situación. No se garantizan ingresos de
        ningún tipo.
      </p>
      <p>
        Es un proyecto a medio y largo plazo que requiere una inversión inicial. Nada de lo que aparece aquí es
        asesoramiento financiero ni una oferta de empleo.
      </p>
    </Pagina>
  );
}

export function Privacidad({ persona }: { persona: ConfigPersona }) {
  const { legal } = persona;
  return (
    <Pagina titulo="Política de privacidad">
      <p>
        Esta política explica cómo se tratan los datos que dejas en los formularios de esta web, conforme al Reglamento
        (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD).
      </p>
      <h2>Responsable del tratamiento</h2>
      <p>
        {legal.titular}, NIF {legal.nif}, con domicilio en {legal.domicilio} y email <Email email={legal.email} />.
      </p>
      <h2>Qué datos se recogen</h2>
      <ul>
        <li>
          Nombre, email, teléfono (WhatsApp), usuario de Instagram y las respuestas a las preguntas del formulario sobre tu
          situación, tu tiempo disponible y tu disposición a una inversión inicial.
        </li>
        <li>Si abres y ves el webinar y si pulsas el botón de WhatsApp, para saber cuándo escribirte.</li>
        <li>Si te damos acceso al curso privado: las lecciones que ves. Tu contraseña se guarda cifrada.</li>
      </ul>
      <h2>Para qué se usan</h2>
      <ul>
        <li>Enviarte el acceso al webinar gratuito y, si no lo has abierto, un recordatorio.</li>
        <li>
          Contactarte por email o WhatsApp para resolver dudas sobre el webinar y, si te interesa, concertar una llamada.
        </li>
        <li>Darte acceso al curso privado, si lo pides después de esa llamada.</li>
        <li>Enviarte comunicaciones relacionadas con el proyecto. Puedes darte de baja en cualquier momento.</li>
      </ul>
      <p>No se toman decisiones automatizadas ni se elaboran perfiles con efectos jurídicos sobre ti.</p>
      <h2>Base legal</h2>
      <p>
        Tu consentimiento, que das al marcar la casilla del formulario. Puedes retirarlo cuando quieras, sin que afecte a lo
        tratado antes.
      </p>
      <h2>Cuánto tiempo se conservan</h2>
      <p>
        Mientras exista interés mutuo en el proyecto o hasta que pidas su supresión. Después se bloquean durante los plazos
        legales y se eliminan.
      </p>
      <h2>Quién más tiene acceso</h2>
      <p>
        No se ceden datos a terceros salvo obligación legal. Para guardar los datos de los formularios y enviarte los emails
        se usan las Hojas de cálculo de Google y Gmail (Google Ireland Limited, establecida en la Unión Europea). La web y
        sus formularios están alojados en Vercel Inc., que puede tratar datos en Estados Unidos al amparo del Marco de
        Privacidad de Datos UE-EE. UU. Las dos actúan como encargadas del tratamiento. No se usa ningún píxel publicitario
        (consulta la política de cookies).
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a{' '}
        <Email email={legal.email} />. Si consideras que tus datos no se tratan correctamente, puedes reclamar ante la
        Agencia Española de Protección de Datos (<a href="https://www.aepd.es" className="underline">www.aepd.es</a>).
      </p>
    </Pagina>
  );
}

export function Cookies() {
  return (
    <Pagina titulo="Política de cookies">
      <p>
        Esta política explica qué cookies (pequeños archivos que se guardan en tu navegador) usa esta web, conforme al
        artículo 22.2 de la LSSI-CE.
      </p>
      <table>
        <thead>
          <tr>
            <th>Tipo</th>
            <th>Para qué sirve</th>
            <th>¿Se usa?</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Técnicas</td>
            <td>Que la web y el formulario funcionen</td>
            <td>Sí. No necesitan tu permiso</td>
          </tr>
          <tr>
            <td>Análisis</td>
            <td>Saber cuántas personas visitan cada página</td>
            <td>Sin cookies: Vercel Web Analytics solo cuenta visitas de forma agregada y no guarda datos que te identifiquen</td>
          </tr>
          <tr>
            <td>Publicidad (píxel de Meta)</td>
            <td>Medir los anuncios de Instagram y Facebook</td>
            <td>No</td>
          </tr>
        </tbody>
      </table>
      <p>
        Si en el futuro se añaden cookies de análisis o de publicidad, antes de activarlas aparecerá un aviso para que
        puedas aceptarlas o rechazarlas, y esta página se actualizará. Puedes borrar las cookies en cualquier momento desde
        la configuración de tu navegador.
      </p>
    </Pagina>
  );
}

export function PieLegal({ persona }: { persona: ConfigPersona }) {
  return (
    <footer className="border-t border-[color:var(--form-borde,rgba(0,0,0,.1))] px-4 py-8 text-center text-sm opacity-70">
      <p>© {new Date().getFullYear()} {persona.nombre}</p>
      <nav className="mt-2 flex justify-center gap-4">
        <Link to="/privacidad" className="underline">Privacidad</Link>
        <Link to="/legal" className="underline">Aviso legal</Link>
        <Link to="/cookies" className="underline">Cookies</Link>
      </nav>
    </footer>
  );
}
