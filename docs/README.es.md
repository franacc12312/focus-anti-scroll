# Focus — Anti-scroll

Conservá historias, mensajes y búsquedas. Sacá los feeds que distraen.

[English](../README.md) · [Descargar](https://github.com/franacc12312/focus-anti-scroll/releases) · [Reportar un problema](https://github.com/franacc12312/focus-anti-scroll/issues/new/choose)

**Versión preliminar pública.** Las pruebas automatizadas pasan; la aceptación completa con sesiones iniciadas en los sitios reales sigue pendiente. Consultá [VALIDATION.md](../VALIDATION.md).

## Instalación

1. Descargá `focus-0.1.0.zip` desde Releases y descomprimilo en una carpeta permanente.
2. Abrí `chrome://extensions`, activá **Modo de desarrollador → Cargar descomprimida** y elegí la carpeta que contiene `manifest.json`.
3. Recargá Instagram, X y YouTube. Abrí el ícono de Focus → **Configurar cronologías de X**.
4. Visitá el inicio de X: sus pestañas aparecen automáticamente en opciones. El inicio predeterminado es **Siguiendo**. Elegí cualquier pestaña, incluida Cripto si la tenés, y guardá.

No hace falta Node para instalar. Al actualizar los archivos, recargá la extensión y las páginas. Las extensiones descomprimidas no se actualizan solas. Todavía no hay publicación oficial en Chrome Web Store.

## Comportamiento

| Sitio | Se oculta | Se conserva |
| --- | --- | --- |
| Instagram | Publicaciones del inicio y feed de Reels | Historias, mensajes, Explorar, perfiles, búsqueda y posts/reels individuales |
| X | Para ti y cronologías no permitidas | Siguiendo, listas elegidas, mensajes, búsqueda, tendencias y publicar |
| YouTube | Recomendaciones, Shorts y sugerencias del video | Búsqueda, suscripciones, historial, canales, comentarios y playlists |

Siempre activo, sin pausa, analítica, backend ni peticiones de red de la extensión. Solo permiso `storage` y dominios de escritorio específicos. Es una ayuda de uso personal: Chrome permite deshabilitar o desinstalar extensiones.

## Preferencias y privacidad

Los nombres de pestañas detectadas se guardan **localmente**. Solo al guardar preferencias se sincronizan esos nombres/IDs y tus elecciones mediante Chrome Sync. No se leen mensajes ni publicaciones para detectar listas. [Política de privacidad](../PRIVACY.md).

Podés exportar/importar JSON. Las copias incluyen nombres e IDs: mantenelas privadas. Importar solo prepara cambios; **Guardar** los aplica. El diagnóstico anónimo incluye versión, idioma y cantidades; no se envía automáticamente.

Si cambiás de cuenta de X dentro del mismo perfil del navegador, revisá las preferencias y usá **Olvidar pestañas detectadas** si hace falta. No se pretende separar automáticamente cuentas.

## Compatibilidad y límites

Chrome de escritorio 120+ es el objetivo. Edge/Brave pueden cargar el paquete Chromium, pero no están certificados con pruebas reales. Firefox, Safari, móvil, YouTube Music/Studio quedan fuera de esta versión. Interfaz en español e inglés según el idioma del navegador.

Los sitios cambian su HTML: pueden requerir correcciones de selectores. No se garantiza cero parpadeo en todas las navegaciones. El bloqueo de swipe en reels individuales y del autoplay de YouTube es de mejor esfuerzo; se conservan las playlists elegidas. Ocultar contenido no significa que el sitio deje de descargarlo.

## Desarrollo

```sh
npm ci --ignore-scripts
npm run check
npm run package
```

Requiere Node 22+. Genera un ZIP reproducible, checksum SHA-256 y carpeta lista para cargar. Las dependencias son solo de desarrollo. Selectores en `src/sites/*.config.js`; los CSS se generan con `npm run build`.

[Cómo contribuir](../CONTRIBUTING.md) · [Research](RESEARCH.md) · [Pruebas](TESTING.md) · [Licencia MIT](../LICENSE)
