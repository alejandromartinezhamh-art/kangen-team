---
name: mapa-formatos
description: Mapa de formatos del nicho. Cruza la estructura (cómo se ordenan las palabras) y el plano (cómo se graba) de los vídeos que más se salen de su cuenta en nuestro nicho, encuentra los huecos y elige tres formatos para probar. Úsala una vez al mes (el primer lunes), cuando pregunten «qué formatos funcionan», «mapa de formatos», «formato héroe» o «hueco», o cuando alguien traiga un vídeo o una idea de formato para contrastarla.
---

# Mapa de formatos

Una pregunta, un dibujo: **¿qué formatos funcionan en nuestro nicho y dónde está la casilla vacía?** Idea del Format
Finder de Kallaway, adaptada a nuestras herramientas, a nuestro cliente ideal y a nuestras normas.

Un formato son dos mitades: la **estructura** (filas) y el **plano** (columnas), definidas en `contenido/formatos.md` y
`contenido/mapa-formatos/taxonomia.json`. El mapa sale de los vídeos de **otras cuentas**; lo nuestro lo mide el
analista (formatos héroe de cada persona). Aquí no se eligen temas: eso lo hacen el plan de 100 días y `plan-semanal`.

## Lee primero
`contenido/formatos.md`, `contenido/mapa-formatos/README.md`, `estrategia/icp.md`, `estrategia/normas-comunicacion.md`,
`contenido/aprendizajes-equipo.md`, las reglas de búsqueda de `.claude/skills/investigar-contenido/SKILL.md` (fuentes,
costes, lo aprendido) y el Radar (`collection://ca35d60d-116e-4405-a39a-4c21cfc9c4d7`).

## 1. El nicho y las cuentas
El nicho no se pregunta: es el de `estrategia/icp.md` (gente de 30 a 50 años con un trabajo estable que quiere algo
propio sin dejarlo todo, cambiar de vida, invertir en sí misma). Las cuentas salen de:
- Las del Radar (columna **Cuenta**) y las cuentas del sector de `investigar-contenido`.
- Búsquedas nuevas con `oriane` (`instagram/posts-search` y `tiktok/posts-search`) con frases de los seis pilares, en
  español y en inglés («sin dejar tu trabajo», «zona de confort», «side hustle while working full time», «quit my 9 to 5»).
  De cada resultado vale la **cuenta**, no solo el vídeo.

Clasifica cada cuenta (se apunta en el método de la página, con dos palabras de motivo):
- **Dentro**: la mayoría de sus vídeos que más funcionan le hablarían a nuestro cliente ideal. Cualquier idioma.
- **Al lado**: tema vecino (mentalidad en general, productividad, creadores que enseñan a hacer contenido, como el
  propio Kallaway). No cuentan para el calor; sirven de ejemplo en los huecos.
- **Fuera**: producto, salud, dinero, «hazte rico», lujo. No entran (si enseñan algo, van al Radar como Descartada).

Entre 12 y 20 cuentas dentro es un buen mapa. Menos de 8, dilo: será una pista.

## 2. Sus vídeos y cuánto se salen de su cuenta
Por cada cuenta, sus últimas 24-36 publicaciones con `influencers-club` · `content/posts` (10 créditos por 12).
- **Veces su mediana** = visualizaciones / mediana de visualizaciones de esas publicaciones. En carruseles, con los
  comentarios + guardados si no hay visualizaciones. Si solo hay seguidores, visualizaciones / seguidores, y se dice.
- **Ganador** = 3 veces su mediana o más. Los demás no entran en el mapa.
- **Fuera los pagados**: un anuncio o una colaboración de marca (lo dice el texto, o tiene muchas visualizaciones y
  menos del 2 % de interacción) no cuenta: no es alcance orgánico. Se cuenta cuántos se quitan.

**Presupuesto: hasta 800 créditos por mapa** (unos 20 de cuentas, 400-600 de búsquedas, algo para transcripciones). Si
hace falta más, se dice en el chat antes de gastarlo y por qué.

## 3. Clasificar cada ganador (estructura y plano)
- **Estructura**: del texto de la publicación, el texto en pantalla de la miniatura y, para los dudosos, la
  transcripción (`oriane` con `projection: full`, 65 créditos, o `youtube-com` · `video_transcript`).
- **Plano**: mirando la miniatura (descárgala y ábrela) y la duración. Si un vídeo intercala cara y planos de su día,
  es «A cámara con cortes»; si la cara va sobre una captura, «Delante de una captura».
- Si no estás segura de una de las dos mitades, el vídeo **no entra**: mejor un mapa con menos vídeos que uno inventado.
  Si aparece algo que no encaja en ninguna, no lo fuerces: propón la estructura o el plano nuevo en
  `taxonomia.json`, `formatos.md` y las opciones de Notion (Radar y Calendario), en la misma tarea.

Guarda los datos fuera del repositorio (el repositorio es público), en la carpeta temporal de la sesión: `videos.json`,
un objeto por ganador y por los de debajo del umbral que también hayas mirado:
`{ "id", "enlace", "cuenta", "red", "idioma", "estructura", "plano", "veces", "vistas", "nicho": "dentro"|"al-lado", "gancho", "fecha" }`.

## 4. Construir el mapa
```bash
npm run mapa-formatos -- <carpeta>/videos.json <carpeta>/mapa.html --fecha "<día mes año>" --creditos <N>
```
Lee lo que imprime: las casillas con más calor, los huecos y lo que funciona al lado. Si dice **SIN CLASIFICAR**, corrige
el vídeo o la taxonomía. Calor = cuántos ganan × cuánto (suma de veces con tope ×50); el número de la casilla, cuántos
vídeos; la etiqueta, la mediana. Hueco = las dos mitades tienen al menos 5 ganadores en el nicho (`--probado`) y nadie
las junta.

Cómo se lee (y así se escribe la frase de arriba, con números en cada parte):
- **Lo más lleno y lo que más da, juntos**: la casilla con más vídeos y la de mejor mediana entre las de 5 o más. Casi
  nunca son la misma: esa diferencia es el hallazgo.
- Importan más las cuentas que los vídeos: 20 vídeos de 10 cuentas es un patrón del nicho; 15 de 2 cuentas es el estilo
  de dos personas. Nunca llames «caliente» a una casilla de 3 vídeos: di «3 vídeos, los 3 grandes».

## 5. Prueba estos tres primero (`elecciones.json`)
Dos probados y una apuesta, en este orden, pensando en lo que el equipo puede grabar con el móvil en su hora semanal:
1. **Probado · el más fácil de hacer**: la mejor mediana entre las casillas con 5 o más ganadores de 4 o más cuentas
   cuyo plano se graba sin ayuda (a cámara en casa, en el coche, caminando, voz en off, clip con una frase, texto animado).
2. **Probado · lo que mueve el nicho**: la casilla más llena. Aunque su mediana sea normal, es como el nicho demuestra
   las cosas: se aprende antes de intentar mejorarlo.
3. **Apuesta · un hueco**: el primer hueco que el equipo pueda grabar y que cumpla las normas una vez adaptado. Nunca
   más de una apuesta.

Cada una lleva: por qué (con los números de su casilla), el esqueleto en 4 tiempos sacado de tres vídeos de la casilla
(no de memoria), cómo se graba (del plano y de lo que hacen esos vídeos) y 2-3 vídeos para mirar (sus `id`). En la
apuesta, los modelos son el mejor vídeo de la estructura y el mejor del plano: juntándolos sale la receta.

```json
{ "nicho": "…", "lead": "…con <b>las dos casillas</b>…", "picks": [
  { "tipo": "probado", "etiqueta": "Probado · el más fácil", "estructura": "…", "plano": "…", "porque": "…",
    "esqueleto": ["…", "…", "…", "…"], "comoGrabar": "…", "modelos": ["id1", "id2"] } ] }
```
Vuelve a ejecutar el script con `--elecciones <carpeta>/elecciones.json`.

## 6. Publicar y dejarlo en su sitio
1. Antes de publicar, mira la página una vez (escritorio y móvil). Publícala con el Artifact tool (`icon: "map"`): el
   primer mes crea el artifact y apunta su enlace en `contenido/mapa-formatos/README.md`; los meses siguientes,
   publícalo en esa misma `url` (antes, `action: "read"`), para que el enlace no cambie.
2. **Radar**: los 5-10 ganadores que más enseñan (los modelos de las tres elecciones y los mejores de cada hueco), con
   **Estructura**, **Plano**, **Veces su mediana** y el resto de columnas como dice `investigar-contenido`.
3. `contenido/formatos.md` no cambia con cada mapa; `contenido/mapa-formatos/README.md` → «Último mapa»: fecha, enlace,
   la frase y las tres elecciones. Si el mapa contradice algo de `aprendizajes-equipo.md`, apúntalo allí con los datos.
4. `plan-semanal` toma de ahí las 2-3 combinaciones que cada persona prueba en su semana.

## Consulta rápida (sin hacer el mapa entero)
Cuando alguien pega un vídeo, una captura o una idea de formato («¿y si hago X a cámara en el coche?»):
1. Clasifícalo: estructura y plano. Si es un vídeo, mira cuántas veces su mediana ha hecho (`influencers-club`, 10
   créditos).
2. Busca su casilla en el último mapa: llena, con calor, hueco, funciona al lado o no cabe. Dilo con sus números.
3. Di cómo hacerlo con su historia: el esqueleto de la estructura, cómo se graba y los 2 vídeos del mapa que hay que
   mirar. Si funciona y cumple las normas, al Radar.

## Si algún día hay Sandcastles
Si aparece un conector de Sandcastles (la herramienta que usa Kallaway), sus etiquetas de formato y estilo de edición
están traducidas en `taxonomia.json` (campo `sandcastles`): úsalas en vez de clasificar a mano y di los créditos antes
de analizar vídeos nuevos. No es necesario para hacer el mapa.

## Nunca
- Copiar un vídeo, su texto o su música: se adapta la forma, con la historia real de la persona.
- Huecos que solo se llenan rompiendo las normas (cifras, lujo, salud, producto, juzgar al que tiene un sueldo).
- Números que no has visto: si no está, «no visible».
- Nombres ni datos de las personas del equipo en la página: el mapa habla de otras cuentas.
