# Gráficos de Último Changuito

Las imágenes que usa el juego ya están en [dist/art/](../dist/art/). Estos pasos sirven para modificar los modelos o volver a generar los gráficos.

| Script | Imagen que genera |
| --- | --- |
| [food.py](food.py) | `art/productos.png` con los 16 productos |
| [store.py](store.py) | `art/super.png` con las góndolas, la caja y los changuitos |
| [people.py](people.py) | `art/people.png` con los personajes en distintas orientaciones |
| [logo.cjs](logo.cjs) | [dist/logo.svg](../dist/logo.svg) con el título y el changuito |

Los productos y el local usan las herramientas de [studio.py](studio.py). Los personajes comparten los modelos y las funciones de [sculpt.py](sculpt.py) con *Hora Pico*. Todos los scripts necesarios están en esta carpeta.

## Regenerar los gráficos

Usá Blender 4.3, Node.js 20.9 o posterior y npm. Ejecutá los comandos desde la **raíz del repositorio** para que Blender encuentre los archivos de apoyo.

```sh
npm install
blender --background --python art/food.py
blender --background --python art/store.py
blender --background --python art/people.py
npm run art
npm run build
npm test
npm run check
```

Los tres primeros renders quedan como PNG en `art/`. El comando `npm run art` los convierte a WebP con Sharp y regenera el logo SVG. Los PNG son archivos intermedios y se excluyen de Git.

Si solo cambiaste los productos, ejecutá el render de `food.py` y después `node art/encode.cjs productos`. Para modificar únicamente el logo, alcanza con `node art/logo.cjs`. En ambos casos, volvé a ejecutar `npm run build`, `npm test` y `npm run check` para actualizar y verificar el HTML de la raíz.
