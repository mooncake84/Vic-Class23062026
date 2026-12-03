# Vic Class 23062026 (perfil 707)

Proyecto original con tres mejoras: datos desde MockAPI, carga asíncrona con spinner y código orientado a clases con bajo acoplamiento. El aspecto y el comportamiento originales no cambian.

## Ejecutar
Abrir con un servidor local (Live Server o `npx serve .`). Con `file://` los módulos ES no cargan.

## Configurar MockAPI
1. Recursos y campos:
   - `stories`: `type` (string), `label` (string), `icon` (string), `images` (array)
   - `posts`: `image` (string), `caption` (string), `likes` (number), `liked` (boolean), `createdAt` (date)
2. Cargar datos iniciales: `npm run seed` (Node 18+). Solo carga si el recurso está vacío; para repetirlo, borra los registros en MockAPI.
3. Verificar con Bruno: *Open Collection* sobre la carpeta `bruno/`, entorno `mockapi`, y ejecutar `stories` y `posts`. En Bruno la URL es `{{baseUrl}}/posts`, sin `:` (el `:posts` del panel de MockAPI es solo notación).

La URL base, los recursos, los selectores, los textos y las reglas están en `scripts/config/config.js`.

## Arquitectura
`config` → `api/HttpClient` → `repositories` → `services` → `controllers` → `componets`
`scripts/scripts.js` es la raíz de composición: crea los objetos y se los inyecta por constructor. Ninguna clase crea sus dependencias.

- `Section` (patrón del profesor): `renderItems(items)` dibuja muchos al iniciar; `addItem(item)` agrega uno nuevo al inicio.
- `StatusView`: spinner, estado vacío y error con "Reintentar".
- `Popup` → `PopupWithForm` (editar perfil) y `PopupWithGallery` (historias).

## Preparado para el middleware
Cambiar `api.baseUrl` en `config.js` o registrar interceptores en `scripts.js`:
```js
httpClient.use({ request: (ctx) => ctx, response: (res) => res, error: (err) => err });
```

## Archivos del original que se modificaron
- `index.html`: `type="module"` en el script y un `<template id="post-template">` con el mismo marcado de la publicación original.
- `pages/index.css`: una línea `@import` para `blocks/status.css`.
- `scripts/scripts.js`: ahora es el punto de entrada (antes contenía toda la lógica).

Todo lo demás (HTML, CSS, imágenes, `scripts/componets/UserInfo.js` y `top_user.js`) está igual que el original.

## Prueba sin navegador
`npm test`
