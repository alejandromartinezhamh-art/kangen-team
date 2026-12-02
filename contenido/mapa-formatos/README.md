# Mapa de formatos

Una vez al mes, el agente `mapa-formatos` (`.claude/skills/mapa-formatos/SKILL.md`) cruza la **estructura** y el
**plano** de los vídeos que más se salen de su cuenta en nuestro nicho y publica una página con el mapa, los huecos y
tres formatos para probar. Qué es cada estructura y cada plano: `contenido/formatos.md`.

## Último mapa

Todavía no se ha hecho el primero. Va el lunes 7 de diciembre de 2026, con la investigación de la semana.
Cuando esté: fecha, enlace del artifact (siempre el mismo), la frase de arriba y las tres elecciones.

## Cómo se hace

```bash
npm run mapa-formatos -- <carpeta>/videos.json <carpeta>/mapa.html [--elecciones <carpeta>/elecciones.json] \
  [--fecha "7 dic 2026"] [--creditos 640] [--probado 5] [--min-veces 3]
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
