# Operación de LinguaViva

## Instalación

1. Usa Node 24. Instala con `npm ci`, ejecuta `npm test` y compila con `npm run build`. Para el recorrido de interfaz en una máquina con Edge, ejecuta `node scripts/browser.js`.
2. Copia `config.example.env` a `.env` en la raíz o usa el gestor de secretos del servidor. El entorno tiene prioridad. Nunca pongas secretos en el frontend, variables VITE ni repositorio. Usa una base de datos separada para pruebas.
3. Define NODE_ENV=production, PUBLIC_URL con el origen HTTPS real sin ruta, PORT=3000 y DB_FILE en almacenamiento persistente fuera de dist. Configura SMTP_URL y MAIL_FROM. La aplicación rechaza el arranque de producción sin HTTPS configurado o sin correo. No uses el servidor de desarrollo en Internet.
4. Ejecuta `npm start` como usuario sin privilegios bajo un supervisor. El servicio escucha en 127.0.0.1. Configura el dominio y DNS en el proxy de la misma máquina. El [Caddyfile](Caddyfile) es un ejemplo. Publica únicamente HTTPS y la redirección HTTP del proxy. Comprueba la redirección, el certificado, las cabeceras de Helmet y la cookie Secure. No se ha desplegado un dominio desde este repositorio.
5. Comprueba GET /api/me sin sesión (null) y GET /api/features (solo indicadores de servicios). Usa una sola instancia. Las cuotas, el estado OAuth y los códigos temporales viven en memoria y caducan al reiniciar. La clasificación recorre los perfiles de SQLite. Antes de escalar, migra a almacenamiento compartido y paginación.
6. Para actualizar, detén el servicio, copia la base completa a almacenamiento protegido y registra el commit actual. Se añaden tablas al iniciar. Ensaya la restauración en otra ruta. Si la actualización falla, restaura la versión anterior con su base y reinstala desde su lockfile. No publiques bases, respaldos ni registros con datos personales.

## Acceso y correo

- SMTP_URL admite una URL SMTP autenticada, por ejemplo `smtps://usuario:clave@servidor:465`. Codifica caracteres reservados. MAIL_FROM debe ser un remitente autorizado. En registro, escribe el correo y solicita el código de seis cifras. Caduca en diez minutos o cinco intentos fallidos. La recuperación de contraseña continúa usando el código privado de la cuenta. Las cuentas locales antiguas no se reverifican automáticamente. Usa una base nueva al pasar de una demo a un servicio público.
- [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) usa GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET de una aplicación web. Registra PUBLIC_URL seguido de /oauth/google/callback como retorno exacto.
- [Sign in with Apple](https://developer.apple.com/documentation/signinwithapple/incorporating-sign-in-with-apple-into-other-platforms) usa APPLE_CLIENT_ID (Services ID) y APPLE_CLIENT_SECRET (JWT de cliente firmado por el titular y renovado antes de caducar). Configura el dominio verificado y /oauth/apple/callback con HTTPS. El retorno usa POST de formulario.
- Las identidades externas se reconocen por proveedor y sujeto tras validar estado, navegador, nonce, firma, emisor y audiencia. En el primer acceso se exige correo verificado. Si ya existe una cuenta con el mismo correo se mantiene separada y se pide el método original. Prueba acceso, cancelación, sesión nueva y cierre en ambos proveedores antes del lanzamiento.
- ADMIN_USER_ID debe ser el identificador numérico de una cuenta propia ya creada y comprobada en /api/me. Déjalo vacío hasta entonces. Permite eliminar debates y comentarios desde Comunidad. Los reportes de ejercicios permanecen en reports.

## Tutor y cobros

- Define OPENAI_API_KEY y OPENAI_MODEL con un modelo habilitado para la [API Responses](https://developers.openai.com/api/docs/quickstart). El servidor envía hasta nueve mensajes por petición con store desactivado. El historial de la interfaz se pierde al salir. Límite local de 30 mensajes por cuenta y hora. Configura límites de gasto del proveedor antes de abrir el registro. El navegador puede delegar el reconocimiento de voz en otro servicio. Informa al usuario de este tratamiento antes del lanzamiento.
- Para restringir el tutor al pase Pro, configura también STRIPE_SECRET_KEY, STRIPE_PRICE_ID de pago único y STRIPE_WEBHOOK_SECRET. Usa primero el entorno de pruebas. El importe y la moneda se definen en Stripe. La URL de éxito por sí sola no habilita el pase.
- Registra un [webhook de Checkout](https://docs.stripe.com/checkout/fulfillment) en PUBLIC_URL seguido de /stripe/webhook para checkout.session.completed, checkout.session.async_payment_succeeded y charge.refunded. El servidor comprueba la firma sobre el cuerpo original, el estado pagado y el precio. Conserva un registro por pago. Un reembolso completo revoca ese pase. No se automatizan disputas ni devoluciones parciales. Evita cambiar el precio mientras haya pagos pendientes.
- Antes de activar claves reales, verifica un pago aprobado, otro cancelado, entrega duplicada y devolución completa en Stripe de pruebas. Revisa la fecha de Pro en el perfil y el acceso al tutor. Sin Stripe configurado el tutor habilitado queda disponible para todas las cuentas.

## Alcance de la verificación

El servidor valida las respuestas y el orden del ejercicio. El tiempo sigue procediendo del dispositivo y el material se distribuye al navegador. La constancia es de finalización de prácticas, nunca un examen supervisado. Cualquier persona con el enlace puede consultar el nombre, curso y fecha. Para certificación oficial se requiere una entidad acreditadora. Antes de admitir usuarios reales revisa conservación de datos, permisos de los recursos visuales, avisos de privacidad, moderación y condiciones comerciales.
