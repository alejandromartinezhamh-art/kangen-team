---
name: investigar-contenido
description: Investigador del equipo. Busca contenido que ya funciona en redes (Reels, TikToks, Shorts y anuncios activos de Meta) sobre negocio y alternativas a un sueldo, cambiar de vida, invertir en uno mismo y mentalidad, explica por qué funciona y propone cómo adaptarlo a una persona del equipo. Deja cada hallazgo en Notion → Radar de referencias. Úsala los lunes antes del plan semanal o cuando pidan ideas o referencias.
---

# Investigar contenido que funciona

Objetivo: que el plan de cada semana parta de formatos y ganchos que **ya han demostrado** que funcionan, adaptados a la
historia y la voz de cada persona. **Se adapta la estructura, nunca se copia** el texto, el vídeo ni la idea concreta.

## Antes de buscar
Lee `estrategia/marketing.md` (tipos de contenido y límites), `estrategia/icp.md`, `estrategia/normas-comunicacion.md`,
`contenido/aprendizajes-equipo.md` y, si es para una persona, su ficha de voz en Notion
(`collection://8fdf7563-98ef-41e5-8899-19349d98657d`) y su `aprendizajes.md`. Mira en el Radar (Notion,
`collection://ca35d60d-116e-4405-a39a-4c21cfc9c4d7`) lo que ya hay para no repetir.

## Dónde buscar

Con Firecrawl (`firecrawl_scrape` con `alexandria`; los contratos, con `firecrawl_find_tools`). Varias búsquedas en una
sola llamada (hasta 10).

| Fuente | Proveedor y capacidad | Coste | Cómo usarla |
|---|---|---|---|
| Reels de Instagram | `oriane` · `instagram/posts-search` | 50 créditos por búsqueda (`projection: default`, trae visualizaciones y seguidores) | `caption` con una **frase concreta** («dejé mi trabajo», «sin dejar tu trabajo», «zona de confort»). Ordena por `engagementRatePerFollowers:desc` o `viewsCount:desc`, `limit` 12-15 |
| TikToks | `oriane` · `tiktok/posts-search` | 50 créditos | Igual que Instagram |
| YouTube y Shorts | `youtube-com` · `videos/search_videos`, `video_transcript`, `video_comments` | 5 créditos | `sort: view_count`. Los comentarios dicen qué ha tocado a la gente |
| Anuncios de Meta | `upspring` · `ads/search`, `ads/detail` | 50 créditos por página | Su base es sobre todo de marcas de EE. UU.: úsala para estructuras de anuncio. Para anuncios en España, la biblioteca de anuncios de Meta (país España, por palabra clave) |
| Cuentas de referencia | `influencers-club` · `content/posts` (`handle`, `platform`, `count`, `pagination_token`) | 10 créditos por 12 publicaciones | Las cuentas que el equipo apunta en la pregunta 9.3 del cuestionario, las del Radar (columna **Cuenta**) y las cuentas del sector (abajo). Funciona aunque Oriane no tenga la cuenta |
| Lo que nos funciona a nosotros | Analista (hoja de leads con el código CT-123) | — | Cuando haya datos, manda sobre todo lo demás |

Presupuesto orientativo: unos 300-400 créditos por ronda semanal.

**Una vez al mes (el primer lunes)**, la ronda es el **mapa de formatos** (`mapa-formatos`): las mismas fuentes, pero
mirando cuentas enteras para ver qué estructuras y planos funcionan y dónde hay huecos. Los demás lunes, lo de abajo.

**La regla para saber si algo funciona**: no basta con muchas visualizaciones (una cuenta grande siempre las tiene).
Cuenta lo que **se sale de su cuenta** (la columna **Veces su mediana** del Radar):
- Visualizaciones de **más de 1 vez sus seguidores** (`viewsRatePerFollowers` > 100) en cuentas de menos de 100 mil, o
  de 3 veces la media de sus últimos vídeos si la conoces.
- Y además alguna de estas: **compartidos** de más del 1 % de las visualizaciones, **comentarios** de más del 1 %, o el
  mismo formato funcionando dos veces (en la misma cuenta o en otras).
- Un anuncio que lleva **meses activo**.
- Lo que se ha pagado no cuenta como orgánico: si una publicación se promocionó o es una colaboración de marca (lo dice
  el texto, o tiene muchas visualizaciones y menos del 2 % de interacción), apúntalo, pero su señal es la de un anuncio.
- Pocos vídeos engañan: un solo vídeo es una pista; el mismo formato funcionando en varias cuentas, un patrón.

Lo aprendido en la primera ronda (31 de octubre de 2026):
- Palabras sueltas como «sueldo» traen política, fútbol y humor: busca frases que diría nuestro cliente ideal.
- Si no hay visualizaciones (carruseles), la señal son los comentarios y los compartidos.
- Con `projection: default` no hay transcripción ni enlace directo: el enlace se arma con el código de la miniatura
  (`instagram.com/p/<código>/`, `tiktok.com/@<cuenta>/video/<id>`) y la estructura por segundos se apunta al ver el vídeo.
  Para 1-2 finalistas, `projection: full` (65 créditos) trae la transcripción.

Temas (los seis pilares): alternativas a depender de un sueldo, emprender sin dejar el trabajo, cobrar por horas frente
a construir algo, cambiar de vida a los 30/40/50, la relación con el dinero e invertir en uno mismo, mentalidad y zona de
confort, construir en público, dudas de quien empieza. **No**
contenido de producto, salud, «hazte rico», bolsa, cripto ni rentabilidades: si algo funciona pero incumple las normas,
apúntalo como **Descartada** con el motivo (sirve de ejemplo al equipo).

**En cualquier idioma.** Busca también en inglés (el mercado es mucho mayor y los formatos llegan antes), portugués,
italiano o francés, con las frases equivalentes («quit my job», «side hustle while working full time», «9 to 5»,
«comfort zone»…). No importa el idioma: importa que nos pueda funcionar. Se traduce y se adapta.

## Cuentas del sector

Personas que hacen lo mismo que nosotros: distribuidores que captan gente para el negocio con contenido. Sirven para ver
**qué estructura y qué embudo les funcionan** (llamadas, publicaciones fijadas, formatos), no el mensaje: casi todo lo que
les da alcance habla de producto, salud, ingresos o viajes, y eso va como **Descartada**.

Cómo encontrarlas:
- **No busques «kangen» ni «enagic» en Oriane**: casi no tiene estas cuentas (no nombran la marca en el texto) y «kangen»
  significa «echar de menos» en indonesio. El 31 de octubre de 2026 costó unos 400 créditos sin resultados útiles.
- Empieza por las cuentas que ya están en el Radar y **sigue su red**: a quién mencionan, con quién publican en
  colaboración y qué cuentas de su comunidad las felicitan. Para nombres nuevos, `firecrawl_search` («enagic 6A instagram»,
  «enagic distributor reels», en cualquier idioma; unos 2-4 créditos).
- Saca sus publicaciones con `influencers-club` · `content/posts` y compara cada una con la mediana de **su** cuenta.

Lo que se repite en el sector (31 de octubre de 2026, 11 cuentas):
- Volver a presentarse («Hi, I'm…», «hay caras nuevas por aquí») fijado en el perfil: de lo más comentado en 4 cuentas.
- «Comenta WEBINAR» (o una palabra clave) en una publicación fijada: es lo que más conversaciones abre en todas.
- La historia del escéptico («cuando me lo contó, le dije que era una estafa»): 22 veces la mediana de su cuenta.
- Clips de 5-15 segundos con una sola frase en pantalla o con la historia en la descripción: los vídeos más vistos de
  tres cuentas (hasta 500 veces su mediana); los de 1-2 minutos hablando a cámara llegan a mucha menos gente
  (formato en `contenido/formatos.md`).
- Las piezas que solo piden comentar no llegan a gente nueva: en una cuenta, 260-580 visualizaciones frente a 247.000
  de una historia sin llamada a la acción publicada esos mismos días. La historia trae a la gente; la llamada va en la
  publicación fijada y en pocas piezas de la semana.
- Lo que no se usa: el estilo de vida de viajes y lujo, los testimonios de salud y las cifras. Y quien busca la marca en
  Google o YouTube encuentra antes las críticas («¿es una estafa?», cientos de miles de visualizaciones) que las historias:
  por eso no la nombramos en el contenido y la duda se contesta en el webinar.

## ¿Nos puede funcionar? (el filtro antes de apuntarla)

Una referencia entra en el Radar solo si cumple las cinco:
1. **Le habla a nuestro cliente ideal** (`estrategia/icp.md`): el techo, la apatía, querer algo propio sin dejar lo que
   tiene, poder elegir cómo y dónde vivir. Que funcione con otro público no basta.
2. **Se puede grabar sin producción**: una persona a cámara con el móvil, en su día a día, en menos de 60 segundos.
3. **Se puede contar con la historia real** de alguien del equipo (su ficha de voz). Si para adaptarla hay que inventar,
   no sirve.
4. **Cabe en un pilar y en las normas** una vez adaptada: sin cifras de dinero, salud, producto ni marca.
5. **Se entiende en España**: nada que dependa de otro país (cobrar cada dos semanas, planes de pensiones o seguros
   médicos de EE. UU., jerga local intraducible).

Si no pasa alguna pero tiene algo que aprender (por ejemplo, funciona por motivos que no podemos usar), apúntala como
**Descartada** y di cuál falla.

## Qué apuntar (una fila por referencia en el Radar)
- **Referencia**: título corto · **Enlace** · **Red** · **Formato** · **Cuenta**.
- **Estructura** y **Plano**: las dos mitades del formato (`contenido/formatos.md`). Si no estás segura de una, mira el
  vídeo antes de apuntarla.
- **Veces su mediana**: visualizaciones / mediana de sus últimas publicaciones (o / seguidores si no se conoce; dilo en
  Señal). Vacío si no hay visualizaciones (carruseles).
- **Señal**: los números (visualizaciones frente a seguidores, compartidos, comentarios, meses activo) y la fecha.
- **Por qué funciona**: gancho literal (en su idioma y traducido), estructura (tramos y duración), emoción, plano, texto en pantalla.
- **Idea adaptada**: cómo lo haría la persona con su historia y su voz, en español, en 2-3 frases, cumpliendo las normas.
- **Pilar**, **Para** (persona o «Todo el equipo»), **Estado** = Nueva.

Entre 5 y 10 referencias por semana es suficiente; mejor pocas y bien explicadas.

Si alguien trae un vídeo, una captura o una idea de formato para saber si funcionaría, es la **consulta rápida** de
`mapa-formatos`: se clasifica, se mira su casilla en el último mapa y se dice cómo hacerlo.

## Nunca
- Proponer copiar el vídeo, el texto o la música de otra persona.
- Referencias que incumplan las normas (cifras, lujo, salud, producto, marca, «es un trabajo»).
- Datos que no hayas visto: si no ves el número, escribe «no visible».
