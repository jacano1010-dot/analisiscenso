# analisiscenso — El Rojo · Censo 2022

Tablero interactivo con los datos definitivos del **Censo Nacional de Población, Hogares y Viviendas 2022** (INDEC), con una identidad visual inspirada en el **rojo de Independiente**.

**Sitio publicado:** https://analisiscenso-seven.vercel.app

> Diseño no oficial. No utiliza escudos ni logos oficiales del Club Atlético Independiente: la insignia y el fondo de estadio son ilustraciones originales.

## Qué incluye

Doce tableros construidos a partir de la planilla `datos_censo_2022.xlsx`:

1. **Números clave** — indicadores de Argentina y Catamarca, cobertura de servicios y escala comparada.
2. **Provincias** — población 2022, burbujas de superficie/densidad/población y tabla ordenable.
3. **Cocina** — barras apiladas al 100 % por combustible principal.
4. **Servicios** — mapa de calor ordenable de cobertura por provincia.
5. **Catamarca vs. país** — gráfico de radar con seis indicadores.
6. **Densidad e internet** — dispersión con escala logarítmica y filtro para excluir CABA.
7. **153 años de censos** — evolución de la población total (1869–2022).
8. **Mayores de 65** — dos series históricas (Argentina y Catamarca).
9. **Salud y sexo** — cuatro gráficos de dona.
10. **Educación** — embudo educativo y nivel alcanzado completo/incompleto.
11. **Edades** — pirámide poblacional por sexo.
12. **Departamentos de Catamarca** — población 2022 por departamento.

## Estructura

```
index.html                  Página única
styles.css                  Tema visual rojo, blanco y oro (alto contraste)
app.js                      Render de gráficos y tableros (Chart.js)
data.js                     Datos extraídos de la planilla
assets/estadio-rojo.svg     Fondo de estadio ilustrado (original)
assets/escudo-rojo.svg      Insignia original "El Rojo"
vendor/chart.umd.min.js     Chart.js 4.4.1 (local, sin CDN en runtime)
data/datos_censo_2022.xlsx  Planilla original
```

## Ejecutar localmente

Es un sitio estático, no requiere build:

```bash
python3 -m http.server 4173
# abrir http://localhost:4173
```

## Fuente

INDEC, Censo Nacional de Población, Hogares y Viviendas 2022. Resultados definitivos.
https://censo.gob.ar/index.php/datos_definitivos/

## Autor

Cano Campos Juan Andres — Trabajo Práctico N.º 2, IA Generativa.
