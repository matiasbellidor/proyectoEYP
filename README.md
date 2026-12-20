# Guía de estudio (privada)

Página de estudio personal para repasar desde el celular, protegida con un código numérico.
El contenido real viaja cifrado (`assets/data.enc.json`, AES-GCM con clave derivada por PBKDF2)
y solo se descifra en el navegador con el código correcto: no queda en texto plano en el repo
ni en lo que sirve GitHub Pages.

**Ver online:** https://matiasbellidor.github.io/proyectoEYP/

El código de acceso no está en ningún archivo de este repo. No es seguridad fuerte (un código
corto se puede intentar por fuerza bruta), pero evita que el contenido quede a la vista en el
HTML publicado o indexado por buscadores (`robots.txt` además pide no indexar).

## Activar GitHub Pages

Si la página no carga en la URL de arriba: Settings → Pages → Source → rama `main`, carpeta `/ (root)`.

## Estructura

- `index.html` — puerta de acceso (código de 6 casillas) + estructura de la app.
- `assets/style.css` — sistema visual (claro/oscuro, mobile-first).
- `assets/app.js` — lógica de las pestañas, tablas interactivas y el juego de práctica.
- `assets/codigo-casillas.js` — motor del código de acceso y descifrado (WebCrypto).
- `assets/data.enc.json` — contenido cifrado.
