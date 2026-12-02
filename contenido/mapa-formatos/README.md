# Mapa de formatos

Una vez al mes, el agente `mapa-formatos` (`.claude/skills/mapa-formatos/SKILL.md`) cruza la **estructura** y el
**plano** de los vídeos que más se salen de su cuenta en nuestro nicho y publica una página con el mapa, los huecos y
tres formatos para probar. Qué es cada estructura y cada plano: `contenido/formatos.md`.

## Último mapa

**2 de diciembre de 2026** · <https://claude.ai/artifact/SpV3R15rAqgEsd3cuK7YxR> (se vuelve a publicar en esta misma
dirección cada mes) · 12 cuentas de Instagram, 228 publicaciones revisadas, 19 ganadoras de 9 cuentas · unos 530 créditos.

- Lo que más se repite, *Lo explico por partes · Pantalla partida* (3 vídeos, ×20,6), es el sello de una sola cuenta
  (@sofi.pasos). Lo que más cuentas comparten: el **carrusel** (8 ganadores de 5 cuentas) y el **clip con una frase**
  (5 de 3 cuentas).
- Prueba estos tres primero: **Una sola frase · Clip con una frase** (el más fácil) · **Lo explico por partes ·
  Pantalla partida** (para quien ya habla a cámara) · **Mi historia · Clip con una frase** (la apuesta: es un hueco y
  sirve a quien aún no habla a cámara). El CT-4 de Gemma ya está hecho así.
- Pocos datos: es una pista, no una conclusión (por eso `--probado 3`). Fuera del mapa: 11 publicaciones pagadas o
  colaboraciones, 6 de lujo, dinero o producto y 1 de viaje como resultado.
- Lo que no da Firecrawl: la búsqueda por frases de Oriane casi no tiene cuentas de nuestro nicho en español (de 6
  búsquedas, 2 útiles). Las cuentas salen mejor del Radar y de una búsqueda web (`site:instagram.com "sin dejar tu
  trabajo"`), y las publicaciones de `influencers-club` (12 por llamada; dos páginas por cuenta).

## Cómo se hace

```bash
npm run mapa-formatos -- <carpeta>/videos.json <carpeta>/mapa.html [--elecciones <carpeta>/elecciones.json] \
  [--fecha "7 dic 2026"] [--creditos 640] [--revisados 228] [--probado 5] [--min-veces 3]
```

- `<carpeta>` va **fuera del repositorio** (la carpeta temporal de la sesión): los datos son de otras cuentas.
- `videos.json`: una lista con un objeto por vídeo:

  | Campo | Qué |
  |---|---|
  | `id` | Corto y único (`v1`, `v2`…). Lo usan las elecciones |
  | `enlace`, `cuenta`, `red`, `idioma`, `fecha` | Para encontrarlo |
  | `estructura`, `plano` | Claves de `taxonomia.json` (`historia`, `a-camara`…) |
  | `veces` | Visualizaciones / mediana de su cuenta. 3 o más = ganador |
  | `nicho` | `dentro` (le habla a nuestro cliente ideal, en cualquier idioma) o `al-lado` (tema vecino) |
  | `gancho` | Su primera frase, traducida si hace falta |

- `elecciones.json` (opcional): la frase de arriba y las tres elecciones (formato en el agente).
- `taxonomia.json`: estructuras, planos y combinaciones que no caben. Si el script dice **SIN CLASIFICAR**, falta una
  etiqueta aquí o el vídeo está mal escrito.

La página sale lista para publicarla como artifact: el mapa (calor = cuántos ganan × cuánto, número = vídeos,
etiqueta = mediana; verde = hueco, morado discontinuo = funciona al lado), las tres elecciones, los huecos con los dos
vídeos que hay que juntar, el formato héroe de cada cuenta, qué es cada cosa y cómo se ha hecho. Cada casilla se toca y
enseña sus vídeos.

## De dónde sale

Del **Format Finder** de Kallaway (diciembre de 2026), que Alejandro trajo. Nos quedamos con: separar estructura y
plano, medir cada vídeo contra su propia cuenta, el mapa con huecos, las tres elecciones (dos probadas y una apuesta),
la consulta rápida con un vídeo o una idea, y el formato héroe. Lo cambiamos: nuestras propias estructuras y planos
(solo lo que se graba con el móvil y cabe en las normas), nuestras fuentes (Firecrawl) en vez de Sandcastles, y el
mapa conectado con el Radar, el Calendario y el plan de 100 días.
