# WEB-RETROSTATE

Pagina web de **RETRO STATE** — servicio técnico especializado en gaming: reparación, compra y venta de consolas (80%) y PC / notebook (20%).

Estética futurista 2000s + retro gamer 8-bit: negro profundo `#050510`, azul/violeta/fuxia neón en degradado, amarillo del logo `#FFB800` para CTAs, scanlines CRT, rejilla en perspectiva, glitch y pixel art animado.

Tipografías: Orbitron / Audiowide (títulos), Rajdhani (subtítulos y botones), Press Start 2P (detalles pixel).

## Estructura

```
index.html                  Landing principal (hero split, servicios, PC, por qué, CTA)
reparacion/index.html       Pestaña Reparación
compra/index.html           Pestaña Compra
venta/index.html            Pestaña Venta
assets/
  logo-retro-state.png      Logo oficial (fondo negro removido → transparente)
  css/styles.css            Estilos de la landing
  css/sub.css               Estilos de las subpáginas
  js/main.js                Sprites 8-bit, splash, tilt, cursor, partículas, GSAP, Konami
logo-retro-state.png        Copia del logo en la raíz (nombre indicado en el brief)
```

## Cómo verla localmente

Sitio estático, sin build:

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Antes de publicar ⚠

Reemplazar en todo el proyecto el WhatsApp placeholder `5491100000000` por el número real (formato internacional sin `+`, ej. `54911XXXXXXXX`), y las redes placeholder:

- Instagram: `https://instagram.com/retrostate`
- TikTok: `https://tiktok.com/@retrostate`

Buscar y reemplazar en `*.html`.

## Interactividad

- Splash arcade "INSERT COIN" (se cierra al clic/toque, Enter o Esc).
- Marquesina superior infinita con sprites 8-bit generados por código (Pac-Man, fantasmas, Mario, Mega Man, Sonic, Space Invaders, monedas y corazones) con animaciones de caminar/saltar y estela de píxeles.
- Hero dividido: logo con flotación, tilt 3D y borde pixelado intermitente + menú gigante de juegos (Reparación / Compra / Venta) con hover glitch y flecha.
- Cursor pixelado, partículas, botones magnéticos, GSAP + ScrollTrigger.
- Easter egg: Código Konami ↑↑↓↓←→←→ B A activa el modo arcoíris.
- Responsive mobile-first, foco visible, `prefers-reduced-motion` respetado, SEO + Open Graph.
