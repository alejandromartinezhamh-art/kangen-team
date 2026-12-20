---
name: aprender
description: Aprendizaje del equipo. Convierte cada opinión sobre una idea, un guion o una pieza (de Alejandro, de la propia persona o de cualquiera del equipo) y cada versión final publicada en reglas que mejoran su ficha de voz, los aprendizajes del equipo y las piezas que aún no se han publicado. Úsala siempre que alguien diga qué le gusta o qué no de un contenido, cuando haya comentarios o «Tu comentario» en un documento de ideas, cuando una pieza tenga algo en la propiedad Feedback, y cuando una pieza pase a Aprobado o Publicado.
---

# Aprender de cada opinión y de cada pieza final

El sistema mejora con cada pieza. Una opinión que se queda en el chat o en un comentario se pierde: aquí se convierte en
una regla que los demás agentes (`plan-semanal`, `guion`, `revisar-normas`) leen antes de escribir.

## De dónde sale lo que se aprende
1. **Opiniones**: en el chat; en los comentarios o la columna «Tu comentario» de un documento de ideas; en la propiedad
   **Feedback** de una pieza del Calendario (`collection://da1053df-19d6-4cfc-8547-c77f511392ae`); en comentarios de
   Notion; mensajes que alguien reenvía.
2. **Versiones finales**: cada pieza en Estado Aprobado, Programado o Publicado con **Aprendido** sin marcar. Compara el
   texto final con el desplegable «Propuesta de Claude» de su página (lo deja `guion`): cada cambio es una opinión
   aunque nadie la haya escrito.
3. **Números**: lo que apunta `resultados` cada domingo (**Resultado**, **Siguiente paso**, **Gancho ganador**). Un
   gancho que gana en los Reels de prueba es una opinión del público: pásalo como regla («Le funcionan los ganchos
   con…») cuando se repita en dos piezas.

## Qué hacer con cada opinión
1. **Entiéndela**: qué parte (gancho, texto, tono, una palabra, la foto, el diseño, el formato, el tema) y por qué.
   Si no está claro, pregunta una sola cosa concreta.
2. **Decide a quién afecta**:
   - **Solo a esa persona** (sus palabras, su tono, lo que cuenta y lo que no, sus fotos): su **ficha de voz** en
     Notion (`collection://8fdf7563-98ef-41e5-8899-19349d98657d`), sección **«Feedback y aprendizajes»** (créala al
     final de la ficha si no existe). Una línea por regla: fecha · de quién · qué pasó · **regla** («Nunca…», «Mejor…»,
     «Le gusta…»). Si contradice algo de la ficha, corrige también esa parte y dilo en la regla.
   - **A todo el equipo** (cómo funcionan los ganchos, los carruseles, el diseño, un formato): `contenido/aprendizajes-equipo.md`
     con el mismo formato, y si es una norma fija, el archivo que la manda (`contenido/formatos.md`,
     `contenido/ganchos.md`, `equipo/<persona>/design.md` o la instrucción del agente en `.claude/skills/`).
     **El repositorio es público**: ahí nunca va su historia, su salud, su familia ni nada marcado con ⚠.
     **Si no puedes escribir en el repositorio** (Claude en la web, o una persona que no es Alejandro): no toques los
     archivos. Crea una fila en Notion → **Propuestas para todo el equipo**
     (`collection://41857db8-a618-8110-99bf-000bb8441638`) con la regla en **Qué cambiar** (sin datos personales),
     de dónde sale en **Por qué**, quién opinó en **De**, el tema en **Sobre** y la pieza en **Pieza**.
   - **Solo a esa pieza** (un dato, un error): se corrige la pieza y basta.
3. **Aplícala ya**:
   - La pieza o la idea de la que habla: reescríbela (o rehaz las imágenes) y súbele la versión (v2, v3…).
   - Las demás piezas de esa persona en Idea, Guion, Grabado o Editado: revísalas con la regla nueva y cámbialas si
     les afecta. Las que ya están en Para aprobar o después, no se tocan sin preguntar.
4. **Marca** **Aprendido** en la pieza y deja en **Notas** una línea: «Aprendido el <fecha>: <reglas>».

## Propuestas pendientes (solo en una sesión con el repositorio)
Mira las filas de **Propuestas para todo el equipo** en Estado «Nueva». Aplica cada una al archivo que toque (como en el
paso 2) y pásala a «Aplicada», o a «Descartada» con el motivo en **Por qué** si choca con las normas o con otra regla.
Si cambias un agente (`.claude/skills/`), regenera su paquete para Claude en la web (`contenido/agentes-web/README.md`).

## Al terminar
Resume en el chat, en pocas líneas: qué reglas nuevas hay y dónde están, qué piezas o ideas has cambiado y qué sigue
pendiente de decidir. Si una opinión choca con las normas (`estrategia/normas-comunicacion.md`), las normas mandan:
explica por qué y propone una alternativa.
