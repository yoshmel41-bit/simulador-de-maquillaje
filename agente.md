# Makeup Store Simulator 3D — Guía de Agente y Arquitectura

Este documento define las reglas técnicas, arquitectónicas y de comportamiento para el desarrollo de **Makeup Store Simulator 3D** (Three.js, estética low-poly estilo Roblox, arquitectura modular ES6).

## Arquitectura Modular (`js/`)
- `index.html`: Importmap de Three.js (`0.160.0`), `#game-canvas`, `#hud-layer`, `#modal-layer` y controles táctiles/cámara (`#joystick-zone`, `#btn-interact`, `#btn-camera-toggle`).
- `js/main.js`: Inicialización de escena, luces, integraciones de mundo, bucle de animación y manejo de eventos `game:interact`.
- `js/core/controls.js`: `PlayerController` con avatar R6 articulado (`Josh`), cámara 1ª/3ª persona, joystick virtual, colisiones (`resolveCollisions`) y raycaster de interacción.
- `js/world/mall.js`: Pasillo del centro comercial, techo acristalado, locales vecinos, mobiliario urbano y bahía de la tienda (`x = 11..25, z = -8..+8`).
- `js/world/store.js`: Local **MAKEUP STORE**, fachada pastel, puertas dobles animadas, letrero amarillo superior y cartel neón `OPEN / CLOSED`.
- `js/world/furniture.js`: Mostrador de caja registradora, estante inicial `Estante_1`, canastas rojas, escritorio con PC y caja de suministros inicial.

## Reglas de NPCs y Realismo Social
- **Diversidad visual:** Prohibido clonar el mismo aspecto de NPC. `customers.js` debe generar avatares procedurales únicos (variando ropa, paleta de colores, cabello, accesorios y tono de piel).
- **Feedback de la tienda:** Los clientes muestran burbujas flotantes 3D/2D reaccionando al estado real de la tienda (suciedad en el piso, precios altos/bajos, estantes vacíos o buena decoración).
- **Diálogos en caja:** En `checkout.js`, cada cliente dice una frase contextual realista al ser atendido (mezcla de saludos cálidos/amables y comentarios impacientes o quejas por precio/espera).
