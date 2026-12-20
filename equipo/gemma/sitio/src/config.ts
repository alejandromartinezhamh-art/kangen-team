import type { ConfigPersona } from '@equipo/compartido';
import contenido from './contenido.json';

// Datos de Gemma. Rellena los "PENDIENTE" antes de publicar.
export const persona: ConfigPersona = {
  id: 'gemma',
  nombre: 'Gemma',
  dominio: 'gemma-ona.vercel.app',
  email: 'bygemmaona@gmail.com',
  // Su WhatsApp vive en contenido.json (enlaces.whatsapp) para poder cambiarlo desde el editor.
  // Sin él no salen los botones de WhatsApp.
  get whatsapp() {
    return contenido.enlaces.whatsapp.replace(/\D/g, '') || undefined;
  },
  instagram: 'bygemmaona',
  tiktok: undefined,
  // Titular, NIF y domicilio no se escriben aquí (el repositorio es público): son variables del proyecto de Vercel
  // gemma-ona (VITE_LEGAL_TITULAR, VITE_LEGAL_NIF, VITE_LEGAL_DOMICILIO), que se leen al compilar.
  legal: {
    titular: import.meta.env.VITE_LEGAL_TITULAR || 'Gemma Oña',
    nif: import.meta.env.VITE_LEGAL_NIF || '[NIF PENDIENTE]',
    domicilio: import.meta.env.VITE_LEGAL_DOMICILIO || '[DOMICILIO PENDIENTE]',
    email: 'bygemmaona@gmail.com',
  },
};

// Todo lo demás (textos, colores, fuentes, fotos, enlaces y emails) vive en contenido.json y lo cambia el
// editor de la web (/editar). Las páginas son las de compartido/src/embudo.
