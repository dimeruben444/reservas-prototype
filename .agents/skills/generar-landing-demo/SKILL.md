cat << 'EOF' > AGENTS.md
# Proyecto: Demo Comercial de Reservas Locales

## Objetivo
Construir un prototipo visual en un único archivo `index.html` autocontenido (HTML5 + CSS3 + Vanilla JS) para enseñar en móvil puerta fría a peluquerías, barberías y centros de estética.

## Principios del Producto
- **Cero backend:** Todo el flujo de reserva se simula en memoria con JavaScript.
- **Mobile-first real:** Diseñado para pantallas de 375px a 430px, botones táctiles grandes (`min-height: 48px`) y apertura instantánea sin depender de conexión estable.
- **Modularidad total (sin servicios ni precios):** La duración del turno la define cada negocio con sus franjas horarias. El cliente solo elige día/hora y confirma.
- **Personalización en 2 segundos:** Soportar cambio de tema y nombre de negocio tanto por parámetros de URL (`?tema=...&n=...`) como editando directamente en pantalla.
EOF

cat << 'EOF' > .agents/skills/generar-landing-demo/SKILL.md
---
name: generar-landing-demo
description: Construye o actualiza la landing page interactiva de reservas con 3 temas visuales (barber, estetica, clasico), nombre dinámico y flujo de cita en 2 pasos. Úsala cuando el usuario pida crear, modificar o mejorar el prototipo visual de reservas.
---

# Flujo de Construcción de la Landing Demo

Cuando se active esta skill, ejecuta estos pasos en orden:

1. **Estructura Hero (Above the fold):**
   - Cabecera con logo/icono vectorial limpio, nombre dinámico del negocio y 3 puntos discretos en una esquina para alternar entre temas manualmente.
   - Subtítulo directo orientado a reserva rápida y botón CTA principal de alto contraste ("Reservar Cita").
   - Cuadrícula de 2 fotografías representativas que cambien automáticamente al cambiar de tema (`barber`, `estetica`, `clasico`).
   - Bloque compacto con dirección y horario de ejemplo.

2. **Flujo de Reserva en 2 Pasos (Modal o Drawer inferior estilo app):**
   - **Paso 1 (Día y Hora):** Selector horizontal de los próximos 4 días (`Hoy`, `Mañana`, etc.) + 6 franjas horarias disponibles. Al elegir una hora, avanza automáticamente al Paso 2.
   - **Paso 2 (Datos y Confirmación):** Muestra el resumen del día y hora elegidos + inputs de Nombre y Teléfono/WhatsApp (opcional: campo breve de nota) + botón "Confirmar Cita".

3. **Pantalla de Éxito:**
   - Mostrar ticket resumen con el nombre dinámico del negocio, día y hora elegidos, mensaje de envío por WhatsApp simulado y botón "Volver al inicio" para reiniciar la demo en la siguiente visita.

4. **Verificación final:**
   - Comprobar en navegador móvil (390x844px) que no hay scroll horizontal, que `?tema=barber&n=Prueba` funciona al cargar y que el cambio de tema actualiza colores, tipografía y fotos.
EOF