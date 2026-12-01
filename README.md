# Miradas de Autor

Catálogo de cine de autor para explorar películas por sensibilidades y descubrir a quienes participan en su creación. Cada ficha de película presenta tres fotogramas y una pregunta para orientar la mirada.

## Desarrollo local

Con Node.js 24 y npm, ejecutá `npm ci` y luego `npm run dev`. Abrí la dirección local que muestra Vite.

## Verificación y publicación

Ejecutá `npm run lint` y `npm run build`. La compilación se guarda en `dist/`. Para verla localmente, ejecutá `npm run preview`.

En Netlify, compilá desde la raíz con `npm run build` y publicá `dist`. Habilitá la detección de formularios antes del despliegue y configurá la notificación por correo del formulario `contacto` en el panel de Netlify.

## Catálogo

Los datos del catálogo están en `src/` y las imágenes locales en `public/images/`. El sitio también utiliza imágenes remotas de TMDB. La compilación usa los JSON incluidos. Para actualizar los datos desde TMDB, configurá `TMDB_READ_TOKEN` en tu archivo privado `.env.local` y ejecutá `npm run tmdb:sync`.
