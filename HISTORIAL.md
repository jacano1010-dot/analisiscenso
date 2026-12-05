# Historial — analisiscenso

Registro de especificaciones, tareas y trabajos realizados para el Trabajo Práctico N.º 2.

## Especificaciones

- **Materia:** IA Generativa.
- **Consigna:** armar una página web con gráficos y tableros (dashboards) a partir de la planilla `datos_censo_2022.xlsx` (Censo Nacional 2022, INDEC).
- Publicar el código en un repositorio **público** de GitHub llamado `analisiscenso`.
- Publicar el sitio en **Vercel**.
- Modificar los colores y cuidar el contraste entre fondos y datos de los gráficos.
- **Entrega:** enviar por correo a `ingdmaldonado@gmail.com`, asunto `TP 02 - IA GENERATIVA`, desde la casilla de inscripción, con apellido, nombre completo y DNI. Plazo: viernes 11/12/2026, 23:59.

## Enlaces

- Repositorio: https://github.com/jacano1010-dot/analisiscenso
- Sitio publicado: https://analisiscenso-seven.vercel.app

## Tareas

- [x] Revisar la estructura de `datos_censo_2022.xlsx` (13 hojas, 13 bloques de datos).
- [x] Extraer los datos a `data.js` respetando encabezados y filas de la planilla.
- [x] Diseñar y construir la página (HTML, CSS y JS estáticos).
- [x] Implementar 12 tableros con 15 gráficos, KPIs, mapa de calor, embudo y tabla ordenable.
- [x] Verificar en navegador: sin errores de consola, sin desborde horizontal, 15 gráficos activos.
- [x] Crear el repositorio público `analisiscenso` y subir el código.
- [x] Publicar en Vercel y verificar acceso público (HTTP 200).
- [ ] Enviar el correo de entrega al profesor con los dos enlaces y los datos del alumno.

## Trabajos realizados

- Se extrajeron las 13 hojas de la planilla a `data.js` con un script de Python (openpyxl), conservando títulos, fuentes, notas, encabezados y valores.
- Se construyó un sitio estático de una sola página con:
  1. Números clave (KPIs animados y cobertura de servicios).
  2. Provincias (barras, burbujas y tabla ordenable con búsqueda).
  3. Cocina (barras apiladas al 100 %).
  4. Servicios (mapa de calor ordenable).
  5. Catamarca vs. país (radar).
  6. Densidad e internet (dispersión con escala logarítmica y filtro CABA).
  7. Censos 1869-2022 (línea/área).
  8. Mayores de 65 (dos series).
  9. Salud y sexo (cuatro donas).
  10. Educación (embudo y barras apiladas).
  11. Edades (pirámide poblacional).
  12. Departamentos de Catamarca (barras).
- Chart.js 4.4.1 se guardó localmente en `vendor/` para no depender de un CDN en tiempo de ejecución.
- Tema visual oscuro tipo atlas editorial, con acentos celeste, ámbar, coral, menta y violeta; textos claros sobre fondo profundo para asegurar contraste.
- Se verificó el sitio en producción: 15 gráficos, 6 KPIs, 120 celdas de mapa de calor, sin errores de consola ni desborde horizontal.

## Rediseño — identidad "El Rojo" (2026-12-04)

- Se reemplazó la paleta original por una identidad inspirada en el rojo de Independiente: fondo negro-rojo, rojo principal `#e30613`, blanco y oro `#ffc857`.
- Se creó un fondo de estadio ilustrado en SVG (`assets/estadio-rojo.svg`): tribunas, público, reflectores, humo rojo y campo de juego. Es original y no usa imágenes ni logos oficiales.
- Se creó una insignia original (`assets/escudo-rojo.svg`) con escudo rojo, estrella dorada y monograma "R", usada en la barra superior, el hero y el favicon.
- Se actualizaron todos los gráficos a la paleta roja (series principales en rojo, secundarias en oro o blanco) y el mapa de calor a una escala rojo → coral → oro.
- Se mantuvieron los contrastes: textos claros sobre fondos profundos y texto oscuro sobre las celdas doradas del mapa de calor.
- Se verificó en navegador: 15 gráficos activos, sin errores de consola, sin desborde horizontal en desktop (1440 px) y mobile (390 px), y con las interacciones funcionando.
- Se aclaró en el pie de página que es un diseño no oficial, sin escudos ni logos oficiales.

## Pendientes por resolver

- Enviar manualmente el correo de entrega con:
  - Link del repositorio: https://github.com/jacano1010-dot/analisiscenso
  - Link de Vercel: https://analisiscenso-seven.vercel.app
  - Apellido y nombre completo + DNI del alumno.
  - Asunto exacto: `TP 02 - IA GENERATIVA`.

---
*Última actualización: 2026-12-04*
