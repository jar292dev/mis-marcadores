# mis-marcadores

_detalle de las specs para la creacion del proyecto_

## Descripcion del proyecto

Proyecto personal para almacenar de forma organizada los marcadors web de forma agnostica al navegador
Proyecto pensado para ejecucion local.

## Datos tecnicos requeridos

- Proyecto NodeJs + Express.js
- SqLite
- Arquitectura por features

## Funcionalidad esperada:

- Almacenar marcadores web y organizacion de carpetas
- Marcadores de acceso rapido (se usa un campo de marcadores para indicar que es acceso rapido)
- Crear perfiles
- Seleccion de perfil para separar los marcadores
- Proteger perfiles con clave (opcional)
- Gestion de notas personales
- Uso de tags y descripciones en los marcadores o carpetas

## Interfaz

- Interfaz web con CSS propio basado en los estilos de Tailwind, pero sin Tailwind
- Diseño progresivo, sin uso de bordes para separar los elementos, jugar con los colores
- Esquema de colores oscuro, con colores neon
- Navbar superior con el nombre de la app a la izquierda y menu items Home y Marcadores, opciones a la derecha para cambiar de perfil, nombre del perfil y posible configuracion del perfil
- Home
  - Searchbar para buscar entre todos los marcadores del perfil
  - Marcadores de acceso rapido
- Marcadores estilo al gestor de marcadores de Firefox, que muestre la lista de carpetas y a continuacion los marcadores de cada nivel. opciones para crear, modificar y borrar carpetas o marcadores. buscador propio dentro de cada nivel

## Base de datos

- Bookmarks
- Profiles
- Notes
