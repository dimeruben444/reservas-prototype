---
trigger: always_on
description: Leyes obligatorias de diseño visual (60-30-10, regla del 8, 3 tamaños) y restricciones técnicas del prototipo multi-página.
---

# Sistema de Diseño y Reglas Técnicas (Todas las Páginas)

## 1. Jerarquía y Peso Visual
- **Un único elemento manda por pantalla:** En `index.html` manda exclusivamente el botón principal **"Reservar Cita"**. En `reservar.html` manda la cuadrícula de horas/confirmación. Baja el contraste y tamaño del resto de elementos secundarios.
- **Textos mínimos:** Recorta cualquier párrafo o descripción sobrante; que todo se entienda en un vistazo de 2 segundos.
- **Logo sencillo:** Genera un logotipo SVG minimalista (icono geométrico simple + nombre dinámico de la marca).

## 2. Regla de Color 60-30-10 (Variables CSS sobre `:root`)
Define todos los colores mediante variables CSS cambiables con `data-tema` en `<body>` (sin colores extra fuera de esta proporción):
- **`[data-tema="barber"]` (Oscura):** 60% fondo negro carbón (`#0F0F0F`), 30% superficies/tarjetas gris oscuro (`#1C1C1C`), 10% acento único (`#D4AF37` dorado o `#DAF100` lima). Texto principal `#FFFFFF`, secundario `#9E9E9E`.
- **`[data-tema="estetica"]` (Rosa y blanco):** 60% fondo blanco puro (`#FFFFFF`), 30% superficies rosa muy suave (`#FDF2F5`), 10% acento rosa intenso (`#D96B8A`). Texto principal `#2A2024`, secundario `#7A686F`.
- **`[data-tema="clasico"]` (Blancos y cremas):** 60% fondo blanco cálido (`#FAF8F5`), 30% superficies crema/arena (`#EFE9DF`), 10% acento bronce/tierra (`#7A5C43`). Texto principal `#26211D`, secundario `#736960`.

## 3. Tipografía (Parejas contrastadas y 3 tamaños fijos)
- Usa parejas de fuentes con contraste evidente entre títulos y cuerpo según el tema:
  - **Barber:** Título condensed/industrial (`Oswald` / `Anton`) + Cuerpo geométrico neutro (`Inter`).
  - **Estética:** Título editorial moderno (`Cormorant Garamond` / `Playfair Display`) + Cuerpo limpio redondeado (`Plus Jakarta Sans`).
  - **Clásico:** Título serif tradicional (`Lora` / `Merriweather`) + Cuerpo humanista legible (`Source Sans 3`).
- **Exactamente 3 tamaños de letra en toda la web** con saltos notorios entre ellos:
  - `--text-lg`: `28px` (Título principal / Nombre de marca).
  - `--text-md`: `16px` (Botones principales, subtítulos y horas).
  - `--text-sm`: `13px` (Etiquetas, dirección, metadatos secundarios).

## 4. Sistema de Espaciado (Regla del 8) y Alineación
- **Múltiplos de 8 estrictos:** Todo `margin`, `padding` y `gap` debe ser múltiplo de `8px` (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`). Prohibido usar valores sueltos (`10px`, `15px`, `20px`).
- **Generosidad de aire:** Pásate de espacio blanco antes de quedarte corto. Márgenes laterales mínimos de `24px` en móvil y separación entre secciones principales de `48px` o `64px`.
- **Proximidad:** Poco espacio (`8px` o `16px`) entre elementos del mismo grupo; mucho espacio (`48px`) entre grupos distintos.
- **Alineación:** Elementos en la misma fila deben compartir exactamente la misma altura y eje horizontal/vertical sin saltos ni desniveles.

## 5. Restricciones Técnicas y Comportamiento
- **Vanilla puro sin dependencias:** Usa únicamente HTML5, CSS3 (`styles.css`) y Vanilla JS (`app.js`) compartidos entre páginas, sin npm, frameworks ni pasos de compilación (*build steps*).
- **Parámetros URL y edición rápida:** Lee `?tema=` y `?n=` con `URLSearchParams` y propágalos automáticamente a todos los enlaces internos entre páginas. Permite además doble toque en el nombre del negocio para editarlo al instante en el móvil mediante un input integrado.
- **Cero diálogos nativos:** Prohibido usar `alert()`, `confirm()` o `prompt()` que rompan la estética móvil; usa siempre tarjetas o inputs integrados en la interfaz.
- **Resiliencia offline:** Incluye siempre fuentes del sistema como fallback y asegúrate de que la interfaz sea 100% funcional sin conexión a internet.