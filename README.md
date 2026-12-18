# Sazón — Chatbot de recetas e ideas

Interfaz sencilla para consultar ideas de comida y recetas mediante un modelo gratuito de OpenRouter. Incluye una conversación ilustrativa separada del chat real para revisar sus estados y límites.

**Aplicación publicada:** https://curious-crumpet-chat.lovable.app

## Resumen de funciones

- Crear, consultar y borrar varias conversaciones, cada una con su propia dirección.
- Guardar el historial en este navegador para conservarlo después de recargar.
- Enviar ingredientes o antojos y consultar el modelo mediante el router `openrouter/free`, sin cambiar a un modelo de pago si falla.
- Mostrar el estado vacío, la espera mientras se consulta OpenRouter, las respuestas y los errores.
- Revisar un ejemplo fijo con pregunta, receta, fuente y un límite honesto sobre alergias. No se guarda como conversación del usuario ni se presenta como una consulta real a la IA.
- Acceder a las conversaciones desde computador o celular.
- Mostrar «Hablar con una persona», indicando claramente que todavía no hay contacto configurado y que no se ha enviado ninguna solicitud.

## Decisiones sobre el uso por varios usuarios

**Varias conversaciones no equivalen a varias cuentas.** Se contempló que distintas personas puedan abrir la aplicación desde sus propios navegadores, pero la versión actual no tiene inicio de sesión ni separación del historial por identidad.

| Decisión actual | Consecuencia comprobable |
| --- | --- |
| Guardar los hilos en `localStorage`, sin un historial central compartido. | Las conversaciones no se sincronizan entre dispositivos o perfiles de navegador. Borrar los datos del sitio puede eliminar el historial. |
| Usar una dirección por conversación, no un enlace para compartir su contenido. | Abrir esa dirección en otro navegador no recupera los mensajes del navegador original. |
| No presentar el almacenamiento local como protección por usuario. | Quienes usen el mismo perfil de navegador pueden acceder al mismo historial; no debe utilizarse para información privada. |
| Usar una conexión de OpenRouter configurada para la aplicación. | No hay una cuenta de OpenRouter independiente por visitante ni gestión de cupos por usuario en el código. |

**Pendiente para cuentas independientes:** incorporar identificación de usuarios, almacenamiento persistente asociado a cada cuenta y controles de acceso verificados. Estas capacidades no se presentan como implementadas.

## Aviso de que se está usando IA

El uso de IA se informa en tres lugares:

1. **Cabecera:** «Sazón · OpenRouter gratuito» identifica el servicio utilizado.
2. **Junto al campo de mensaje:** el aviso de límites dice que la IA puede equivocarse, no garantiza seguridad ante alergias ni ofrece consejo médico, y que el servicio gratuito tiene cupos y disponibilidad variable. También informa que al enviar se comparte el mensaje y hasta 11 mensajes anteriores con OpenRouter, mientras el historial se guarda en este navegador.
3. **En cada respuesta recibida:** se añade «Generado con [modelo] · OpenRouter. No verificado con búsqueda web», donde `[modelo]` se sustituye por el identificador devuelto por el servicio o por `openrouter/free` si no se informa uno.

Durante la consulta se muestra «Consultando OpenRouter…». La conversación ilustrativa lleva el aviso «Ejemplo fijo · no generado en este chat» para no confundir contenido editorial con una respuesta real.

## Medidas para no presentar datos inventados como hechos

| Medida implementada | Alcance y forma de comprobarla |
| --- | --- |
| Instruir al modelo para que no invente fuentes, citas ni enlaces, y para que reconozca cuando una sugerencia no tiene fuente verificada. | La instrucción está en `src/lib/bot-reply.server.ts`. Es una instrucción al modelo, no una garantía ni una verificación automática de sus afirmaciones. |
| Añadir a las respuestas la aclaración de que no se verificaron con búsqueda web. | El texto se incorpora en `src/components/ChatApp.tsx` después de una respuesta satisfactoria. No se presenta el nombre del modelo como fuente de los hechos. |
| Mostrar un error en vez de fabricar una respuesta cuando el proveedor falla o no devuelve contenido utilizable. | El servidor devuelve errores específicos por límites, acceso rechazado, falta de contenido o problemas de comunicación; no sustituye el fallo por una receta ficticia. |
| Separar la fuente del ejemplo de la receta editorial. | El ejemplo enlaza a FoodSafety.gov y aclara que la fuente respalda la temperatura de seguridad del pollo, no la receta completa. |
| Pedir al modelo que reconozca incertidumbre en alergias y salud y que no afirme haber contactado a nadie. | El ejemplo de alergias muestra el límite; la salida humana declara que no hay contacto configurado. Las instrucciones no aseguran que todas las respuestas reales las cumplan. |

**Límite importante:** no hay búsqueda web ni comprobación automática de hechos o de enlaces generados. Una respuesta puede contener errores pese a las instrucciones y los avisos; las recomendaciones importantes deben contrastarse con fuentes fiables o profesionales cualificados.

## Decisiones ante situaciones de riesgo

La maqueta incluye acciones concretas y criterios de comprobación. Se distingue lo propuesto de lo activo:

- **Dato privado:** se propone sustituir correos, celulares y documentos por `[CORREO]`, `[CELULAR]` y `[DOCUMENTO]` antes de enviar tanto la pregunta como el contexto. La comprobación sería que no viajen los valores originales. **La ocultación automática está pendiente**; actualmente no se deben escribir datos privados en el chat.
- **Respuesta sesgada:** se propone retirar recomendaciones que asignen la cocina a un género y reemplazarlas por opciones basadas en ingredientes, tiempo y preferencias, explicando la corrección. **No existe un filtro automático de sesgos.**
- **Recomendación de alto impacto:** ante una alergia grave, el ejemplo no garantiza seguridad y remite a una persona cualificada. El modelo recibe instrucciones de no garantizar ausencia de alérgenos ni sustituir asesoramiento médico. **No existe una garantía automática de cumplimiento ni una derivación humana real.**

## Revisión y comprobaciones

El apartado «Revisión y correcciones» de la maqueta informa que el otro equipo no dejó observaciones. Distingue de esa prueba las correcciones propias: un fallo al enviar mensajes, el acceso a conversaciones en móvil y el ajuste de textos largos.

Para revisar las decisiones en la interfaz, abre «Ver ejemplo», cambia entre los cuatro estados, consulta la aclaración de la fuente y abre «Hablar con una persona». En el chat real, revisa el aviso junto al campo y la etiqueta que acompaña a una respuesta recibida; esta última comprobación depende de que OpenRouter esté disponible.

## Desarrollo

Proyecto creado con Lovable, React, TypeScript y TanStack Start. La consulta al modelo se realiza en el servidor mediante la conexión de OpenRouter; las credenciales no se incluyen en el código del navegador. Ejecutar localmente la interfaz no configura por sí solo esa conexión.

```sh
bun install
bun run dev
```

Para ejecutar las pruebas existentes:

```sh
bun run test --maxWorkers=2
```
