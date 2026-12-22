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
- `DESIGN.md` recoge la guía visual suministrada. Las imágenes de `public` proceden del diseño de inicio de Stitch. El vídeo de estudio se añadió por separado.
- Ejecuta `npm test` para validar el catálogo y la puntuación. Tras compilar, `node scripts/browser.js` usa Microsoft Edge instalado y una base en memoria en el puerto 3094. Genera home.png como captura local.

## Vídeo de portada

El componente Home de `src/main.jsx` reproduce [study.mp4](public/study.mp4) en bucle, en silencio y dentro de la página. La imagen `public/3.jpg` aparece mientras carga el vídeo. El marco sobre la racha mantiene una proporción de 1,35. En `src/style.css`, `object-fit: cover` recorta los bordes del vídeo vertical sin deformarlo.

Para sustituirlo, reemplaza el archivo en `public`, conserva el nombre y ejecuta `npm run build`. Vite copia el MP4 al directorio de distribución. La prueba de Edge comprueba la reproducción y el ajuste al marco en escritorio y móvil.

## Tipos de lección y material personalizado

1. En **Idiomas**, selecciona un idioma y una de sus cuatro unidades. Practica traducción, dictado, huecos, ordenar palabras o tarjetas. La conversación y el diagnóstico abarcan el idioma completo. Solo la traducción puntúa para la liga y las constancias. Las actividades de refuerzo muestran un resumen al finalizar y se reinician al salir.
2. Inicia sesión y abre **Lecciones personalizadas**. Elige el idioma del libro y un máximo de 1 a 30 lecciones antes de importar. Puedes pegar texto, escribir una frase por línea o seleccionar un PDF digital o escaneado, una imagen JPG, PNG o WebP, EPUB sin protección, DOCX, TXT o MD (hasta 25 MB). La selección del archivo genera los borradores automáticamente. Para cambiar el fragmento, edita el texto y pulsa Regenerar.
3. El navegador extrae texto sin enviar el archivo al servidor ni a una IA. Se procesan hasta dos millones de caracteres y 24 MB de contenido descomprimido para archivos de Word y EPUB. Se toman las primeras frases únicas de 3 a 180 caracteres y al menos dos palabras, en grupos de diez. El OCR se ejecuta con Tesseract en el navegador para imágenes y páginas con menos de diez letras detectables. Puedes forzarlo para todas las páginas. Selecciona el idioma del libro o marca el original en español. Los saltos de línea, encabezados y el orden de lectura de un PDF pueden requerir corrección manual.
4. Revisa cada borrador y guarda las lecciones en tu biblioteca privada. Cada lección genera dictados, ejercicios de huecos, ordenación y tarjetas auditivas. La síntesis de voz requiere una voz compatible en el dispositivo.
5. Abre una lección guardada y escribe un mensaje para compartirla. Confirma los permisos de uso antes de publicar. El foro muestra el título, autor y mensaje públicamente. Los estudiantes con sesión iniciada pueden abrir y practicar las frases desde **Solo lecciones compartidas**. Al retirar la publicación se eliminan el debate y sus comentarios y se conserva la lección privada. Borrar la lección también retira el debate.
6. El código de interfaz y generación está en `src/lessons`. El módulo `backend/lessons.js` gestiona las rutas /api/lessons, verifica la propiedad y sincroniza la visibilidad con el foro mediante SQLite. Las pruebas de Edge usan documentos sintéticos en memoria.

## Capítulos con IA y administración

**Lecciones personalizadas** reconoce encabezados como Chapter 1, Capítulo 2, Unidad 3 o títulos Markdown. Revisa el texto extraído y selecciona un capítulo o pega el fragmento exacto. Con tu confirmación se envía el texto elegido al servidor y a OpenAI. Se procesa completo (50 a 60 000 caracteres, máximo seis solicitudes por hora y cuenta). Divide capítulos más largos manualmente. El formato del libro puede dificultar reconocer encabezados, columnas, manuscritos y páginas con texto incrustado. Comprueba el OCR antes de enviar.

Configura OPENAI_API_KEY y OPENAI_MODEL en el servidor como se describe en [producción](deploy/README.md). El modelo debe admitir [salidas estructuradas](https://developers.openai.com/api/docs/guides/structured-outputs) y suficiente contexto para el capítulo. La generación produce de una a tres lecciones con explicaciones gramaticales, ejemplos y ejercicios corregibles. Revisa su exactitud antes de guardar. Con Stripe activo se exige Pro o administración. El modo local de frases y la edición manual siguen disponibles sin clave.

Para asignar el panel a una cuenta local existente, desde la raíz ejecuta `npm run admin -- correo@ejemplo.com` con su correo real. El comando escribe ADMIN_USER_ID en .env, excluido de Git. Reinicia el servidor y vuelve a iniciar sesión. En producción usa el gestor de secretos. Nunca asignes el permiso a un ID futuro. La autorización se comprueba en el servidor.

- **Administración → Crear y editar lecciones** permite publicar, editar o eliminar lecciones complementarias por idioma. También puedes entrar por Perfil → Crear lecciones. Elige práctica mixta, dictado, completar huecos, ordenar palabras, tarjetas de memoria, traducción, conversación, gramática o prueba de nivel. En tarjetas, traducción y conversación escribe una respuesta por línea, en el mismo orden que las frases. La prueba muestra aciertos y correcciones, sin asignar un nivel oficial. Los alumnos encontrarán el contenido en Idiomas → idioma elegido → Lecciones del equipo. Puedes copiarlas desde tu propia biblioteca o crearlas manualmente. Las copias son independientes. No modifica las cuatro unidades base que intervienen en las puntuaciones y constancias ni da acceso a bibliotecas privadas de terceros.
- **Noticias / Eventos** muestra anuncios y encuentros en la zona horaria del lector. En el panel, deja la fecha vacía para una noticia o elige fecha y hora para un evento.
- **Registro del foro** conserva autor visible, texto, tema y fecha de publicaciones y comentarios, con entradas adicionales al eliminarlos. Las entradas previas disponibles se importan una vez. No se recuperan textos eliminados antes de esta actualización. No se registran borradores, archivos ni conversaciones con el tutor. El registro es privado para administración, admite búsqueda y paginación y no caduca automáticamente. Antes de abrir el servicio al público define y comunica una política de conservación y acceso, incluyendo las copias de seguridad.
- Las pruebas cubren permisos, retirada de comentarios y debates, altas y cambios de contenido, reconocimiento de un PDF escaneado y validación del capítulo mediante una respuesta simulada. Para probar un proveedor real usa material autorizado y controla el consumo de la API.

### Mantenimiento del editor

- `src/lessons/types.js` define los nueve tipos que comparten el editor y el servidor. Las lecciones antiguas sin tipo se abren como práctica mixta.
- `src/Editorial.jsx` gestiona la edición y la vista del alumno. `Trainer.jsx` dirige las actividades de frases, `Grammar.jsx` los ejercicios con explicación y `CustomQuiz.jsx` las traducciones, conversaciones y pruebas escritas.
- `backend/admin.js` valida el tipo, las preguntas y la correspondencia entre frases y respuestas antes de guardar en la tabla `editorial`. Las respuestas escritas se comparan sin distinguir mayúsculas ni puntuación. Se conservan las tildes y las separaciones entre palabras.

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
