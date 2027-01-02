<h1 align="center"><img src="dist/logo.svg" width="390" alt="Último Changuito"></h1>

<p align="center"><strong>El súper está por cerrar y queda un solo pan en oferta.</strong><br>
Completá la lista, esquivá las góndolas y llegá a la caja antes de que se termine el tiempo.</p>

<p align="center">
  <a href="https://github.com/valentin-ratti/ultimo_changuito/archive/refs/heads/main.zip"><strong>Descargar el juego en ZIP</strong></a>
  · <a href="index.html">Archivo único</a>
  · <a href="#controles">Controles</a>
  · <a href="#niveles">Niveles</a>
  · <a href="#supervivencia">Supervivencia</a>
  · <a href="#desarrollo">Desarrollo</a>
</p>

## Cómo jugar

1. [Descargá el ZIP](https://github.com/valentin-ratti/ultimo_changuito/archive/refs/heads/main.zip), descomprimilo y abrí el **`index.html` de la carpeta principal** con tu navegador. Ese archivo incluye todos los gráficos y sonidos. Funciona sin conexión y podés copiarlo solo a otra computadora.
2. Elegí **Jugar**. En la primera compra tenés 36 segundos para conseguir pan, leche y manzanas. Antes de moverte, buscá la oferta marcada con **%**. El reloj arranca con tu primera acción en el súper.
3. Tocá el producto **en la góndola**. Tu changuito, marcado con un círculo naranja, busca el camino más corto por los pasillos. Cuando lo recoge, aparece una tilde verde.
4. Con la lista completa, tocá **Caja**. Guardate unos segundos para volver. La compra termina cuando llegás a pagar.

| Primero, la oferta | Después, la caja |
| :---: | :---: |
| ![El changuito marcado en naranja va hacia el último pan en oferta, arriba a la derecha.](media/oferta.webp) | ![El pan, las manzanas y la leche tienen una tilde verde. La caja se habilitó a la derecha.](media/caja.webp) |
| En esta partida queda un solo pan. La línea de puntos muestra el recorrido. | Ya tenés los tres productos. Tocá el cartel verde para volver a la caja. |

Si querés bajar solo el juego, abrí [index.html](index.html) en GitHub, elegí **Download raw file** y abrí el archivo descargado.

## Controles

| Acción | Cómo se hace |
| --- | --- |
| Buscar un producto | Tocá o hacé clic en su góndola. Para cambiar el rumbo, elegí otra mientras avanzás. |
| Moverte por el súper | Tocá el piso o usá las flechas o las teclas `W`, `A`, `S` y `D`. Al detenerte junto a un producto pendiente, lo recogés automáticamente. |
| Pagar | Con la lista completa, tocá **Caja** o caminá hasta ella. También podés usar `Enter` o la barra espaciadora si ningún botón tiene el foco. |
| Pausar y seguir | Usá el botón de pausa, `P` o `Esc`. |
| Activar o silenciar el sonido | Tocá el parlante o apretá `M`. |

## Niveles

Cada compra que completás desbloquea la siguiente. **Jugar** abre el último nivel habilitado. Desde **Niveles** podés repetir los anteriores. La ubicación de los productos y las ofertas cambia en cada partida.

| Compra | Tiempo | Rivales | Ofertas | Lista |
| --- | ---: | ---: | ---: | --- |
| 1 · Compra rápida | 36 s | 1 | 1 | Pan, leche y manzanas |
| 2 · La merienda | 33 s | 2 | 2 | Galletitas, yerba, pan y jugo |
| 3 · Asado del finde | 31 s | 3 | 2 | Carne, tomate, pan, gaseosa y helado |
| 4 · Compra del mes | 29 s | 4 | 2 | Huevos, leche, yerba, fideos, zanahorias y café |
| 5 · Fin de año | 25 s | 5 | 3 | Carne, queso, jugo, manzanas, helado y bananas |

Los números **×1**, **×2** y **×3** indican cuántas unidades quedan. Si otro cliente se lleva la última, podés esperar la reposición o aprovechar para buscar otra cosa. La oferta se pierde cuando alguien se lleva esa unidad.

## Puntaje

| Acción | Resultado |
| --- | --- |
| Recoger un producto de la lista | +100 puntos |
| Conseguir la unidad en oferta | +200 puntos en total y +2 segundos |
| Elegir algo que no figura en la lista | −1 segundo |
| Volver a elegir un producto que ya llevás | Sin puntos extra |
| Pagar en uno de los cinco niveles | +10 puntos por cada segundo restante, redondeado hacia arriba |

**Ejemplo de Compra rápida.** El pan en oferta suma 200 puntos. La leche y las manzanas suman 100 cada una. Si al pagar quedan 29 segundos en el reloj, ganás otros 290 y terminás con **690 puntos**.

## Supervivencia

Podés jugar desde el inicio. Arrancás con **28 segundos**, tres productos, dos ofertas y tres rivales. Cada vez que pagás sumás **150 puntos** y recuperás hasta **10 segundos**. Ese premio puede llevar el reloj hasta 42 segundos. Las ofertas siguen sumando tiempo por separado.

Cada nueva lista trae al menos dos productos que no estaban en la anterior. Las primeras dos listas piden tres productos. Después se agrega uno cada dos compras hasta llegar a seis, con un máximo de cinco rivales. Seguí comprando hasta que se agote el reloj.

Si el navegador permite el almacenamiento local, guarda los niveles habilitados, los mejores puntajes, el récord de listas y la preferencia de sonido. El progreso queda en ese navegador y no viaja con el HTML.

## Desarrollo

El juego usa HTML, CSS y JavaScript con Canvas 2D y Web Audio. Para jugar alcanza con el archivo de la raíz. Para modificarlo, editá los archivos de [dist/](dist/).

| Archivo | Qué contiene |
| --- | --- |
| [dist/market.mjs](dist/market.mjs) | Productos, niveles, recorridos, rivales, reposición y puntajes |
| [dist/store.mjs](dist/store.mjs) | Dibujo del súper, los personajes y los changuitos |
| [dist/app.mjs](dist/app.mjs) | Menús, controles, sonido y guardado local |
| [dist/index.html](dist/index.html) y [dist/style.css](dist/style.css) | Interfaz y diseño adaptable |
| [art/](art/README.md) | Instrucciones y scripts para generar las imágenes |
| [tools/build.cjs](tools/build.cjs) | Generador del HTML que funciona sin conexión |
| [tests/](tests/) | Pruebas de las partidas y del archivo único |

### Probar la versión web

Desde la carpeta principal, con Python 3 instalado, ejecutá este comando y abrí [http://127.0.0.1:8000](http://127.0.0.1:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

### Actualizar el archivo único

Con Node.js 20.9 o posterior y npm, ejecutá los siguientes comandos desde la carpeta principal. Solo hace falta instalar las dependencias la primera vez o cuando cambien.

```sh
npm install
npm run build
npm test
npm run check
```

Las pruebas simulan 100 partidas por nivel y verifican la variedad de 1.000 listas de Supervivencia. También controlan la reposición, el cambio de destino, el cierre de caja y el vencimiento del reloj. El último comando comprueba que el HTML coincida con los archivos de `dist/` y lleve los recursos integrados.

### Publicación opcional en GitHub Pages

En **Settings → Pages**, elegí **Deploy from a branch**, seleccioná **main** y **/ (root)** y guardá los cambios. La portada será el `index.html` de la raíz. Para otros servidores estáticos también podés publicar el contenido de `dist/` conservando sus subcarpetas.

La tipografía Poppins se distribuye con su [licencia SIL Open Font License 1.1](dist/fonts/OFL.txt).
