# Documentacion tecnica - Catstagram EFSI

## Objetivo del proyecto

Catstagram EFSI es una aplicacion movil desarrollada con React Native y Expo SDK 54. La interfaz replica una experiencia tipo Instagram adaptada a publicaciones de gatos, con feed principal, historias, detalle de publicacion y perfil de usuario.

La aplicacion consume imagenes externas desde The Cat API mediante Axios y transforma esa respuesta en objetos internos de tipo publicacion. Cuando la API no responde, el servicio utiliza imagenes alternativas para mantener la experiencia funcional.

## Jerarquia de archivos dentro de app/

```text
app/
  components/
    ActionBar.jsx
    CommentItem.jsx
    FeedPost.jsx
    ProfileGridItem.jsx
    StoriesList.jsx
  data/
    mockComments.js
    mockUsers.js
  navigation/
    AppNavigator.jsx
  screens/
    HomeScreen.jsx
    PostDetailScreen.jsx
    ProfileScreen.jsx
  services/
    catApi.js
  styles/
    colors.js
    globalStyles.js
```

## Desglose de carpetas

| Carpeta | Responsabilidad tecnica |
|---|---|
| `components/` | Contiene componentes atomicos o reutilizables. No representan pantallas completas, sino partes visuales que se componen dentro de las pantallas. |
| `data/` | Centraliza datos simulados para usuarios y comentarios. Evita duplicar informacion estatica dentro de componentes o pantallas. |
| `navigation/` | Define la estructura de navegacion de la app: stack principal, tabs inferiores y headers personalizados. |
| `screens/` | Contiene las vistas principales del flujo de usuario. Cada pantalla coordina datos, estado local y composicion de componentes. |
| `services/` | Encapsula el acceso a datos externos. En este caso, contiene la llamada HTTP a The Cat API y el armado de publicaciones. |
| `styles/` | Guarda constantes visuales compartidas, como colores y estilos globales. Permite mantener consistencia visual. |

## Componentes atomicos y props

### `ActionBar.jsx`

`ActionBar` representa la barra de acciones de una publicacion: like, comentario, compartir y guardar. Existe como componente separado porque esa misma pieza visual aparece tanto en el feed como en la pantalla de detalle.

No maneja estado propio. Recibe desde el componente padre el estado visual del like y las funciones que debe ejecutar al presionar cada accion.

| Prop | Tipo conceptual | Uso |
|---|---|---|
| `liked` | `boolean` | Define si el icono de like se muestra activo o inactivo. |
| `onLike` | `function` | Callback ejecutado al presionar el boton de like. |
| `onComment` | `function` | Callback ejecutado al presionar el boton de comentarios. |
| `onShare` | `function` | Callback ejecutado al presionar el boton de compartir. |

Herencia de datos: `FeedPost` y `PostDetailScreen` calculan o almacenan el estado `liked` y se lo pasan a `ActionBar`. El componente solo renderiza segun esas props.

### `CommentItem.jsx`

`CommentItem` representa un comentario individual. Se separa como componente atomico porque el detalle de una publicacion renderiza una lista de comentarios y cada fila mantiene la misma estructura.

| Prop | Tipo conceptual | Uso |
|---|---|---|
| `comment` | `object` | Objeto con `username` y `text` para mostrar autor y contenido del comentario. |

Herencia de datos: `PostDetailScreen` recibe el arreglo `post.comments`, lo recorre con `FlatList` y entrega cada elemento a `CommentItem` mediante la prop `comment`.

### `FeedPost.jsx`

`FeedPost` representa una publicacion completa dentro del feed. Agrupa header de usuario, imagen, barra de acciones, contador de likes, caption y acceso a comentarios.

Se justifica como componente reutilizable porque el feed renderiza multiples publicaciones con la misma estructura a partir de un arreglo de datos.

| Prop | Tipo conceptual | Uso |
|---|---|---|
| `post` | `object` | Publicacion completa con `id`, `imageUrl`, `username`, `avatar`, `location`, `likes`, `caption` y `comments`. |
| `onOpenPost` | `function` | Funcion que navega al detalle de la publicacion seleccionada. |

Herencia de datos: `HomeScreen` obtiene `posts` desde `fetchCatPosts` y entrega cada objeto `post` a `FeedPost`. La pantalla tambien define `openPost`, que se hereda como `onOpenPost` para que el componente pueda solicitar la navegacion sin conocer directamente la configuracion del navigator.

### `ProfileGridItem.jsx`

`ProfileGridItem` representa una celda cuadrada de la grilla del perfil. Se separa para aislar la logica visual de cada imagen y permitir que `ProfileScreen` solo se ocupe de la lista y del header del perfil.

| Prop | Tipo conceptual | Uso |
|---|---|---|
| `post` | `object` | Publicacion cuya imagen se muestra en la grilla. |
| `size` | `number` | Ancho y alto calculados para que entren tres columnas. |
| `onPress` | `function` | Funcion ejecutada al tocar la celda; recibe el `post` seleccionado. |

Herencia de datos: `ProfileScreen` calcula `gridSize`, obtiene `posts` y pasa cada publicacion a `ProfileGridItem`. El componente invoca `onPress(post)` para delegar la navegacion al padre.

### `StoriesList.jsx`

`StoriesList` representa la lista horizontal de historias. Internamente arma el arreglo `stories` combinando una historia fija del usuario actual con los usuarios simulados de `mockUsers`.

No recibe props desde pantallas. Su contenido depende del modulo de datos `mockUsers`, importado directamente.

#### `StoryItem`

Dentro de `StoriesList` existe el componente interno `StoryItem`, usado solamente para renderizar cada historia de la lista.

| Prop | Tipo conceptual | Uso |
|---|---|---|
| `item` | `object` | Historia individual con `id`, `username` y `avatar`. |

Herencia de datos: `StoriesList` entrega cada elemento de `stories` a `StoryItem` desde el `renderItem` del `FlatList`.

## Pantallas

### `HomeScreen.jsx`

Pantalla principal de la aplicacion. Carga publicaciones desde `fetchCatPosts(12)`, muestra un indicador mientras espera la respuesta y luego renderiza un `FlatList` de `FeedPost`.

Tambien integra `StoriesList` como parte del `ListHeaderComponent`, por lo que las historias se desplazan junto con el feed.

Props recibidas:

| Prop | Origen | Uso |
|---|---|---|
| `navigation` | React Navigation | Permite navegar hacia `PostDetail` con la publicacion seleccionada. |

### `PostDetailScreen.jsx`

Pantalla de detalle de una publicacion. Recibe el post por parametros de navegacion, muestra la imagen en mayor protagonismo, renderiza la barra de acciones y lista los comentarios.

Props recibidas:

| Prop | Origen | Uso |
|---|---|---|
| `route` | React Navigation | Contiene `route.params.post`, que es la publicacion abierta desde el feed o el perfil. |

### `ProfileScreen.jsx`

Pantalla de perfil. Usa el primer usuario de `mockUsers` como perfil principal, carga publicaciones desde `fetchCatPosts(15)` y las muestra en una grilla de tres columnas.

Props recibidas:

| Prop | Origen | Uso |
|---|---|---|
| `navigation` | React Navigation | Permite navegar hacia `PostDetail` cuando se toca una imagen de la grilla. |

## Navegacion

### `AppNavigator.jsx`

Este archivo define la navegacion completa de la aplicacion.

| Elemento | Responsabilidad |
|---|---|
| `Stack.Navigator` | Maneja el flujo general entre `MainTabs` y `PostDetail`. |
| `Tab.Navigator` | Maneja las pestañas inferiores `Home` y `Profile`. |
| `InstagramHeader` | Header personalizado para el feed, con logo y acciones visuales. |
| `ProfileHeader` | Header personalizado para el perfil. |
| `MainTabs` | Agrupa las pantallas principales que viven dentro de la barra inferior. |
| `AppNavigator` | Exporta el contenedor de navegacion principal de la app. |

Rutas declaradas:

| Ruta | Componente | Funcion |
|---|---|---|
| `MainTabs` | `MainTabs` | Contiene las tabs principales. |
| `Home` | `HomeScreen` | Feed principal. |
| `Profile` | `ProfileScreen` | Perfil del usuario. |
| `PostDetail` | `PostDetailScreen` | Detalle de publicacion. |

## Servicios y datos

### `catApi.js`

Encapsula la obtencion y adaptacion de publicaciones.

| Funcion o constante | Responsabilidad |
|---|---|
| `CAT_API_URL` | URL base del endpoint `https://api.thecatapi.com/v1/images/search`. |
| `captions` | Textos locales usados como captions de publicaciones. |
| `fallbackImages` | Imagenes alternativas si falla la API externa. |
| `buildPost(cat, index)` | Transforma una imagen de gato en una publicacion completa de la app. |
| `buildComments(postId)` | Genera comentarios asociados a una publicacion. |
| `fetchCatPosts(limit)` | Llama a la API con Axios y devuelve publicaciones listas para renderizar. |

### `mockUsers.js`

Contiene usuarios simulados con `username`, `name`, `avatar`, `location` y `bio`. Se usa para asignar autores a publicaciones, construir historias y mostrar el perfil principal.

### `mockComments.js`

Contiene comentarios simulados con `id`, `username` y `text`. `catApi.js` los toma como base y genera ids asociados a cada publicacion.

## Estilos compartidos

### `colors.js`

Centraliza la paleta de colores de la aplicacion. Incluye fondos, textos, acentos, bordes y colores de estados visuales.

### `globalStyles.js`

Centraliza estilos estructurales reutilizables:

| Estilo | Uso |
|---|---|
| `safeArea` | Contenedor base con `flex: 1` y fondo oscuro. |
| `centered` | Centrado vertical y horizontal para estados de carga. |
| `screenTitle` | Titulo reutilizable de pantalla. |
| `bodyText` | Texto principal reutilizable. |
| `mutedText` | Texto secundario reutilizable. |

## Estados manejados con hooks

El proyecto no utiliza estado global mediante Context API, Redux, Zustand ni otra libreria de estado global. Todos los estados declarados con hooks son locales al componente o pantalla donde se definen.

### Estados locales

| Archivo | Hook | Estado | Valor inicial | Responsabilidad |
|---|---|---|---|---|
| `HomeScreen.jsx` | `useState` | `posts` | `[]` | Guarda las publicaciones cargadas para el feed. |
| `HomeScreen.jsx` | `useState` | `loading` | `true` | Indica si el feed sigue cargando datos. |
| `HomeScreen.jsx` | `useEffect` | efecto de carga inicial | `[]` como dependencias | Ejecuta `fetchCatPosts(12)` una vez al montar la pantalla. |
| `FeedPost.jsx` | `useState` | `liked` | `false` | Guarda si esa publicacion del feed tiene like activo localmente. |
| `FeedPost.jsx` | `useState` | `likes` | `post.likes` | Guarda el contador visible de likes de esa publicacion. |
| `PostDetailScreen.jsx` | `useState` | `liked` | `false` | Guarda si el detalle tiene like activo localmente. |
| `PostDetailScreen.jsx` | `useState` | `likes` | `post.likes` | Guarda el contador visible de likes en el detalle. |
| `ProfileScreen.jsx` | `useState` | `posts` | `[]` | Guarda las publicaciones que se muestran en la grilla del perfil. |
| `ProfileScreen.jsx` | `useEffect` | efecto de carga inicial | `[]` como dependencias | Ejecuta `fetchCatPosts(15)` una vez al montar la pantalla. |

### Datos no manejados como estado

| Dato | Ubicacion | Motivo |
|---|---|---|
| `mockUsers` | `app/data/mockUsers.js` | Es informacion estatica de referencia. |
| `mockComments` | `app/data/mockComments.js` | Es informacion estatica usada para poblar publicaciones. |
| `colors` | `app/styles/colors.js` | Es configuracion visual fija. |
| `stories` | `StoriesList.jsx` | Se arma a partir de datos estaticos y no cambia durante la ejecucion. |
| `profile` | `ProfileScreen.jsx` | Se toma del primer usuario simulado y no se modifica. |

## Flujo de datos entre pantallas y componentes

1. `HomeScreen` llama a `fetchCatPosts(12)`.
2. `catApi.js` consulta The Cat API o usa imagenes fallback.
3. `catApi.js` transforma cada imagen en un objeto `post`.
4. `HomeScreen` guarda esos objetos en `posts`.
5. `FlatList` entrega cada `post` a `FeedPost`.
6. `FeedPost` entrega `liked` y callbacks a `ActionBar`.
7. Al tocar una publicacion, `FeedPost` llama a `onOpenPost(post)`.
8. `HomeScreen` navega hacia `PostDetail` enviando `{ post }`.
9. `PostDetailScreen` lee `route.params.post` y renderiza detalle y comentarios.
10. `ProfileScreen` repite el uso de `fetchCatPosts`, pero muestra los posts en grilla mediante `ProfileGridItem`.

## Referencia de diseno

La referencia visual utilizada proviene de dos archivos de Figma de la comunidad:

- https://www.figma.com/community/file/1004033523744290376
- https://www.figma.com/es-es/comunidad/file/1235135369163092252/instagram-web-ui-recreated

La implementacion toma esos disenos como base conceptual y los adapta al alcance del proyecto en React Native. Los criterios visuales aplicados fueron:

- Feed vertical con publicaciones.
- Historias horizontales en la parte superior.
- Perfil con avatar, estadisticas, biografia y grilla de tres columnas.
- Detalle de publicacion con imagen, acciones y comentarios.
