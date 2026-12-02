# Formatos

Fichas de cada formato. El guionista las sigue; el analista propone cambios con los datos.
Todas las piezas cumplen `estrategia/normas-comunicacion.md`.

## Estructura × plano: las dos mitades de un formato

Un vídeo que funciona son dos cosas a la vez (idea del Format Finder de Kallaway, adaptada a nosotros):

- La **estructura**: cómo se ordenan las palabras (una historia, una lista, un antes y ahora…).
- El **plano**: cómo se graba y se monta (a cámara en casa, caminando, voz en off sobre su día…).

Se combinan: una lista puede ser a cámara en casa o texto animado, y son vídeos distintos. Por eso cada pieza del
Calendario lleva **Estructura** y **Plano** (además de **Formato**, que es lo que se entrega: Reel, Clip corto,
Carrusel…), y cada referencia del Radar también. Con eso:

- El **mapa de formatos** (agente `mapa-formatos`, una vez al mes) cruza estructuras y planos de lo que funciona en
  nuestro nicho: qué casillas están llenas, cuáles dan más y dónde hay un **hueco** (las dos mitades funcionan por
  separado y nadie las junta). Resultado y pasos: `contenido/mapa-formatos/README.md`.
- Cada persona encuentra sus **formatos héroe** (abajo): los 1 o 2 que se le dan mejor y que hace rápido.

La lista de estructuras y planos está en `contenido/mapa-formatos/taxonomia.json` (la usa el script del mapa). Si se
añade o se cambia uno, se cambia allí, aquí y en las opciones de Notion en la misma tarea.

### Estructuras (cómo se ordenan las palabras)

Cada una con lo que es, cómo empezaría un vídeo de 12 segundos y su esqueleto. El guionista escribe con el esqueleto de
la estructura de la pieza.

| Estructura | Qué es | Así empieza | Esqueleto |
|---|---|---|---|
| **Mi historia** | Un antes, lo que lo rompió y dónde estoy hoy | «Hace dos años, un domingo a las siete de la tarde, ya sabía exactamente cómo iba a ser mi lunes.» | Escena concreta del antes → lo que lo rompió → el primer paso, pequeño → dónde estoy hoy (sin dinero ni lujo) y una pregunta |
| **El momento en que me di cuenta** | Una escena y lo que entendí en ella | «Estaba en la cola del súper cuando me di cuenta de que llevaba tres años diciendo "el año que viene".» | La escena → lo que pensé → lo que entendí → qué hago distinto desde entonces |
| **Lista** | N cosas, contadas una a una | «Tres cosas que dejé de hacer cuando decidí construir algo mío.» | La promesa con su número → una por una, la mejor al final → cierre con pregunta. De 3 a 5 |
| **El error que yo cometía** | Lo que hacía mal y lo que hago ahora | «Durante años pensé que, para empezar algo, primero tenía que dejar mi trabajo.» | Lo que hacía → por qué parecía lógico → qué me lo hizo ver → lo que hago ahora. **El error es mío**, nunca del que mira: nada de «tienes mentalidad de empleado» |
| **Antes y ahora · A o B** | Dos maneras de vivir o de decidir, una al lado de la otra | «Mis domingos antes: contar las horas que quedaban. Mis domingos ahora:…» | El contraste en una frase → el antes, concreto → el ahora, concreto y pequeño (nunca dinero ni viajes) → qué cambió en medio |
| **Niveles** | Cada nivel, un paso más que el anterior | «Nivel 1: te quejas del lunes. Nivel 2: miras ofertas un domingo por la noche.» | Nivel 1 (lo que hace casi todo el mundo) → 2 → 3 → el último (lo que hice yo) → «¿en cuál estás?» |
| **Una duda y su respuesta** | Una pregunta real y su respuesta | «Me preguntaron: "¿y esto no te quita tiempo con tu familia?". Te contesto.» | La pregunta literal en pantalla → la respuesta corta → el ejemplo de su semana → lo que depende de cada persona. Nunca cuánto se gana ni el producto |
| **Lo explico por partes** | Desmonta una idea paso a paso | «Cómo cabe un proyecto propio en una semana con un trabajo de 8 a 5.» | La pregunta → parte 1 → parte 2 → parte 3 → resumen en una frase |
| **El caso de otra persona** | Lo que vivió alguien y por qué importa | «Mi compañera tenía 41 años y una frase: "a mí ya no me toca".» | Quién era (como quien mira) → el momento → lo que hizo → lo que dice hoy. **Con su permiso**, y su nombre solo si quiere |
| **Imagina que… · el dilema** | Pone a quien mira en una situación y le hace elegir | «Te ofrecen lo mismo que tienes ahora durante diez años más, seguro. ¿Firmas?» | La situación → las dos opciones → lo que elegí yo y por qué → «¿y tú?» |
| **Un día real** | Su día con el proyecto dentro | «Mi martes: trabajo de 8 a 3, voy a por la compra y a las 21:30 tengo mi hora.» | Mañana → tarde → el hueco del proyecto → cómo acaba el día. Sin caras de otros ni el producto |
| **Día N · la serie** | Un episodio de algo que continúa | «Día 12 de construir algo mío sin dejar mi trabajo.» | El número → lo de hoy (tres ✔ pequeños) → lo que ha costado → mañana |
| **Una sola frase** | La frase que su persona ideal piensa y no dice | «No estoy mal en mi trabajo. Simplemente no es suficiente.» | Solo la frase; como mucho, la historia en la descripción |

### Planos (cómo se graba y se monta)

Todos con el móvil, en vertical, sin producción. Las reglas de cada clip (nada de suelo ni pies, tiempo de lectura de
los textos) están en `contenido/videos/README.md`.

| Plano | Qué es | Cómo se graba |
|---|---|---|
| **A cámara en casa** | Ella hablando a cámara en un sitio de su casa | Móvil a la altura de los ojos, la ventana delante. Cambiar de rincón o de ropa para que parezcan días distintos |
| **En el coche** | A cámara desde el asiento del coche | Aparcado, nunca conduciendo. Un coche normal, nada que parezca lujo |
| **Caminando** | Hablando mientras camina | Por su barrio o el campo, frases cortas, el móvil cerca para que se oiga bien |
| **A cámara con cortes** | Habla a cámara y entran planos de su día | El plano a cámara y 2-4 clips de 5-8 s de lo que cuenta. Se monta con `npm run video` |
| **Delante de una captura** | Ella delante de una nota, un comentario o una foto | Efecto pantalla verde de Instagram, TikTok o CapCut. Un comentario, siempre con el nombre de quien lo escribió tapado |
| **Pantalla partida** | Arriba una cosa y abajo otra | Ella y lo que cuenta, o dos versiones de ella («yo de antes / yo de ahora»). CapCut |
| **Conversación** | Un trozo de una charla con otra persona del equipo | Las dos en una mesa, el móvil en un trípode; se corta un trozo de 30-60 s |
| **Voz en off sobre su día** | Su voz contando algo sobre planos de su día | Nota de voz con la grabadora del móvil y clips de 5-8 s. Se monta con `npm run video` |
| **Clip con una frase** | Un plano real de 5-15 s con una frase en pantalla | Sin voz. Se graban cinco en una tarde (ficha «Clip corto», abajo) |
| **Texto animado** | Textos en movimiento sobre sus fotos | Sin grabar: plantilla de Reel animado (`contenido/videos/plantilla-reel-animado.html`, `npm run carrusel-animado`) |
| **Carrusel** | Varias imágenes que se pasan con el dedo | `npm run carrusel` (ficha «Carrusel», abajo) |
| **Imagen** | Una sola imagen | `npm run carrusel` con una sola imagen |

Combinaciones que no caben (nunca son hueco): están en `taxonomia.json` → `imposibles` (por ejemplo, una lista en una
sola imagen o una explicación en un clip de cinco segundos).

### Formatos héroe

Un formato es una estructura con un plano («Mi historia · Voz en off sobre su día»). No se elige para siempre: se prueba
hasta que los datos dicen cuál es el suyo.

1. **Probar**: en cada semana de 7 piezas, 2 o 3 combinaciones que todavía no ha probado (de «Prueba estos tres
   primero» del último mapa); el resto, con lo que ya sabemos que funciona. El tema de cada pieza lo sigue marcando su
   plan de 100 días: lo que cambia es la forma.
2. **Coronar**: con 3 semanas de datos (unas 20 piezas), el analista elige sus **1 o 2 formatos héroe**: la mejor mediana
   de envíos por cada 1.000 personas alcanzadas entre las combinaciones con al menos 3 piezas, y que a ella le resulten
   fáciles de grabar. Se apuntan en `equipo/<persona>/contenido/aprendizajes.md`.
3. **Repetir**: desde entonces, al menos la mitad de sus piezas van en su formato héroe, para que lo haga cada vez más
   rápido y mejor. Una prueba nueva por semana como mucho. Si en un mes el héroe cae por debajo de su mediana, se vuelve
   a probar.

Pocas piezas engañan: 3 vídeos buenos son una pista, no una regla. Para comparar dos formatos hacen falta unas 15
piezas de cada uno; mientras tanto, se dice «3 vídeos, los 3 por encima de su media», no «funciona».

## Reel / TikTok / Short (vertical 9:16, 30-60 s)

Se graban en la sesión semanal. El mismo vídeo sirve para Instagram, TikTok, YouTube Shorts y Facebook, con el texto
adaptado a cada red.

| Tramo | Duración | Qué |
|---|---|---|
| Gancho | 0-3 s | Una frase que para el dedo: una situación concreta, una pregunta o una confesión. Texto en pantalla igual a lo que se dice. |
| Desarrollo | 3-45 s | Una sola idea, con el esqueleto de su estructura. Escenas cortas, frases de menos de 12 palabras. Ejemplo concreto de su vida. |
| Cierre | últimos 5-10 s | Conclusión en una frase + llamada a la acción suave. |

Combinaciones de partida con nuestro mensaje (hasta que el mapa y los datos digan otra cosa):
- **Idea a cámara**: «El error que yo cometía» o «Lo explico por partes» · A cámara en casa (Otra manera de ganarse la vida).
- **Historia**: «Mi historia» · Voz en off sobre su día o A cámara con cortes (Cambiar de vida).
- **Gasto o inversión**: «El momento en que me di cuenta» · A cámara en casa, una decisión real en 30 s, sin cifras (Invertir en ti).
- **Lo que aprendí**: «Lista» de 3 · A cámara en casa o Texto animado (Mentalidad).
- **Día real o equipo**: «Un día real» o «Día N · la serie» · Voz en off sobre su día (Construyendo en público).
- **Duda frecuente**: «Una duda y su respuesta» · Delante de una captura con la pregunta (Dudas; no en TikTok).

Llamada a la acción: Instagram y Facebook «Te lo cuento en el enlace de mi perfil»; TikTok solo «más en mi perfil», sin
invitar al negocio; YouTube, enlace en la descripción con `?c=CT-123`.

## Clip corto (vertical 9:16, 5-15 s)

El formato que más alcance ha dado en las cuentas del sector que hemos revisado (tres cuentas; ver el Radar): un plano
real del día a día, sin hablar a cámara, que se ve entero y se repite solo. Estructura «Una sola frase» o «Mi historia»
(en la descripción) · plano «Clip con una frase».

- **Una frase en pantalla** que dice el cliente ideal: «No estoy mal en mi trabajo. Simplemente no es suficiente.»
- O **la historia en la descripción**: el plano con «Así ha sido de verdad» en pantalla y, debajo, los momentos
  difíciles contados por escrito.
- Sin llamada a la acción o, como mucho, «más en mi perfil»: estas piezas son para llegar a gente nueva.
- Sin playas, viajes ni lujo como resultado del negocio. Se graban 5 en una tarde y sirven para todas las redes.

## Carrusel (Instagram y Facebook, 1080 × 1350, 3-10 imágenes)

La estructura manda en el largo: 3 imágenes para «Una sola frase» con giro o «Imagina que…», 5 para una «Lista» corta o
un «Antes y ahora», de 7 a 10 para «Mi historia», «Lo explico por partes» o «Niveles».

1. Portada: titular con el gancho (palabra de énfasis en cursiva, como en las webs).
2. El esqueleto de su estructura, una idea por imagen, frases cortas.
3. Resumen o pregunta para comentar.
4. Llamada a la acción.

Se generan desde `contenido/carruseles/plantilla.html` con los colores y las letras de cada persona
(`npm run carrusel`; pasos en `contenido/carruseles/README.md`). Nunca todas las imágenes iguales: al menos 4
composiciones distintas (foto a sangre, polaroid, lista, gráfica, foto partida, cita…), nunca dos iguales seguidas, al
menos 3 fotos reales de la persona y un hilo visual que cruce todas las imágenes.

## Historias (Instagram, a diario)

3-5 historias: 1-2 reales grabadas por la persona en su día + plantillas del agente (pregunta, encuesta, recordatorio del
último Reel). Una vez por semana, sticker de enlace a `/l/instagram?c=CT-123`.

## Vídeo largo (YouTube, 1 al mes, 8-15 min)

Webinar actualizado, preguntas frecuentes o «un mes de mi proyecto». Capítulos en la descripción y enlace con código.
