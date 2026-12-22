# LinguaViva

LinguaViva es una aplicación web para hispanohablantes que quieren practicar idiomas con situaciones cotidianas. Puedes aprender a pedir un café, escuchar cómo se pronuncia una frase y convertir las páginas de un libro en ejercicios propios.

![Inicio de LinguaViva con acceso al catálogo y la meta diaria de estudio](docs/img/inicio.png)

| Elige cómo practicar | Crea lecciones con tus materiales |
| --- | --- |
| [![Curso de inglés con cuatro unidades y actividades de traducción, dictado y memoria](docs/img/idiomas.png)](docs/img/idiomas.png) | [![Importador de libros y biblioteca privada con tres lecciones de ejemplo](docs/img/personalizadas.png)](docs/img/personalizadas.png) |
| Repasa una unidad con dictados, tarjetas o ejercicios de ordenar palabras. | Importa apuntes, documentos o páginas escaneadas. Revisa las frases y guarda la lección en tu biblioteca. |

Los cursos iniciales cubren **inglés, francés, alemán, italiano, portugués, japonés, coreano y chino**. Cada idioma tiene cuatro unidades de diez expresiones. Con una cuenta puedes seguir tu progreso, compartir lecciones en el foro y participar en la liga semanal.

[Guía de funcionalidades](FUNCIONALIDADES.md) · [Panel de administración](FUNCIONALIDADES.md#administración) · [Despliegue](deploy/README.md)

## Cómo ejecutar LinguaViva en tu PC

Necesitas [Node.js 24](https://nodejs.org/) con npm. Para clonar el repositorio privado también necesitas [Git](https://git-scm.com/downloads) y acceso a la cuenta de GitHub autorizada. Las actividades básicas y la lectura de documentos funcionan sin claves de IA.

### 1. Descarga el proyecto

Si ya descargaste el ZIP, extráelo y abre una terminal en la carpeta que contiene `package.json`. Continúa en el paso 2. Usa estos comandos si prefieres descargarlo con Git.

```sh
git clone https://github.com/maiykt/LinguaViva.git
cd LinguaViva
```

### 2. Instala las dependencias e inicia el servidor

```sh
npm ci
npm run dev
```

Mantén la terminal abierta. En Windows, si PowerShell bloquea `npm.ps1`, usa `npm.cmd ci` y `npm.cmd run dev`.

### 3. Haz tu primera lección

1. Abre [LinguaViva en tu navegador](http://127.0.0.1:3000). Si quieres guardar el progreso desde el primer ejercicio, pulsa **Empieza gratis** y crea una cuenta.
2. Entra en **Idiomas → Inglés → Saludos y presentaciones** y pulsa **Empezar** en **Traducción**.
3. Elige una respuesta, pulsa **Comprobar respuesta** y continúa hasta el resumen. También puedes [crear una lección con tus apuntes](FUNCIONALIDADES.md#lecciones-personalizadas).

Usa **Ctrl + C** para detener el servidor. Para volver a abrir la aplicación, ejecuta `npm run dev` desde la carpeta del proyecto. Si prefieres usar la versión compilada, detén el servidor de desarrollo y ejecuta `npm run build` y después `npm start`.

**Tus datos se guardan en esta PC.** El primer inicio crea `lingua.sqlite` si no existe. Git no descarga las cuentas ni el progreso de otro equipo. Puedes cambiar la ubicación de la base y el puerto local con `DB_FILE` y `PORT` en [la configuración del servidor](config.example.env).
