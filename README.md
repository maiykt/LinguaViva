# LinguaViva

Aplicación de estudio para hispanohablantes con React, Vite, Express y SQLite. Usa Node.js 24 y npm. Desde la raíz del repositorio ejecuta

```sh
npm ci
npm run dev
```

Abre [LinguaViva](http://127.0.0.1:3000). Para servir la versión compilada, detén el servidor de desarrollo y ejecuta `npm run build` y después `npm start`. El servidor escucha en la interfaz local. Admite las variables `PORT` y `DB_FILE` (por defecto 3000 y lingua.sqlite).

## Recorrido

1. Crea una cuenta con tu correo. Guarda el código de recuperación privado que aparece una sola vez. Al usarlo se invalidan las sesiones anteriores y se emite otro código.
2. Elige uno de los ocho idiomas. Cada curso tiene cuatro lecciones de diez expresiones. El audio usa las voces disponibles en el navegador. Puedes ordenar bloques o seleccionar traducciones.
3. Se supera una lección con siete aciertos. Cada acierto suma dos puntos y a partir de nueve recibes quince adicionales. Los corazones son un indicador visual. El resumen permite escuchar frases y revisar errores.
4. La prueba de veinte preguntas intercala escucha, vocabulario y traducción inversa. Un acierto selecciona el último elemento pendiente y un fallo el primero. El umbral del 85 % separa las sugerencias A1 y A2. Es una estimación de práctica sin validación MCER.
5. En el perfil puedes editar tu nombre, ciudad y meta. Las sesiones terminadas alimentan el historial. La racha cuenta días con algún acierto. Los ejercicios en curso se guardan en localStorage por usuario, dispositivo e idioma. Las visitas anónimas comparten el espacio de invitado de ese navegador.
6. Fuera de producción el foro incluye cuatro debates de ejemplo. Para publicar, comentar o votar necesitas iniciar sesión. Los reportes de ejercicios se guardan en la tabla reports.

## Organización y pruebas

- `src/main.jsx` contiene navegación por hash, portada y plan gratuito. `Account`, `Forum` y `Study` agrupan las vistas de cada área.
- `src/catalog.js` reúne las traducciones por índice, las categorías y la selección de preguntas. Mantén las listas alineadas con meanings al editar. `src/core.js` contiene las métricas, la lectura en voz alta y el cliente HTTP.
- `server.js` inicializa la base, gestiona sesiones mediante cookies HttpOnly y expone las rutas JSON bajo /api. Las contraseñas usan scrypt con sal individual. La base local queda excluida de Git.
- `DESIGN.md` recoge la guía visual suministrada. Los recursos de public provienen del diseño de inicio de Stitch.
- Ejecuta `npm test` para validar el catálogo y la puntuación. Tras compilar, `node scripts/browser.js` usa Microsoft Edge instalado y una base en memoria en el puerto 3094. Genera home.png como captura local.

## Conversación, comunidad y Pro

- **Conversación** incluye 40 tarjetas por idioma con reproducción y reconocimiento de voz cuando el navegador lo admite. Compara la transcripción normalizada con la frase esperada. No mide acento ni fonemas. El tutor conversacional usa la API de OpenAI si se configura.
- **Perfil → Liga semanal y amigos** muestra los resultados de la semana UTC, permite enviar, aceptar, rechazar y retirar solicitudes. Cuenta la mejor puntuación por idioma y lección. Bronce comienza en 0 EXP, Oro en 50 y Diamante en 100.
- **Perfil → Constancia** permite imprimir o guardar un PDF con enlace de verificación tras superar las cuatro unidades con un mínimo del 70 % en cada una. Se conserva el nombre usado al emitirla. Es una constancia interna de práctica. No acredita un nivel oficial ni comprueba la identidad del alumno.
- **Planes** ofrece un pase opcional de 30 días al tutor, sin renovación. Stripe presenta el precio antes de pagar. Sin Stripe y con OpenAI configurado, todas las cuentas tienen acceso al tutor.
- El progreso previo sigue visible. Solo las lecciones recalculadas por el servidor desde esta actualización cuentan para la liga y las constancias. El diagnóstico sigue usando las primeras veinte frases.

## Despliegue y mantenimiento

Consulta la [guía de producción](deploy/README.md) y [plantilla de configuración](config.example.env). La aplicación funciona localmente sin claves externas.

El directorio `backend` separa configuración, identidad, progreso y proveedores. `src/Practice.jsx` gestiona el micrófono y el tutor. `src/Community.jsx` contiene liga, amistades, pases y constancias. `src/extension.js` contiene las unidades de familia y hotel.

Las pruebas de API y proveedor usan SQLite en memoria y servicios simulados. Ejecuta `npm test` con el puerto 3096 libre. El recorrido en Edge verifica además las rutas nuevas a 375 px. No se requiere una cuenta de pago para las pruebas.
