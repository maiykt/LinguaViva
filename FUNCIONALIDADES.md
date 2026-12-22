# Guía de funcionalidades de LinguaViva

[Volver a la presentación e instalación](README.md) · [Configurar el servidor y los proveedores](deploy/README.md)

| Quiero… | Ir a |
| --- | --- |
| Guardar mi progreso o recuperar la cuenta | [Cuenta y perfil](#cuenta-y-perfil) |
| Practicar un idioma o comprobar mi nivel | [Cursos y diagnóstico](#cursos-y-diagnóstico) |
| Hablar y recibir correcciones | [Conversación y tutor](#conversación-y-tutor) |
| Convertir un libro en actividades | [Lecciones personalizadas](#lecciones-personalizadas) |
| Compartir una lección o encontrar compañeros | [Comunidad y liga](#comunidad-y-liga) |
| Publicar contenido y moderar el foro | [Administración](#administración) |
| Trabajar en el código y comprobar los cambios | [Mantenimiento](#mantenimiento) |

## Cuenta y perfil

Puedes explorar el catálogo y practicar como invitado. Para guardar resultados, crear una biblioteca privada o participar en el foro, selecciona **Empieza gratis** y registra tu nombre, correo y contraseña. Tu nombre aparece en la liga y en lo que publiques.

Guarda el código de recuperación que se muestra una sola vez al registrarte. Si olvidas la contraseña, selecciona **¿Olvidaste tu contraseña?**, escribe tu correo y el código y elige una contraseña nueva. Se cierran las sesiones anteriores y recibes un código de sustitución. La verificación por correo y los accesos con Google y Apple dependen de la [configuración del servidor](deploy/README.md).

En **Perfil → Editar perfil** puedes cambiar el nombre, la ciudad y la meta diaria en minutos. El perfil resume las sesiones terminadas, los idiomas activos, el tiempo de estudio, la precisión, las insignias y la actividad de los últimos siete días. La racha cuenta días con al menos un acierto.

El navegador guarda las traducciones y pruebas en curso en `localStorage`, separadas por cuenta, idioma y unidad. Para reanudar una práctica pendiente, usa el mismo navegador y dispositivo. Las visitas anónimas comparten el espacio de invitado de ese navegador.

## Cursos y diagnóstico

En **Idiomas**, elige inglés, francés, alemán, italiano, portugués, japonés, coreano o chino. Los ocho cursos tienen cuatro unidades de diez expresiones cada una. Las situaciones incluyen saludos y presentaciones, viajes y cafeterías, familia y rutina, y estancias en hoteles.

Para practicar una misma expresión de distintas maneras, selecciona una unidad y cambia de actividad.

| Actividad | Cómo se practica |
| --- | --- |
| Traducción | Elige el significado en español o construye la respuesta con bloques. Puedes escuchar la frase, pedir una pista, saltar o reportar un problema. |
| Dictado | Escucha y escribe en el idioma que estudias. |
| Completar huecos | Lee el contexto y escribe la palabra que falta. |
| Ordenar palabras | Selecciona los bloques en el orden correcto. Pulsa otra vez para retirar una palabra. |
| Tarjetas de memoria | Intenta recordar la frase antes de revelarla. Marca si la recuerdas o necesitas repasarla. |

### Puntos y constancias

En las unidades base, se supera **Traducción** con 7 aciertos de 10. Cada acierto aporta 2 EXP y con 9 o 10 aciertos se añaden 15 EXP. Los corazones son un indicador visual. Al terminar puedes revisar errores y reproducir las frases. Las actividades de refuerzo muestran un resumen y se reinician al salir.

Solo las traducciones base validadas por el servidor cuentan para la liga y las constancias. El progreso antiguo sigue visible. Al superar las cuatro unidades de un idioma con al menos el 70 % en cada una, abre **Perfil → Ver constancia verificable**. Puedes imprimirla o guardarla como PDF. El enlace muestra el nombre usado al emitirla, el curso y la fecha. Es una constancia interna de práctica sin acreditación oficial del MCER.

### Prueba de nivel

**Prueba tu nivel** alterna escucha, vocabulario y traducción inversa sobre las primeras veinte frases del curso. Después de un acierto elige la última frase pendiente y después de un fallo, la primera. Puedes cambiar la velocidad del audio, saltar preguntas y pausar la prueba. El umbral del 85 % separa las sugerencias A1 y A2. El resultado sirve para orientar el estudio inicial.

## Conversación y tutor

**Conversación** ofrece 40 tarjetas por idioma. Escucha la frase y usa el micrófono para repetirla. El reconocimiento compara el texto transcrito con la frase esperada. No evalúa el acento ni los fonemas. La síntesis y el reconocimiento de voz dependen del idioma y el navegador. El navegador puede procesar la voz en línea.

El tutor de IA permite practicar diálogos y recibir correcciones en español. Requiere una cuenta y la configuración de OpenAI. Se envían hasta nueve mensajes por petición y el límite es de 30 mensajes por cuenta y hora. El historial de la interfaz se pierde al salir.

En **Planes**, si Stripe está habilitado, puedes consultar el precio antes de pagar por un pase Pro de 30 días sin renovación automática. Con OpenAI configurado y Stripe desactivado, todas las cuentas tienen acceso al tutor.

## Lecciones personalizadas

### Crear una lección con tus apuntes

1. Inicia sesión, abre **Lecciones personalizadas** y elige el idioma.
2. Escribe un título y pega una frase por línea en **Texto de origen**. Por ejemplo, para inglés puedes usar este diálogo.

   ```text
   Where is the station?
   Walk straight ahead.
   Turn left at the museum.
   ```

3. Pulsa **Generar lecciones**. Revisa el título y las frases, quita los borradores que no necesites y pulsa **Guardar en mi biblioteca**.
4. Abre la lección guardada para hacer dictados, completar huecos, ordenar palabras o practicar con tarjetas. Puedes añadir explicaciones y ejercicios de gramática en la vista previa.

### Importar un libro o una imagen

Selecciona el máximo de lecciones antes de importar. **Importar libro** acepta PDF digital o escaneado, EPUB sin protección, DOCX, TXT, MD e imágenes JPG, PNG o WebP. Al seleccionar el archivo se generan borradores locales. Para trabajar con otro fragmento, edita el texto y pulsa **Regenerar desde el texto**. Esta acción sustituye los cambios en los borradores.

| Límite | Generación local |
| --- | --- |
| Archivo | Hasta 25 MB y dos millones de caracteres. Para Word y EPUB se admiten hasta 24 MB de contenido descomprimido. |
| Frases | Se toman las primeras frases únicas de 3 a 180 caracteres con al menos dos palabras. |
| Lecciones | Hasta 30 por importación, con un máximo de diez frases por lección. |

El reconocimiento óptico de caracteres (OCR) usa Tesseract en el navegador. Se activa al importar imágenes y en páginas PDF con menos de diez letras detectables. Puedes forzar el OCR para todas las páginas y marcar si el original está en español. Revisa especialmente las columnas, los saltos de línea, los encabezados y los manuscritos.

El archivo original permanece en el dispositivo. Cuando guardas, se envía al servidor el contenido de las lecciones. La biblioteca es privada hasta que compartas una lección.

### Analizar un capítulo con IA

El selector reconoce encabezados como *Chapter 1*, *Capítulo 2*, *Unidad 3* y títulos Markdown. Si no detecta el encabezado, pega el capítulo en el campo de texto. Comprueba el OCR y selecciona el fragmento que quieres enviar.

Al confirmar **Generar con IA**, el servidor envía el texto seleccionado a OpenAI. Cada solicitud admite de 50 a 60 000 caracteres y procesa el fragmento completo. Divide los capítulos más largos. Cada cuenta puede hacer hasta seis solicitudes por hora. El resultado incluye de una a tres lecciones con explicaciones, ejemplos y ejercicios con solución. Revisa su exactitud antes de guardarlos.

El servidor necesita `OPENAI_API_KEY` y `OPENAI_MODEL`. El modelo debe admitir [salidas estructuradas](https://developers.openai.com/api/docs/guides/structured-outputs) y tener contexto suficiente. Con Stripe activo se exige Pro o administración. La generación local y la edición manual funcionan sin clave.

## Comunidad y liga

En **Comunidad**, busca temas por palabras, idioma o categoría y ordénalos por fecha o votos. Fuera de producción se incluyen cuatro debates de ejemplo. Inicia sesión para publicar, comentar y votar.

Para compartir una actividad, abre **Mi biblioteca**, elige una lección, escribe un mensaje y confirma que tienes permiso para compartir las frases. El título, el autor y el mensaje serán públicos. Los estudiantes registrados podrán practicar el contenido desde **Comunidad → Solo lecciones compartidas**.

**Retirar del foro** elimina el debate y los comentarios de la vista pública y mantiene la lección privada. Si eliminas la lección también se retira el debate. Administración conserva un registro de los mensajes publicados, incluso tras retirarlos.

En **Perfil → Liga semanal y amigos** puedes enviar, aceptar, rechazar y retirar solicitudes. Entre el lunes y el domingo en UTC cuenta el mejor resultado de cada lección por idioma. Bronce empieza en 0 EXP, Oro en 50 y Diamante en 100.

**Noticias / Eventos** permite filtrar anuncios y encuentros. Las fechas se muestran en la zona horaria del lector.

## Administración

### Dar acceso a una cuenta local

Registra primero la cuenta. Desde la raíz del proyecto, sustituye el correo de ejemplo por el de la persona autorizada.

```sh
npm run admin -- correo@ejemplo.com
```

El comando escribe `ADMIN_USER_ID` en `.env`, excluido de Git. Reinicia el servidor y vuelve a iniciar sesión. En producción usa el gestor de secretos. Asigna siempre el ID de una cuenta existente. El servidor comprueba el permiso en cada operación administrativa.

### Crear y editar lecciones

Entra por **Administración → Crear y editar lecciones** o **Perfil → Crear lecciones**. Selecciona el tipo y el idioma, añade un título y completa los campos. Puedes empezar desde cero o copiar una lección de tu propia biblioteca. La copia se edita de forma independiente.

| Tipo | Qué debes introducir |
| --- | --- |
| Práctica mixta | De una a diez frases para generar dictado, huecos, ordenación y tarjetas. |
| Dictado | Las frases que el estudiante escuchará y escribirá. |
| Completar huecos | Oraciones en las que se ocultará una palabra. |
| Ordenar palabras | Oraciones que se dividirán en bloques. |
| Tarjetas de memoria | Expresiones y sus traducciones, una por línea y en el mismo orden. |
| Traducción | Frases en el idioma de estudio y soluciones en español, emparejadas por línea. |
| Conversación | Preguntas y respuestas modelo en el mismo orden. Se admite voz o escritura. |
| Gramática | Una explicación y ejercicios con pregunta, respuesta y justificación. |
| Prueba de nivel | Preguntas escritas con soluciones y explicaciones. Al final se muestran aciertos y correcciones. |

Pulsa **Publicar** y busca el resultado en **Idiomas → idioma elegido → Lecciones del equipo**. Para cambiarlo o retirarlo, usa **Editar** o **Eliminar** en la lista de publicaciones. Estas acciones afectan a las lecciones complementarias. Las cuatro unidades base y las bibliotecas privadas de otros estudiantes quedan fuera del editor.

### Publicar noticias y moderar el foro

En **Noticias y eventos**, escribe el título y el mensaje. Deja la fecha vacía para una noticia o elige la fecha y hora local para un evento.

**Registro del foro** permite buscar y paginar temas y comentarios por autor, título y texto. Conserva el nombre visible, el contenido, el tema y la fecha, y añade entradas al eliminar publicaciones. Las entradas existentes al instalar el registro se importan una vez. Las ya eliminadas antes de la instalación no pueden recuperarse.

El registro solo está disponible para administración y no caduca automáticamente. Excluye borradores, archivos y conversaciones con el tutor. Antes de abrir el servicio al público, define y comunica una política de conservación y acceso que incluya las copias de seguridad.

## Mantenimiento

| Área | Archivos y responsabilidades |
| --- | --- |
| Navegación y diseño | `src/main.jsx` gestiona las rutas por hash, la portada y los planes. [DESIGN.md](DESIGN.md) describe la guía visual. Las imágenes de `public` provienen del diseño de Stitch. |
| Estudio | `src/catalog.js` contiene las traducciones, categorías y selección de preguntas. Mantén las traducciones alineadas por índice con `meanings`. `src/extension.js` amplía las unidades de familia y hotel. `src/core.js` agrupa métricas, voz y cliente HTTP. |
| Vistas | `src/Account.jsx`, `src/Study.jsx` y `src/Forum.jsx` agrupan cuenta, prácticas y foro. `src/Practice.jsx` gestiona voz y tutor. `src/Community.jsx` contiene liga, amistades, pases y constancias. |
| Biblioteca | `src/lessons/` contiene la importación, el OCR y las actividades. `backend/lessons.js` protege la propiedad y sincroniza la visibilidad con el foro en SQLite. |
| Editor | `src/lessons/types.js` define los nueve tipos compartidos por cliente y servidor. Las lecciones sin tipo usan práctica mixta. `src/Editorial.jsx` muestra el editor y las publicaciones. `backend/admin.js` valida preguntas y pares de respuestas antes de guardar en `editorial`. |
| Ejercicios | `Trainer.jsx` dirige las actividades de frases, `Grammar.jsx` los ejercicios explicados y `CustomQuiz.jsx` las traducciones, conversaciones y pruebas. Las respuestas escritas ignoran mayúsculas y puntuación, y conservan tildes y separaciones entre palabras. |
| Servidor | `server.js` inicializa SQLite y expone JSON bajo `/api`. Usa cookies HttpOnly y contraseñas con scrypt y sal individual. La tabla `reports` recibe los reportes de ejercicios. `backend/` separa configuración, identidad, progreso y proveedores. |

### Portada y capturas

El componente Home reproduce [study.mp4](public/study.mp4) en bucle y sin sonido. Mientras carga muestra `public/3.jpg`. El marco tiene una relación de aspecto de 1,35 y `object-fit: cover` recorta el vídeo vertical sin deformarlo. Para sustituirlo, conserva el nombre y vuelve a compilar.

Con Edge instalado, ejecuta `npm run build` y después `node scripts/screenshots.js`. El script usa el puerto 3097 y una base SQLite en memoria con ejemplos ficticios. Actualiza las tres imágenes de [docs/img](docs/img) sin utilizar la cuenta local.

### Pruebas y despliegue

- `npm test` comprueba catálogo, puntuaciones, permisos, registro del foro, publicaciones e integraciones simuladas. Deja libre el puerto 3096.
- Tras compilar, `node scripts/browser.js` usa Edge y SQLite en memoria en el puerto 3094. Verifica el vídeo, la importación de documentos sintéticos, un PDF escaneado, el editor y la navegación móvil a 375 px. Genera `home.png` localmente.
- Las pruebas de capítulos usan respuestas simuladas. Para probar un proveedor real, usa material autorizado y controla el consumo de la API.
- Consulta la [guía de producción](deploy/README.md) y la [plantilla de configuración](config.example.env) para habilitar los servicios externos.

### Documentación antes de subir cambios

En cada entrega, revisa las funciones nuevas, modificadas o retiradas y actualiza esta guía en la sección correspondiente. Incluye la ruta de acceso, los pasos de uso, los permisos y los límites. Mantén la presentación y el arranque rápido en el README. [AGENTS.md](AGENTS.md) recoge esta regla para futuras sesiones de Codex.

Para subidas manuales, [scripts/pre-push](scripts/pre-push) avisa si encuentra cambios de la aplicación sin cambios en la guía. El aviso no bloquea la subida ni redacta texto. En una nueva copia de Windows puedes instalarlo con el siguiente comando de PowerShell si no tienes ya un hook propio y usas el directorio predeterminado de Git.

```powershell
if (-not (Test-Path .git/hooks/pre-push)) {
    Copy-Item scripts/pre-push .git/hooks/pre-push
}
```
