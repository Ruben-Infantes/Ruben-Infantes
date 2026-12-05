# 01. Mi Malla por dentro

> Objetivo de este capítulo: que puedas explicar qué es Mi Malla, cómo se organiza, cómo procesa los cambios y dónde conserva la información. No necesitas memorizar el código ni conocer cada instrucción.

## 1. El proyecto en pocas palabras

**Mi Malla y Notas** es una aplicación web personal para organizar y seguir la trayectoria universitaria. Está adaptada a la malla de Ingeniería de Software e Inteligencia Artificial de la Universidad de Piura (UDEP).

Busca reunir en un solo lugar información que normalmente estaría dispersa: cursos y ciclos, estados académicos, prerrequisitos, notas, análisis del avance, horario y formación profesional.

No es el sistema oficial de matrícula de la universidad. Es una herramienta personal de seguimiento, planificación y aprendizaje.

### Cómo explicarlo en 20 segundos

“Mi Malla es una aplicación web que desarrollé para organizar mi carrera universitaria. Permite visualizar los cursos por ciclos, seguir mi avance, registrar notas, revisar estadísticas y conectar lo que aprendo con proyectos y habilidades profesionales. También conserva mis datos y ofrece opciones de respaldo y sincronización.”

## 2. Qué partes tiene

La navegación principal está organizada en siete apartados:

| Apartado | Para qué sirve |
|---|---|
| **Mi malla** | Visualizar ciclos y cursos, cambiar estados, revisar créditos y prerrequisitos. |
| **Mis notas** | Registrar evaluaciones y analizar o proyectar promedios. |
| **Analítica por áreas** | Observar el avance y los resultados agrupados por áreas académicas. |
| **Catálogo de cursos** | Consultar y buscar los cursos registrados. |
| **Mi horario** | Organizar actividades de la semana y ajustar su distribución. |
| **Mi formación** | Registrar experiencias, habilidades, proyectos, certificaciones, inglés y preparación profesional. |
| **Configuración** | Personalizar la aplicación, importar o exportar información y gestionar opciones de datos. |

Además, hay un panel principal con indicadores y accesos, una guía de uso, búsqueda global, opciones de accesibilidad y funciones de respaldo.

**Importante:** algunos apartados trabajan con datos relacionados. Por ejemplo, el mapa de habilidades de “Mi formación” consulta los cursos de la malla para relacionar conocimientos con posibles proyectos. Eso no convierte esas relaciones en prerrequisitos oficiales.

## 3. Cómo está construida

### Explicación sencilla

La aplicación se ejecuta en el navegador. La interfaz muestra los apartados y recibe las acciones del usuario. El código JavaScript procesa esas acciones, actualiza los datos y vuelve a dibujar la parte correspondiente de la interfaz.

La versión actual está construida principalmente como una aplicación web en un archivo HTML, que contiene la estructura de la página, los estilos y varios bloques de JavaScript. También existe un archivo separado llamado `sw.js`, utilizado para el funcionamiento de la aplicación instalable y el acceso sin conexión.

### Esquema general

```mermaid
flowchart TD
    U[Usuario] --> UI[Interfaz web]
    UI --> JS[JavaScript: lógica de la aplicación]
    JS --> DATA[Estado y datos de Mi Malla]
    DATA --> STORE[Almacenamiento del navegador]
    JS --> UI
    STORE --> LOAD[Al abrir o recargar]
    LOAD --> DATA
    JS -. respaldo o sincronización opcional .-> CLOUD[Supabase]
    SW[Service Worker: sw.js] -. caché de recursos .-> WEB[Aplicación web]
```

Este diagrama representa las responsabilidades generales, no cada llamada interna del programa.

### Tecnologías identificadas en el código

- **HTML:** define la estructura y los elementos de la interfaz.
- **CSS:** controla la apariencia, distribución, temas, adaptación a pantallas y animaciones.
- **JavaScript:** contiene la lógica, validaciones, cálculos, eventos, renderizado y persistencia.
- **localStorage:** almacenamiento del navegador para conservar datos entre visitas.
- **Supabase:** servicio externo utilizado por el módulo opcional de cuenta y sincronización.
- **Service Worker y Cache API:** permiten guardar recursos de la aplicación y ofrecer una versión disponible sin conexión cuando ya se ha almacenado en caché.
- **GitHub Pages:** publica la aplicación web desde el repositorio.

No se debe describir esta versión como una aplicación React, Angular o Vue: la implementación revisada está basada en HTML, CSS y JavaScript.

## 4. Cómo funciona un cambio en la aplicación

Tomemos como ejemplo cambiar un curso a “Aprobado”.

1. El usuario interactúa con el control de estado de un curso.
2. JavaScript identifica el curso y prepara el nuevo estado.
3. La lógica actualiza el objeto general de datos de la malla.
4. La aplicación guarda ese estado en `localStorage`.
5. La interfaz se vuelve a renderizar para reflejar el cambio.
6. Otros elementos que dependen de esos datos pueden mostrar el avance actualizado.

### Flujo resumido

```mermaid
flowchart TD
    A[Usuario cambia el estado] --> B[JavaScript procesa la acción]
    B --> C[Actualiza los datos del curso]
    C --> D[Guarda el estado en localStorage]
    D --> E[Actualiza la interfaz]
    E --> F[El usuario ve el resultado]
```

Una función importante de este flujo es `update(next, ...)`: recibe el nuevo estado, lo asigna, intenta guardarlo, aplica el tema y vuelve a renderizar la aplicación.

## 5. Cómo se organizan los datos de la malla

El estado principal de la malla tiene tres grandes partes:

- **settings:** preferencias y configuración académica, como universidad, programa, ciclo actual y tema.
- **cycles:** lista de ciclos que agrupan los cursos.
- **courses:** lista de cursos con sus datos y relaciones.

Cada curso tiene, entre otros campos, un identificador, el ciclo al que pertenece, nombre, créditos, estado y lista de prerrequisitos.

Los estados internos principales son:

| Estado interno | Significado en pantalla |
|---|---|
| `approved` | Aprobado |
| `enrolled` | Matriculado |
| `pending` | Pendiente |

“Disponible” se calcula a partir de los prerrequisitos y del estado pendiente; no es uno de los tres estados básicos guardados para el curso.

### ¿Cómo se comprueban los prerrequisitos?

La función `canTake(course, state)` revisa dos condiciones:

1. Que la lista de prerrequisitos del curso esté marcada como verificada.
2. Que todos los cursos incluidos en esa lista tengan estado aprobado.

Si se cumplen, la función `effectiveStatus(course, state)` puede presentar un curso pendiente como disponible.

Esto es una regla de la aplicación para representar la malla configurada. No sustituye la confirmación oficial de la universidad.

## 6. Dónde se guardan los datos

### Almacenamiento local

La malla principal se guarda en el navegador mediante `localStorage`, usando la clave:

```text
mimalla-udep-state-v1
```

Esto significa que los datos permanecen en el navegador y dispositivo donde se utilizan. No significa que estén automáticamente disponibles en otro celular o computadora.

Otros módulos usan sus propias claves de almacenamiento. Por eso la aplicación tiene opciones de respaldo integral que reconocen varias claves relacionadas con Mi Malla y el horario.

### Respaldo e importación

La aplicación permite exportar información en formato JSON. Un JSON es un archivo de texto estructurado que representa datos mediante objetos, listas y valores.

Al importar, el programa lee el archivo y valida su estructura antes de reemplazar los datos correspondientes. El código principal comprueba, por ejemplo, que los ciclos y cursos tengan identificadores válidos, que no existan IDs duplicados y que las referencias a ciclos y prerrequisitos sean coherentes.

**Idea clave para explicar:** exportar crea una copia transportable; importar permite recuperar o trasladar datos. Es distinto de sincronizar automáticamente.

### Sincronización opcional con Supabase

El código incluye un módulo de autenticación y sincronización con Supabase. La tabla configurada se llama `mimalla_backups`. El módulo recopila claves de almacenamiento reconocidas como pertenecientes a Mi Malla y puede subir o descargar un respaldo asociado a la cuenta.

No debe confundirse con el almacenamiento local: son dos lugares distintos. La sincronización requiere usar la función de cuenta y las opciones del módulo; no se debe asumir que cada dato se sincroniza en todo momento sin comprobar el estado mostrado por la aplicación.

## 7. Cómo funciona la aplicación instalable

El archivo `sw.js` es un **Service Worker**. Es un script que el navegador puede ejecutar en segundo plano para gestionar solicitudes de recursos de la aplicación.

En esta versión, su estrategia general es:

1. Cuando hay conexión, intenta obtener la versión actual del recurso.
2. Guarda una copia en la caché.
3. Si falla la conexión, intenta entregar la copia guardada.

Esto ayuda a abrir la aplicación sin conexión después de haber cargado y almacenado los recursos necesarios. No significa que todos los servicios externos, como Supabase, funcionen sin internet.

## 8. Qué pasa cuando se abre la aplicación

A grandes rasgos, el arranque de la malla principal sigue este proceso:

1. Se crea un estado inicial vacío.
2. Se intenta leer el estado guardado en `localStorage`.
3. Si hay datos, se cargan y validan.
4. Si no hay datos guardados, puede utilizarse la configuración inicial de cursos incluida en la aplicación.
5. Se inicializan la búsqueda y los eventos.
6. Se aplica el tema visual.
7. Se dibuja el panel principal.

La función `init()` coordina buena parte de este inicio.

## 9. Cómo está publicada

El proyecto está alojado en el repositorio:

- Repositorio: [Ruben-Infantes/Ruben-Infantes](https://github.com/Ruben-Infantes/Ruben-Infantes)
- Rama de trabajo: `main`
- Archivo principal: `mi-malla-y-notas.html`
- Service Worker: `sw.js`
- Publicación: [Mi Malla y Notas en GitHub Pages](https://ruben-infantes.github.io/Ruben-Infantes/mi-malla-y-notas.html)

La aplicación de Mi Malla está separada de Snake Garden. Los cambios de esta documentación y de la malla no deben modificar `index.html` ni el juego Snake.

## 10. Lo que debes poder explicar al terminar este capítulo

No hace falta memorizar nombres de funciones. Intenta responder con tus palabras:

1. ¿Qué problema intenta resolver Mi Malla?
2. ¿Cuáles son sus siete apartados principales?
3. ¿Qué papel cumplen HTML, CSS y JavaScript?
4. ¿Qué sucede desde que cambias un curso hasta que ves el cambio guardado?
5. ¿Qué diferencia hay entre `localStorage` y Supabase?
6. ¿Qué es un archivo JSON y para qué sirve en esta aplicación?
7. ¿Cómo ayuda el Service Worker cuando no hay internet?
8. ¿Por qué “Disponible” se calcula y no se guarda como uno de los estados básicos?

## 11. Guion breve para exponer

“Mi Malla y Notas es una aplicación web personal que desarrollé para organizar mi formación universitaria. La interfaz está construida con HTML y CSS, mientras que JavaScript gestiona los datos y el comportamiento de los módulos. La aplicación organiza cursos por ciclos, calcula disponibilidad según prerrequisitos, permite registrar notas y visualizar estadísticas, además de integrar horario y seguimiento de habilidades y proyectos. Los datos principales se conservan en el almacenamiento local del navegador y existen opciones para exportar e importar respaldos. También cuenta con una integración opcional con Supabase para sincronizar información y un Service Worker que ayuda a utilizar recursos previamente guardados sin conexión.”

Adapta este guion a tu forma de hablar. Lo importante es que entiendas cada frase y puedas dar un ejemplo.

## 12. Qué estudiaremos después

Este capítulo es el mapa general. Los siguientes capítulos pueden profundizar en cada parte, siempre siguiendo el código real:

- El modelo de datos: ciclos, cursos, identificadores y validaciones.
- La lógica de prerrequisitos y desbloqueo.
- El módulo de notas: evaluaciones y cálculos.
- El guardado, respaldo, importación y sincronización.
- El horario y sus datos.
- El mapa de habilidades, historial y proyectos.
- La interfaz: eventos, renderizado, diseño adaptable y accesibilidad.
- El Service Worker y la publicación.

---

## Registro de precisión

Este documento se elaboró revisando el archivo actual `mi-malla-y-notas.html` y `sw.js` en la rama `main`. Describe la arquitectura general y los flujos que se pudieron identificar en el código. Algunos módulos tienen almacenamiento y lógica propia; sus detalles internos se documentarán en capítulos separados antes de afirmar exactamente cómo funciona cada operación.
