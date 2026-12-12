# Café Roma — landing

Landing estática (HTML + CSS + JS) inspirada en la estructura y el ritmo visual de una plantilla
de Framer para cafeterías de desayuno todo el día, adaptada a una cafetería italiana.

## Abrir / publicar
- Local: `python3 -m http.server` dentro de esta carpeta y abrir http://localhost:8000
  (o cualquier servidor estático; abrir el archivo con doble clic también funciona casi todo).
- Vercel: importar el repo y poner `demos/cafe-roma` como *Root Directory* (sin build).

## Qué editar
- **Textos, precios, dirección, horario, email**: directamente en `index.html`
  (buscar `Tu ciudad`, `Calle Principal 123`, `hola@caferoma.com`, precios `$`).
- **Links de Google Maps, Instagram y menú completo**: objeto `CONFIG` al inicio de `main.js`.
- **Fotos**: `assets/img/` (mismo nombre de archivo = reemplazo directo, formato .webp/.jpg).
  Las actuales son fotos libres de Unsplash: hay que cambiarlas por fotos reales del local
  (Google Maps / Instagram del negocio, con permiso del dueño).

## Secciones
Preloader · Hero · Nosotros (galería escalonada + sticker moka) · Menú (hover con foto flotante) ·
Caffè (tarjeta superpuesta + sello giratorio + contadores) · Un día en Café Roma (scroll horizontal
fijado) · Visítanos · Footer con wordmark gigante.

## Animaciones
GSAP + ScrollTrigger + Lenis (incluidos en `assets/vendor`, sin CDN). Reveal por línea en titulares,
fade-up tipo Framer, cortina en imágenes, parallax, nav que cambia de color por sección y se oculta
al bajar, botones magnéticos con texto que rueda. Respeta `prefers-reduced-motion`.

Fuentes: Mona Sans (variable, ancho 75–125) e Inter, ambas OFL, servidas localmente.
