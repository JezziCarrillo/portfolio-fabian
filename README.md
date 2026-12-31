# Portafolio de Fabián González

Sitio estático en HTML, CSS y JavaScript. No necesita instalación: abre `index.html` en el navegador.

```
index.html          Inicio con el recorrido de proyectos
proyectos/          Un archivo por caso de estudio
recursos/
  css/              Estilos
  js/               Interacciones
  fonts/            Tipografías y sus licencias
  img/inicio/       Imágenes de la página de inicio
  img/<proyecto>/   Imágenes de cada caso, con el mismo nombre de su página
sistema/            Sistema de diseño, con sus propias imágenes y video
```

## Estilos

| Archivo | Para qué sirve |
|---|---|
| `tokens.css` | Colores, tipografía, espacios y modo oscuro |
| `components.css` | Botones, menú, galería y demás componentes |
| `motion.css` | Animaciones |
| `bands.css` | Franjas de color de las secciones |
| `inicio.css` | Página de inicio y piezas que comparten los casos |
| `caso-base.css` | Estructura de los casos |
| `caso.css` | Color y detalles de cada caso |

## Agregar un proyecto

1. Copia una página de `proyectos/` y cambia su contenido.
2. Guarda sus imágenes en `recursos/img/<proyecto>/`.
3. Agrega el proyecto al recorrido en `index.html`.
4. Actualiza el enlace al siguiente caso en la página anterior.
