# Vigía · design.md

Reglas para diseñar e implementar la interfaz de Vigía con su design system. Fuente de verdad: el archivo de Figma "Vigia - app" (fileKey `IgGl0Rrl8eLsPWfmmPNf7v`). Este documento describe el sistema tal como está tras la auditoría del 2 de diciembre de 2026.

**Estado del documento.** Cada regla indica su estado: **Aplicado** (ya está en Figma), **Especificado** (decidido y descrito aquí, sin crear en Figma porque se agotó el cupo de la herramienta de Figma) o **Propuesto** (recomendación nueva que hay que validar). **En código** significa que ya está en la app, pero no en Figma. Las secciones 12 a 15 especifican todo lo que falta por crear en Figma; la 16 es la hoja de ruta; la 18 describe el lenguaje visual de cristal y luz, que manda sobre las anteriores donde se contradigan.

---

## 1. Principios

1. **Oscuro primero.** Vigía es una interfaz oscura, de paneles de cristal sobre una luz de fondo (ver 18). Hoy existe un único tema (Dark); el claro queda para más adelante (ver 16).
2. **Los componentes solo consumen tokens Mapped.** Nunca un hex, nunca un token Brand o Alias directamente en un componente o pantalla.
3. **El estado se comunica con más de un canal.** Color más forma, icono o texto. Nunca solo color.
4. **Contraste mínimo AA.** 4,5:1 para texto, 3:1 para iconos, bordes de controles y foco.
5. **Un solo modo por colección.** El plan gratuito de Figma no permite más. Los valores responsive se documentan aquí hasta que haya modos (ver 10).

## 2. Arquitectura de tokens (Aplicado)

Cuatro colecciones de variables, en este orden de dependencia:

| Colección | Modo | Qué contiene | Quién la usa |
|---|---|---|---|
| Brand | Value | Paletas primitivas (Teal, Grey, Grey cool, Purple, Red, Amber, Green, Blue), Foundation Black/White, escala numérica `Scale/*` y familias/pesos de Inter | Solo la colección Alias |
| Alias | Value | Roles de color por significado (Primary, Neutral, Success, Error, Warning, Information) con 11 pasos cada uno, más radios y anchos de borde | Solo la colección Mapped |
| Mapped | Dark | Tokens de uso: Surface, Text, Icon, Border, en estados default, hover, subtle y focus | Componentes y pantallas |
| Responsive | Desktop | Tamaños, interlineados y espaciados de párrafo tipográficos, y espaciado de sección | Estilos de texto y layouts |


Regla de cascada: componente → Mapped → Alias → Brand. Si falta un token en Mapped, se crea en Mapped apuntando a Alias; no se salta una capa.

## 3. Color

### 3.1 Paletas (Brand)

Cada familia tiene 11 pasos: 950 (más oscuro) a 50 (más claro).

**Teal (Primary):** 950 `#061411`, 900 `#0d2922`, 800 `#195245`, 700 `#267b67`, 600 `#32a48a`, 500 `#3fcdac`, 400 `#65d7bd`, 300 `#8ce1cd`, 200 `#b2ebde`, 100 `#d9f5ee`, 50 `#ecfaf7`

**Neutral (Grey cool):** 950 `#0d0d0d`, 900 `#1a191b`, 800 `#343236`, 700 `#4e4c51`, 600 `#68656c`, 500 `#817e87`, 400 `#9b989f`, 300 `#b4b2b7`, 200 `#cdcbcf`, 100 `#e6e5e7`, 50 `#f3f3f3`

**Green (Success):** 950 `#0b1506`, 900 `#172a0b`, 800 `#2e5417`, 700 `#457e22`, 600 `#5ca82d`, 500 `#73d238`, 400 `#8fdb60`, 300 `#abe488`, 200 `#c7edb0`, 100 `#e3f6d7`, 50 `#f1fbec`

**Red (Error):** 950 `#150707`, 900 `#290d0d`, 800 `#521b1b`, 700 `#7c2828`, 600 `#a53636`, 500 `#ce4343`, 400 `#d86969`, 300 `#e28e8e`, 200 `#ebb4b4`, 100 `#f5d9d9`, 50 `#fbeded`

**Amber (Warning):** 950 `#161005`, 900 `#2d2009`, 800 `#5a4112`, 700 `#87611c`, 600 `#b38225`, 500 `#e0a22e`, 400 `#e6b558`, 300 `#edc782`, 200 `#f3daab`, 100 `#f9ecd5`, 50 `#fcf6eb`

**Blue (Information):** 950 `#010b17`, 900 `#03162f`, 800 `#062c5e`, 700 `#09418c`, 600 `#0c57bb`, 500 `#0f6dea`, 400 `#3f8aee`, 300 `#6fa7f2`, 200 `#9fc5f7`, 100 `#cfe2fb`, 50 `#e7f1fd`

Notas: en Figma la familia Teal se llama hoy "Turquesa" (renombrado pendiente, ver 16). "Grey" y "Purple" existen pero apenas se usan; la neutral del producto es **Grey cool**, expuesta como Neutral.

### 3.2 Roles semánticos (Alias)

Primary = Teal · Neutral = Grey cool · Success = Green · Error = Red · Warning = Amber · Information = Blue.

### 3.3 Tokens de uso (Mapped, Aplicado)

**Superficies**

| Token | Valor | Uso |
|---|---|---|
| Surface/page | #1a191b | Fondo de la aplicación |
| Surface/page-secondary | #0d0d0d | Fondo de zonas hundidas o laterales |
| Surface/default | #343236 | Tarjetas, paneles y menús sobre la página |
| Surface/secondary | #1a191b | Áreas secundarias dentro de un panel. Hoy igual a Surface/page |
| Surface/disabled/default | #4e4c51 | Controles deshabilitados |
| Surface/primary/default · -hover | #65d7bd · #8ce1cd | Acción principal. El hover aclara |
| Surface/{error,success,warning,information}/default · -hover | pasos 400 · 300 | Fondos de estado. El hover aclara |
| Surface/*/default-subtle · -subtle-hover | pasos 800 · 700 | Fondos suaves de aviso, tag o chip de estado |


**Texto**

| Token | Valor | Uso |
|---|---|---|
| Text/default/heading | #e6e5e7 | Títulos |
| Text/default/body | #cdcbcf | Cuerpo |
| Text/default/caption | #b4b2b7 | Notas y metadatos |
| Text/default/placeholder | #9b989f | Placeholder de campos |
| Text/disabled/default | #9b989f | Texto deshabilitado |
| Text/primary/default · -hover | #3fcdac · #8ce1cd | Enlaces y acciones de texto |
| Text/{error,success,warning,information}/default | #ebb4b4 · #5ca82d · #b38225 · #3f8aee | Mensajes de estado sobre fondo oscuro |
| Text/*/on-color · -on-color-hover | tono 950 · 900 (Neutral 950 en Primary) | Texto sobre una Surface/*/default de color |


**Iconos y bordes**

| Token | Valor | Uso |
|---|---|---|
| Icon/default/heading · body · caption · placeholder | #cdcbcf · #9b989f · #817e87 · #b4b2b7 | Jerarquía de iconos, de más a menos prominente |
| Icon/{{primary,error,success,warning,information}}/default | #3fcdac · #d86969 · #5ca82d · #b38225 · #3f8aee | Iconos de estado |
| Border/default | #817e87 | Borde de campos y controles |
| Border/disabled/default | #68656c | Borde deshabilitado |
| Border/*/default · -hover | paso 500 · 400 | Borde de estado |
| Border/*/default-subtle · -subtle-hover | paso 700 · 600 | Borde suave |
| Border/*/focus | paso 500 | Anillo de foco por estado |


### 3.4 Reglas de uso del color

- Una pantalla tiene **un único color de acento: Primary (Teal)**. Success, Error, Warning e Information son semánticos y solo aparecen cuando comunican estado.
- **Hover siempre más claro** que el estado por defecto, en todas las familias. (Antes Primary oscurecía y el resto aclaraba; unificado.)
- Texto de color sobre fondo oscuro: usar `Text/*/default`. Texto sobre un fondo de color: usar `Text/*/on-color`, que es oscuro. **No usar blanco sobre superficies 400 o 300**: no llega al contraste.
- Texto en Information o Error sobre la página usa el paso 400 (los pasos 500 y 600 no alcanzan 4,5:1 sobre `#1a191b`). **Sobre tarjetas (`Surface/default`) hace falta un paso más claro**: ver 3.5 y la hoja de ruta.
- Un borde de control debe llegar a 3:1 sobre su fondo. Los bordes suaves (`*-subtle`) son decorativos y no sustituyen al borde de control.

### 3.5 Contraste verificado

Calculado con la fórmula WCAG sobre los valores de arriba. Fondo de página `#1a191b`, tarjeta `#343236`.

| Par | Ratio | Mínimo | Resultado |
|---|---|---|---|
| Text/default/heading sobre Surface/page | 13.95:1 | 4.5:1 | OK |
| Text/default/body sobre Surface/page | 10.88:1 | 4.5:1 | OK |
| Text/default/caption sobre Surface/page | 8.34:1 | 4.5:1 | OK |
| Text/default/placeholder sobre Surface/page | 6.16:1 | 4.5:1 | OK |
| Text/default/body sobre Surface/default | 7.88:1 | 4.5:1 | OK |
| Text/default/caption sobre Surface/default | 6.04:1 | 4.5:1 | OK |
| Text/primary/default sobre Surface/page | 8.79:1 | 4.5:1 | OK |
| Text/error/default sobre Surface/page | 9.78:1 | 4.5:1 | OK |
| Text/success/default sobre Surface/page | 5.92:1 | 4.5:1 | OK |
| Text/warning/default sobre Surface/page | 5.12:1 | 4.5:1 | OK |
| Text/information/default sobre Surface/page | 5.07:1 | 4.5:1 | OK |
| Text/success/default sobre Surface/default (tarjetas) | 4.29:1 | 4.5:1 | FALLA |
| Text/warning/default sobre Surface/default (tarjetas) | 3.71:1 | 4.5:1 | FALLA |
| Text/information/default sobre Surface/default (tarjetas) | 3.67:1 | 4.5:1 | FALLA |
| Text/error/default sobre Surface/default (tarjetas) | 7.08:1 | 4.5:1 | OK |
| Text/primary/default sobre Surface/default (tarjetas) | 6.37:1 | 4.5:1 | OK |
| Text/primary/on-color sobre Surface/primary/default | 11.11:1 | 4.5:1 | OK |
| Text/error/on-color sobre Surface/error/default | 5.77:1 | 4.5:1 | OK |
| Text/success/on-color sobre Surface/success/default | 11.09:1 | 4.5:1 | OK |
| Text/warning/on-color sobre Surface/warning/default | 10.01:1 | 4.5:1 | OK |
| Text/information/on-color sobre Surface/information/default | 5.73:1 | 4.5:1 | OK |
| Text/default/body sobre Surface/primary/default-subtle | 5.59:1 | 4.5:1 | OK |
| Icon/default/body sobre Surface/page | 6.16:1 | 3.0:1 | OK |
| Icon/default/heading sobre Surface/page | 10.88:1 | 3.0:1 | OK |
| Icon/error/default sobre Surface/page | 5.13:1 | 3.0:1 | OK |
| Icon/information/default sobre Surface/page | 5.07:1 | 3.0:1 | OK |
| Border/default sobre Surface/page | 4.39:1 | 3.0:1 | OK |
| Border/error/default sobre Surface/page | 3.76:1 | 3.0:1 | OK |
| Border/information/default sobre Surface/page | 3.67:1 | 3.0:1 | OK |
| Border/primary/default sobre Surface/page | 8.79:1 | 3.0:1 | OK |
| Text/disabled/default sobre Surface/disabled (exento WCAG) | 2.98:1 | exento | OK |

**Tres fallos reales, todos sobre Surface/default (tarjetas, paneles y menús):** Text/success/default, Text/warning/default y Text/information/default no llegan a 4,5:1 sobre ese fondo, aunque sí lo hacen sobre Surface/page. Corrección especificada en la hoja de ruta (16): Success 500, Warning 500 e Information 300 como valores por defecto. Mientras no se aplique, no uses esos tres tokens sobre tarjetas. Los pares que no estén en esta tabla se calculan antes de usarlos.

## 4. Tipografía

Familia única: **Inter** (variables `Font family/headings` y `Font family/body`). Pesos disponibles: Regular, Medium, Bold (la variable `Font/Inter/Weight/Thin` apunta a Light; renombrado pendiente).

Escala desktop (colección Responsive, un modo):

| Estilo | Tamaño | Interlineado | Peso | Estado |
|---|---|---|---|---|
| H1 | 76 | 92 | Bold | Aplicado |
| H2 | 60 | 72 | Bold | Aplicado |
| H3 | 48 | 56 | Bold | Aplicado |
| H4 | 40 | 48 | Bold | Pendiente: hoy 32, menor que el tamaño |
| H5 | 32 | 40 | Bold | Pendiente: hoy 28, menor que el tamaño |
| H6 | 24 | 32 | Bold | Pendiente: hoy 28 |
| Body/lg | 20 | 24 | Regular | Aplicado |
| Body/md | 16 | 20 | Regular | Aplicado |
| Body/sm | 12 | 16 | Regular | Aplicado |
| Body/Caption | 12 | 16 | Regular | Aplicado. Idéntico a Body/sm |


Reglas:
- Usa siempre el **estilo de texto**; no ajustes tamaño o interlineado a mano.
- Una pantalla tiene un solo H1. No saltes niveles.
- El interlineado nunca es menor que el tamaño de fuente.
- Propuesto: subir el cuerpo a interlineado 1,5 (Body/md 16/24, Body/lg 20/28, Body/sm 14/20) y añadir los estilos Label (14, Medium), Overline y Mono para datos. Hoy los textos de párrafo con 20/16 se leen apretados.

## 5. Espaciado

La escala numérica `Scale/*` (Brand) es: 0, 1, 2, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56, 60, 64, 72, 96, 128, 256, 512 px.

- Todo padding, gap y margen sale de esa escala. Valores habituales: 4, 8, 12, 16, 24, 32.
- Espaciado de sección: `Section spacing/sm 32 · md 56 · lg 72 · xl 128` (hoy se llaman `Spacing/*`; renombrado pendiente).
- Estado actual: en los 43 componentes, 0 de 572 paddings y 0 de 188 gaps están enlazados a variables. Pendiente: crear `Space/1` a `Space/8` (ver 12.1) y enlazarlos.

## 6. Radios y bordes (Aplicado)

| Token | Valor |
|---|---|
| Border radius/none | 0 |
| xs | 1 |
| sm | 2 |
| md | 4 |
| lg | 8 |
| xl | 12 |
| 2xl (en código) | 16 |
| 3xl (en código) | 24 |
| round | 512 |


| Token | Valor |
|---|---|
| Border width/none | 0 |
| xs | 1 |
| sm | 2 |
| md | 4 |
| lg | 8 |


- En código: botones, pestañas, tags, avatares y badges con `radius/round`; campos, menús, casillas y tarjetas dentro de un panel con `radius/2xl`; paneles, ventanas y menú principal con `radius/3xl`. `radius/lg` y `radius/xl` quedan para piezas pequeñas.
- Borde de control: `Border width/xs` (1). Anillo de foco: `Border width/sm` (2).

## 7. Estados

Todos los controles interactivos comparten el eje **Status**: `Default · Hover · Focus · Disabled`.

- **Hover:** cambia a la variante `-hover` del token (más clara).
- **Focus:** anillo de 2 px con el token `Border/*/focus` y separación de 2 px. Debe verse sobre el fondo con 3:1.
- **Selected** (pestaña, grupo de botones): píldora clara, `Surface/inverse` con `Text/inverse/body`. En el menú principal, disco con `Gradient/primary` y texto en negrita. Un tag activo lleva borde `Border/primary/default` y un check. Nunca solo color.
- **Disabled:** `Surface/disabled/default`, `Text/disabled/default`, `Border/disabled/default`, `Icon/disabled/default`. El texto deshabilitado está exento de contraste, pero debe seguir siendo legible.
- Los controles seleccionables añaden el eje **Type** (`unselected · selected`) o **State** en el caso de `.menu item`.
- Pendiente de normalizar: los valores de variante mezclan mayúsculas (`Default/hover`, `Unselected/unselected`) y hay Status atípicos (`.textarea-item`, `selected`, `Active`). Convención objetivo: **Title Case en todos los valores** (`Default`, `Hover`, `Focus`, `Disabled`).

## 8. Componentes

Los componentes con prefijo `.` (punto) son internos: se usan para construir otros y no se colocan directamente en pantallas.

| Componente | Propiedades | Notas |
|---|---|---|
| Button | Status × Type (Default, outline, transparent) · Icon left/right · Label | Sin Size ni variante destructiva (Propuesto) |
| Button Icon | Status × Type · Icon | Solo icono: necesita nombre accesible en código |
| Button-group / .button group item | Type (Default, Icon) · Status (+ selected) |  |
| Tab bar / .tab-item | Status × Type (unselected, selected) |  |
| Link | Status · Icon left/right |  |
| Breadcrumbs / .Breadcrumb_items | Status · Show icon |  |
| Field | Status × Type (Default, filled, error) × Input preset (Default, http) | Hay dos componentes llamados Field; uno es de texto en línea y otro de área. Pendiente: renombrar a Field y Field/Textarea |
| Input · Text area · Label · .Hint text item | Show Hint copy · Character count · Type (Default, Error) | Faltan estados success y warning |
| Dropdown · Menu · .menu item | Status × State |  |
| Checkbox · Radio button · Switch | Status × Type | Checkbox sin estado indeterminado (Propuesto) |
| Badge | Status (Default, error, success, information) × Type (number, dot) | Falta warning |
| Tag | Status × Type | Dos radios sin enlazar a variable |
| Avatar (.avatar item, Avatar label, Avatar group) | Size (xs a xxl) × Type (Initials, photo) |  |
| Main menu / .main menu item | Status (Default, hover, Active) · Show icon |  |
| Snackbar | Icon · Closeable · Title · Body · Show progress bar | No tiene sombra ni variantes de estado |
| Progress bar · Carousel · Table (.row, .Column, .cells) | Label · Type (Table rows, Table columns) |  |


Reglas:
- Un componente nuevo tiene: eje **Status** si es interactivo, propiedades de texto con nombre claro, iconos como **INSTANCE_SWAP** (nunca una variante por icono), auto-layout y descripción.
- Hoy ninguno de los 43 componentes tiene descripción. Pendiente: añadirla (qué es, cuándo usarlo, cuándo no).
- Máximo 30 combinaciones de variantes por componente; si se pasa, dividir en subcomponentes.

## 9. Elevación y movimiento (Propuesto)

> La tabla de abajo es la propuesta original. En código la sustituye la de 18.4: cristal, filo de luz y desenfoque.

Hoy no existen estilos de efecto. Menús, dropdowns y snackbars no tienen sombra. En un tema oscuro la elevación se comunica mejor con **superficie más clara + borde** que con sombra. Propuesta:

| Nivel | Superficie | Borde | Sombra | Para |
|---|---|---|---|---|
| 0 | Surface/page | - | - | Fondo |
| 1 | Surface/default | Border/default | - | Tarjetas y paneles |
| 2 | Surface/default | Border/default | 0 4 16 rgba(0,0,0,.4) | Menús y dropdowns |
| 3 | Surface/default | Border/default | 0 8 24 rgba(0,0,0,.5) | Modales y snackbars |


Movimiento: 120 ms para hover y foco, 200 ms para abrir y cerrar paneles, curva `ease-out`. Respetar `prefers-reduced-motion`.

## 10. Responsive

Hoy hay un solo modo (Desktop). Referencia para código, aún no enlazada en Figma:

| Rango | Columnas | Gutter | Margen |
|---|---|---|---|
| Mobile (hasta 767 px) | 4 | 16 | 16 |
| Tablet (768 a 1279 px) | 8 | 24 | 32 |
| Desktop (1280 px o más) | 12 | 24 | 64 |


- Controles: altura 32 (sm), 40 (md), 48 (lg) en desktop. En móvil, objetivo táctil mínimo de 44 px.
- Escalado tipográfico en móvil (referencia): H1 40, H2 36, H3 32, H4 28, H5 24, H6 20.
- Cuando se disponga de modos, estos valores pasan a la colección Responsive como Tablet y Mobile.

## 11. Accesibilidad

- Contraste: ver 3.5. Es obligatorio revisar cualquier token nuevo antes de usarlo.
- Foco visible en todo control interactivo (ver 7).
- Objetivo táctil de 44 × 44 px en móvil.
- Iconos que comunican estado llevan texto o `aria-label`.
- Los campos con error muestran el mensaje en `.Hint text item` (Type Error) además del borde rojo.

## 12. Tokens nuevos (Especificado, sin crear en Figma)

Todos se crean con alias, sin hex nuevos, y con el ámbito (scope) indicado para que no ensucien los selectores de Figma.

### 12.1 Espaciado de componentes (colección Alias o Responsive)

| Token | Valor | Alias | Ámbito | Uso típico |
|---|---|---|---|---|
| Space/1 | 4 | Scale/100 | GAP, padding | Separación mínima, icono con texto pegado |
| Space/2 | 8 | Scale/200 | GAP, padding | Gap interno de botones y tags |
| Space/3 | 12 | Scale/300 | GAP, padding | Padding de campos y celdas |
| Space/4 | 16 | Scale/400 | GAP, padding | Padding de tarjetas pequeñas, gap entre campos |
| Space/5 | 24 | Scale/600 | GAP, padding | Padding de tarjetas, modales y paneles |
| Space/6 | 32 | Scale/800 | GAP, padding | Separación entre bloques |
| Space/7 | 48 | Scale/1100 | GAP, padding | Separación entre secciones de una pantalla |
| Space/8 | 64 | Scale/1300 | GAP, padding | Márgenes de página en desktop |


Regla: dentro de un componente solo se usan `Space/1` a `Space/5`. `Space/6` a `Space/8` son para layouts.

### 12.2 Tamaños de icono, altura de control y foco

| Token | Valor | Alias | Ámbito |
|---|---|---|---|
| Icon size/sm | 16 | Scale/400 | WIDTH_HEIGHT |
| Icon size/md | 20 | Scale/500 | WIDTH_HEIGHT |
| Icon size/lg | 24 | Scale/600 | WIDTH_HEIGHT |
| Icon size/xl | 32 | Scale/800 | WIDTH_HEIGHT |
| Control height/sm | 32 | Scale/800 | WIDTH_HEIGHT |
| Control height/md | 40 | Scale/1000 | WIDTH_HEIGHT |
| Control height/lg | 48 | Scale/1100 | WIDTH_HEIGHT |
| Focus ring/width | 2 | Border width/sm | STROKE_FLOAT |
| Focus ring/offset | 2 | Scale/50 | GAP |


El icono lleva el tamaño según el control: sm usa 16, md usa 20, lg usa 24.

### 12.3 Opacidad, capas y movimiento

| Token | Valor | Uso |
|---|---|---|
| Opacity/overlay | 0.6 | Scrim detrás de modales y drawers |
| Opacity/hover-overlay | 0.08 | Capa de hover sobre superficies de color o imágenes |
| Opacity/skeleton | 0.5 | Mínimo del pulso del skeleton |
| Z-index/base · sticky · dropdown · overlay · modal · toast | 0 · 100 · 200 · 300 · 400 · 500 | Orden de apilado. Los valores viven en código; Figma solo los documenta |
| Motion/duration/fast · base · slow | 120 · 200 · 320 ms | Hover y foco · abrir y cerrar paneles · entradas de página |
| Motion/easing/out · in | cubic-bezier(0.2, 0, 0, 1) · cubic-bezier(0.4, 0, 1, 1) | Entrar en pantalla · salir de pantalla |


Con `prefers-reduced-motion` toda animación pasa a 0 ms, salvo el indicador de progreso, que cambia a un estado estático.

### 12.4 Tokens Mapped nuevos

| Token | Alias | Para qué | Contraste |
|---|---|---|---|
| Surface/default-hover | Neutral/700 | Hover de filas, ítems de menú y tarjetas interactivas | Text/default/body sobre él: 5.27:1 |
| Surface/overlay | Neutral/950 con Opacity/overlay | Scrim | Decorativo |
| Surface/inverse | Neutral/100 | Tooltip y toast neutro | Text/inverse/body sobre él: 15.48:1 |
| Text/inverse/body | Neutral/950 | Texto sobre Surface/inverse |  |
| Border/default-subtle | Neutral/700 | Borde decorativo de tarjetas, paneles y divisores | 2.07:1 sobre Surface/page. Decorativo: no vale como borde de control |
| Icon/{error,success,warning,information}/on-subtle | Error, Success, Warning, Information 400 | Icono sobre una superficie `default-subtle` (Alert, Toast) | Entre 3,98:1 y 5,2:1 sobre el fondo subtle. `Icon/*/default` no sirve ahí: Success (2,96:1) y Warning (2,79:1) no llegan a 3:1 |
| Chart/series-1 a 6 | ver 14.4 | Series de gráficas | Ver tabla en 14.4 |
| Chart/grid | Border/default-subtle | Líneas de rejilla |  |
| Chart/axis | Text/default/caption | Etiquetas de ejes |  |


Con `Border/default-subtle` se resuelve un hueco real: hoy los paneles tendrían que usar `Border/primary/default-subtle`, que es verdoso. Los bordes decorativos neutros deben usar este.

## 13. Estilos nuevos (Especificado, sin crear en Figma)

### 13.1 Texto

| Estilo | Tamaño / interlineado | Peso | Detalle | Uso |
|---|---|---|---|---|
| Label/md | 14 / 20 | Medium |  | Etiquetas de campo, botones, tabs |
| Label/sm | 12 / 16 | Medium |  | Badges, tags, ayudas compactas |
| Overline | 12 / 16 | Medium | Mayúsculas, espaciado de letras 0,08 em | Cabeceras de tabla y de grupos de menú |
| Mono/md | 14 / 20 | Regular | Atkinson Hyperlegible Mono (ya instalada en tu Figma) o JetBrains Mono | Códigos, IDs, valores técnicos |
| Numeric/lg | 32 / 40 | Bold | Cifras tabulares (`tabular-nums`) | Valor de una tarjeta de métrica |
| Numeric/md | 16 / 24 | Medium | Cifras tabulares | Columnas numéricas de tablas |


Ajuste de los existentes: Body/lg 20/28, Body/md 16/24, Body/sm 14/20, Body/Caption 12/16. Así Body/sm deja de ser idéntico a Caption.

### 13.2 Efectos

| Estilo | Definición | Uso |
|---|---|---|
| Elevation/1 | Filo de luz interior arriba (1 px, Neutral 50 al 6 %); borde Border/glass | Tarjetas y paneles |
| Elevation/2 | Sombra 0 8 32, negro al 45 % | Menús, dropdowns, popovers |
| Elevation/3 | Sombra 0 24 64, negro al 55 % | Modales, drawers, toasts |
| Focus/ring | Trazo de 2 px, color Border/*/focus, separación de 2 px | Foco de teclado de cualquier control |


## 14. Componentes nuevos (Especificado, sin crear en Figma)

Convenciones comunes a todos: nombre en inglés y PascalCase, eje **Status** (Default, Hover, Focus, Disabled) cuando el componente sea interactivo, valores de variante en Title Case, iconos como INSTANCE_SWAP, auto-layout en todos los contenedores, padding y gap con tokens `Space/*`, descripción rellena, y nombre accesible definido (qué lee un lector de pantalla). Los subcomponentes internos llevan prefijo `.`.

### 14.1 Overlays

**Modal** (`Modal`)
- Propiedades: Size (Sm 400 · Md 560 · Lg 720 px), Type (Default, Destructive), Show close (booleano), Title, Body (slot), Footer (slot con 1 o 2 botones).
- Estilo: Surface/panel, Border/glass-strong, radio `3xl`, padding `Space/5`, Elevation/3, scrim con Surface/overlay. Ancho máximo 100 % menos 2 × `Space/4` en móvil; en móvil sube desde abajo (sheet).
- Comportamiento: abre en 200 ms con easing out. Foco atrapado dentro, vuelve al disparador al cerrar, se cierra con Esc y con clic en el scrim (no en Destructive).
- Accesibilidad: `role="dialog"`, `aria-modal="true"`, título enlazado con `aria-labelledby`. La acción principal va a la derecha; en Destructive usa el botón Error.

**Drawer** (`Drawer`)
- Propiedades: Side (Right, Left), Size (Sm 360 · Md 480), Show close, Title, Body, Footer.
- Estilo: igual que Modal pero flotante: a altura completa menos `Space/2` por lado, con radio `3xl` en las cuatro esquinas. En móvil ocupa 100 % del ancho.

**Tooltip** (`Tooltip`)
- Propiedades: Placement (Top, Bottom, Left, Right), Label. Ancho máximo 240 px.
- Estilo: Surface/inverse, Text/inverse/body con Label/sm, radio `md`, padding `Space/1` por `Space/2`. Contraste texto/fondo 15.48:1.
- Comportamiento: aparece tras 300 ms de hover y al recibir foco; desaparece con Esc. Nunca contiene acciones ni información imprescindible.

**Popover** (`Popover`)
- Propiedades: Placement (Top, Bottom, Left, Right), Show arrow, Content (slot).
- Estilo: Surface/default, Border/default-subtle, radio `xl`, padding `Space/4`, Elevation/2. Ancho mínimo 240 px.
- Comportamiento: se abre al hacer clic (no al pasar el ratón), se cierra con Esc o clic fuera; admite contenido interactivo.

### 14.2 Contenido y datos

**Card** (`Card`)
- Propiedades: Type (Default, Outlined, Interactive), Status (Default, Hover, Focus, Disabled; solo en Interactive), Show media, Show footer. Slots: Media, Header, Body, Footer.
- Estilo: Default usa Surface/default sin borde; Outlined usa Surface/page con Border/default-subtle; ambas con radio `xl` y padding `Space/5`. Interactive hace hover con Surface/default-hover y muestra el anillo de foco.
- Regla: una tarjeta interactiva es un único elemento clicable (un enlace o botón), nunca contiene otro control clicable.

**Accordion** (`Accordion`, `.Accordion item`)
- Propiedades del ítem: State (Collapsed, Expanded), Status (Default, Hover, Focus, Disabled), Title, Content (slot).
- Estilo: separadores con Border/default-subtle, cabecera con Label/md, chevron de `Icon size/md` que gira 180° en 200 ms.
- Accesibilidad: la cabecera es un botón con `aria-expanded` y `aria-controls`.

**Pagination** (`Pagination`)
- Propiedades: Type (Numbered, Compact), Current page. Usa `Button Icon` para anterior y siguiente y un ítem de página con Status (Default, Hover, Focus, Current, Disabled).
- Estilo: el ítem actual usa Surface/primary/default-subtle y Border/primary/default. En móvil se usa Compact ("2 de 12").
- Accesibilidad: `nav` con `aria-label="Paginación"`, página actual con `aria-current="page"`.

**Empty state** (`EmptyState`)
- Propiedades: Size (Sm, Md), Show icon, Show action, Title, Body. Slot de icono o ilustración.
- Estilo: centrado, título con H6, texto con Body/md en Text/default/caption, un único botón principal. Ancho máximo del texto 45 caracteres.
- Regla: el texto explica qué falta y cómo crearlo; no culpa a la persona.

**Skeleton** (`Skeleton`)
- Propiedades: Shape (Text, Circle, Rectangle), Width, Height.
- Estilo: Surface/default con pulso hasta Surface/default-hover, entre 1,2 y 1,6 s, `Opacity/skeleton`. Con `prefers-reduced-motion` queda estático.
- Regla: el skeleton reproduce la forma del contenido final; se usa solo si la carga supera los 300 ms.

**Divider** (`Divider`)
- Propiedades: Orientation (Horizontal, Vertical), Inset (Booleano, sangra `Space/4`).
- Estilo: 1 px de Border/default-subtle. Decorativo: `role="separator"` solo si separa regiones con sentido.

### 14.3 Alertas y estado

**Alert** (`Alert`), mensaje persistente dentro de la página
- Propiedades: Status (Information, Success, Warning, Error), Show close, Show action, Title, Body.
- Estilo: Surface/*/default-subtle como fondo, Border/*/default-subtle como borde, radio `lg`, padding `Space/4`. Icono con Icon/*/on-subtle (12.4); título con Text/default/heading y cuerpo con Text/default/body. Un icono distinto por estado (información, check, triángulo, círculo con exclamación): el estado nunca se comunica solo por color.
- Contraste calculado sobre el fondo subtle (paso 800):

| Status | Icono | Fondo subtle | Icono sobre fondo | Cuerpo sobre fondo | Título sobre fondo |
|---|---|---|---|---|---|
| Information | #3f8aee | #062c5e | 3.98:1 | 8.52:1 | 10.93:1 |
| Success | #8fdb60 | #2e5417 | 5.2:1 | 5.44:1 | 6.98:1 |
| Warning | #e6b558 | #5a4112 | 5.05:1 | 5.93:1 | 7.6:1 |
| Error | #d86969 | #521b1b | 4.01:1 | 8.51:1 | 10.92:1 |


- Accesibilidad: `role="status"` por defecto; Error usa `role="alert"`.

**Status indicator** (`StatusIndicator`), estado de un elemento en listas y cabeceras
- Propiedades: Status (Neutral, Success, Warning, Error, Information), Size (Sm 8 px, Md 10 px), Show label, Pulse (booleano, solo Success y Error).
- Estilo: punto de color más etiqueta con Label/md. **La etiqueta es obligatoria** salvo cuando hay otro texto adyacente que diga lo mismo. Colores del punto, paso 400 de cada familia (mínimo 3:1 como elemento gráfico, sobre la página y sobre tarjeta):

| Status | Color del punto | Sobre Surface/page | Sobre Surface/default |
|---|---|---|---|
| Success | #8fdb60 | 10.4:1 | 7.53:1 |
| Warning | #e6b558 | 9.27:1 | 6.71:1 |
| Error | #d86969 | 5.13:1 | 3.71:1 |
| Information | #3f8aee | 5.07:1 | 3.67:1 |
| Neutral | #9b989f | 6.16:1 | 4.46:1 |


- Con `prefers-reduced-motion` el pulso se desactiva.

**Toast** (`Toast`), evolución del actual Snackbar
- Propiedades: Status (Neutral, Success, Warning, Error, Information), Show action, Closeable, Show progress, Title, Body.
- Estilo: Surface/default y Elevation/3 (Neutral usa Surface/inverse). Icono por estado como en Alert. Posición: abajo al centro en móvil, abajo a la derecha en desktop. Máximo 3 apilados.
- Comportamiento: se cierra solo a los 5 s (8 s si lleva acción); se pausa al hacer hover o recibir foco. Los errores que requieren acción no se cierran solos y deberían ser Alert.
- Accesibilidad: `aria-live="polite"`; Error `assertive`.

### 14.4 Visualización de datos

**Paleta de series** (6 colores, en este orden):

| Token | Origen | Hex | Sobre Surface/page | Sobre Surface/default |
|---|---|---|---|---|
| Chart/series-1 | Teal 400 | #65d7bd | 10.02:1 | 7.25:1 |
| Chart/series-2 | Amber 400 | #e6b558 | 9.27:1 | 6.71:1 |
| Chart/series-3 | Blue 400 | #3f8aee | 5.07:1 | 3.67:1 |
| Chart/series-4 | Purple 400 | #8666e8 | 4.24:1 | 3.07:1 |
| Chart/series-5 | Red 400 | #d86969 | 5.13:1 | 3.71:1 |
| Chart/series-6 | Neutral 400 | #9b989f | 6.16:1 | 4.46:1 |


Orden pensado para que las dos primeras series se distingan también con daltonismo (Teal y Amber). Todas superan 3:1 como elemento gráfico. Se asignan siempre en orden, nunca por significado: el color de estado (verde, rojo) se reserva para estado, no para series.

**Reglas de gráfica**
- Máximo 6 series. Si hay más, agrupar en "Otros" o filtrar.
- Diferenciar también por forma o etiqueta directa, no solo por color: marcadores distintos en líneas, etiqueta al final de cada línea o patrón de rayas en barras.
- Rejilla con `Chart/grid` (1 px, solo horizontal salvo en dispersión). Ejes con `Chart/axis` y Body/Caption 12/16. Cifras con `tabular-nums`.
- El área de una serie usa su color al 16 % de opacidad con una línea al 100 %.
- Barras empiezan siempre en cero. No usar efectos 3D ni degradados: los degradados de la sección 18 son para superficies y controles, no para datos.
- Toda gráfica lleva título, resumen en texto (`aria-label` o `figcaption`) y acceso a los datos en tabla.
- Tooltips de datos con el componente Popover en modo informativo.

**Legend item** (`.Legend item`, `Legend`)
- Propiedades: Status (Default, Hover, Disabled; Disabled = serie oculta), Series (1 a 6), Label, Show value.
- Estilo: marcador de 10 px con el color de la serie, etiqueta con Label/md. Clicable para ocultar o mostrar la serie.

**Metric card** (`MetricCard`)
- Propiedades: Label, Value, Show delta, Intent (Positive, Negative, Neutral), Trend (Up, Down, Flat), Show sparkline, Period.
- Estilo: basado en Card. Label con Label/md en Text/default/caption, Value con Numeric/lg en Text/default/heading. La variación muestra flecha y signo además del color (por ejemplo "+4,2 %"), y el color depende de **Intent**, no de la dirección: que algo suba puede ser bueno o malo. Positive usa Text/success/default, Negative Text/error/default y Neutral Text/default/caption. Al ir sobre una tarjeta, Positive necesita el valor corregido de Text/success/default (Success 500, ver 16); con el actual (Success 600) da 4,29:1 y no llega a 4,5:1.
- Regla: el sparkline es decorativo y no lleva eje; los datos exactos están en el valor y en el texto accesible.

**Estilos de gráfica**: Line, Bar (vertical y horizontal), Area, Donut (máximo 5 segmentos, con el total en el centro). Cada uno se entrega como plantilla con la rejilla, los ejes y la leyenda ya colocados.

## 15. Cambios a componentes existentes (Especificado, sin crear en Figma)

| Componente | Cambio |
|---|---|
| Button | Añadir eje Size (Sm 32, Md 40, Lg 48 de alto) y Type Destructive (Surface/error/default; texto Text/error/on-color) |
| Button Icon | Mismo eje Size. En código exige `aria-label` |
| Checkbox | Añadir Type Indeterminate |
| Badge | Añadir Status Warning; mantener Default, Error, Success, Information |
| Field | Añadir Type Success y Warning; separar el componente de área de texto como Field/Textarea |
| Snackbar | Sustituir por Toast (14.3) y retirar el nombre antiguo |
| Menu y Dropdown | Aplicar Elevation/2 y Surface/default-hover en el ítem bajo el cursor |
| Todos | Enlazar padding y gap a Space/*, radios a Border radius/*, y rellenar la descripción |


## 16. Hoja de ruta

**Aplicado en Figma**
- Mapped corregido: hovers aclaran, superficies subtle unificadas (800/700), tokens `on-color` oscuros, texto e iconos de Information y Error en paso 400, jerarquía de iconos corregida (68 tokens).
- Nombres de modo: Brand y Alias = Value, Mapped = Dark.

**Especificado en este documento, sin crear en Figma**
0. **Corregir contraste en tarjetas (prioridad alta):** `Text/success/default` a Success 500, `Text/warning/default` a Warning 500, `Text/information/default` a Information 300. Sus hover pasan a Success 400, Warning 400 e Information 200 (siguen siendo más claros).
Secciones 12 (tokens nuevos), 13 (estilos), 14 (componentes nuevos) y 15 (cambios a existentes), más estas correcciones de los tokens actuales:
1. Responsive con un modo (Desktop): interlineados H4 48, H5 40, H6 32; `Spacing/*` pasa a `Section spacing/*`.
2. Nombres en inglés: Turquesa a Teal; `.Swicth-item` a `.Switch-item`; carrousel a carousel; Title Case en valores de variante; propiedades `Icon right2` e `Icon2`; Weight Thin a Light; Field duplicado.
3. Orden del archivo: "Page 1" (287 nodos), "Page 4", "references" y elementos sueltos en Components.

**Propuesto, a validar**
- Lenguaje visual de cristal y luz (18): ya en código; falta crear sus tokens, efectos y componentes en Figma.
- Interlineado 1,5 en cuerpo (13.1) y la paleta de series (14.4).
- Tema claro: requiere un plan de Figma con más modos, o una colección separada.

**Fuera de alcance de esta revisión:** las pantallas de "Page 1" y "Page 4" no se han auditado.

**Cómo aplicarlo en Figma:** crear primero los tokens (12), luego los estilos (13), después los cambios a existentes (15) y por último los componentes nuevos (14), en este orden de dependencia.

## 17. Convención de nombres para código (Propuesto)

Los tokens de Figma no tienen aún sintaxis de código definida. Propuesta de variable CSS: `--{categoría}-{rol}-{estado}`, en minúsculas y con guiones. Ejemplos: `Surface/primary/default-hover` es `--surface-primary-default-hover`; `Text/default/body` es `--text-default-body`; `Border/error/focus` es `--border-error-focus`; `Space/4` es `--space-4`; `Chart/series-1` es `--chart-series-1`. Los componentes se nombran igual que en Figma, en PascalCase (`Button`, `FieldTextarea`).

## 18. Cristal y luz (En código, sin crear en Figma)

Rediseño del 3 de diciembre de 2026. **La paleta y la tipografía no cambian**: todos los tokens de esta sección son mezclas de los pasos de 3.1 con transparencia, y la familia sigue siendo Inter con la escala de 4.

La idea: la interfaz son láminas de cristal oscuro y detrás hay una luz. Esa luz es el logo de Vigía ampliado hasta que solo se ven los haces que salen entre sus flechas. Mientras algo necesita a alguien, una parte de la luz se vuelve roja.

### 18.1 Superficies

| Token | Definición | Uso |
|---|---|---|
| Surface/glass · -hover | Neutral 800 y 700 mezclados con 900, al 66 % y 78 % | Paneles, tarjetas, menú principal |
| Surface/tile · -hover | Neutral 600 al 14 % y 17 % | Piezas dentro de un panel: casillas, eventos, botón secundario |
| Surface/well | Neutral 950 al 60 % | Campos y panel lateral: hundidos |
| Surface/float | Neutral 800 al 95 %, sin desenfoque | Menús desplegables, avisos, barra inferior |
| Surface/panel | Neutral 900 al 88 %, sin desenfoque | Modales y drawers |
| Surface/{primary,error,warning,information}/tint | El color al 7 %, 16 %, 13 % y 15 % | Fondo del icono de estado, día elegido |
| Border/glass · -strong | Neutral 50 al 10 % y 22 % | Separadores dentro de un panel, filo de botones outline y de lo que flota (menús, modales, avisos). Las tarjetas no llevan borde. Decorativo: no vale como único borde de un campo |

Reglas:
- Orden fijo: fondo, cristal, pieza o hundido. No se pone cristal dentro de cristal.
- Un campo siempre es `Surface/well` con `Border/default`: el borde se mide contra el interior del campo.
- `Gradient/glass` (reflejo del 4 % desde la esquina superior izquierda) va encima de cristal y de piezas, nunca sobre un hundido.

### 18.2 Degradados y patrones

| Token | Dónde | Regla |
|---|---|---|
| Gradient/primary · -hover | Acción principal y disco del menú activo | Uno por zona de la pantalla |
| Gradient/today | Día de hoy en el calendario | Solo ahí. En px, para que el texto caiga siempre en la parte oscura |
| Gradient/urgent | Aviso de algo que no carga | Solo si hay alguien esperando respuesta |
| Pattern/hatch | Días de otro mes, días sin vigilar y huecos vacíos | Significa "aquí no hay datos". No es decoración |

### 18.3 Fondo (`Ambient`)

- Componente `Ambient`: luz abajo a la derecha (Light/primary, 27 %), otra tenue arriba a la izquierda (Light/primary-soft, 32 %), haces del logo (Light/beam, 6 %). La trama de puntos se quitó el 4 de diciembre: no decía nada que el logo no dijera ya.
- `alert`: suma Light/error (40 %) arriba. Aparece en 1,2 s; sin transición con `prefers-reduced-motion`. Es un refuerzo: el aviso con texto e icono siempre está.
- Va una sola vez por pantalla, detrás de todo, y no recibe el puntero.
- Para subir la luz hay que volver a medir 18.5. El texto directo sobre el fondo se limita a heading, body, caption y primary.

### 18.4 Elevación

| Nivel | Superficie | Borde | Efecto | Para |
|---|---|---|---|---|
| 0 | Ambient | - | - | Fondo |
| 1 | Surface/glass | Ninguno | Ninguno: el cristal se separa del fondo por su tono | Paneles, tarjetas, menú |
| 2 | Surface/float | Border/glass-strong | Elevation/2 | Menús y popovers |
| 3 | Surface/panel | Border/glass-strong | Elevation/3 | Modales, drawers, toasts |

Glow/primary es el halo del botón principal y de nada más: hay uno por pantalla. Glow/error se quitó.

Desenfoque: solo `Blur/scrim` (6 px), detrás de un modal o un drawer, para separar lo que se puede tocar de lo que no. Las superficies flotantes ya son casi opacas y no lo necesitan.

Con `prefers-reduced-transparency` todas las superficies pasan a su color sólido y se quita el desenfoque.

### 18.5 Contraste medido

Medido sobre capturas reales, en el punto más claro de la pantalla (esquina inferior derecha, 1440 × 900) y con el reflejo del cristal incluido. Es el peor caso.

| Fondo | caption | primary | warning | Icon/error | Icon/information | Icon/body |
|---|---|---|---|---|---|---|
| Ambient | 4,97 | 5,24 | 4,66 | 3,06 | 3,03 | 3,67 |
| Surface/glass | 6,37 | 6,72 | 5,98 | 3,92 | 3,88 | 4,71 |
| Surface/glass-hover | 6,16 | 6,50 | 5,78 | 3,79 | 3,75 | 4,55 |
| Surface/tile | 5,66 | 5,97 | 5,31 | 3,48 | 3,44 | 4,18 |
| Surface/tile-hover | 5,47 | 5,77 | 5,14 | 3,37 | 3,33 | 4,05 |
| Surface/primary/tint | 5,58 | 5,88 | 5,23 | 3,43 | 3,39 | 4,12 |
| Surface/well | 8,25 | 8,70 | 7,74 | 5,07 | 5,02 | 6,10 |

Border/default sobre Surface/well: 4,35:1. Sobre la luz roja de arriba, caption da 7,68:1. `Text/default/placeholder` (entre 3,67 y 4,71 fuera de un hundido) solo se usa dentro de un campo.

### 18.6 Componentes

**Calendar** (`Calendar`, sustituye al calendario semanal)
- Propiedades: View (Week por defecto, Month), día elegido, filtros por tipo.
- Casilla: botón con Surface/tile y radio `2xl`. Estados: Default, Hover, Focus, Today (Gradient/today y la palabra "Today"), Selected (borde discontinuo y `aria-pressed`), Outside (Pattern/hatch). Cada evento lleva icono y palabra; en móvil solo el icono, y los nombres están en el panel.
- Panel del día: Surface/well, tramos por hora, eventos con barra de color, icono, dirección, estado en palabras y personas. La barra es discontinua si se renueva solo. La leyenda cierra el panel.
- Teclado: una sola parada de tabulación. Flechas mueven un día o una semana, Inicio y Fin van a los extremos de la semana, RePág y AvPág cambian de mes.
- Con 900 px o menos de ancho el panel pasa debajo.

**Uptime card** (`UptimeCard`, de Kokonut UI, licencia MIT; sustituye a las barras de 30 días y al Gauge)
- Se añadió con `npx shadcn@latest add https://kokonutui.com/r/uptime-card.json`. Vive en `src/components/kokonutui`. Sus clases de Tailwind se cambiaron por `uptime-card.css`, que solo usa tokens. Si se vuelve a ejecutar el comando, hay que rechazar la sobrescritura.
- Una barra por día, 90 días. Dashboard: una sola fila con todas las webs, dentro del panel "Websites" y encima de la lista (`bare`, sin tarjeta propia). Página de una web: su fila, en su propia tarjeta.
- El estado va en la altura además del color: cargó bien (68 %, Icon/success), dejó de cargar (100 %, Icon/error), falsa alarma (40 %, Icon/warning), sin vigilar (4 px, Border/default). La leyenda es obligatoria.
- Al pasar por un día, las barras cercanas se ensanchan y el resto baja al 55 % de opacidad. Al pulsar, se abre lo que pasó ese día, paso a paso, en Surface/well.
- Teclado: `role="slider"`, flechas, Inicio y Fin para moverse, Intro para abrir, Esc para cerrar. Con `prefers-reduced-motion` el ancho cambia sin animación.
- El porcentaje se redondea hacia abajo: 100 % solo si nunca dejó de cargar. Las falsas alarmas no restan.

**Main menu**: lámina de cristal a sangre, de arriba abajo y pegada al borde izquierdo, sin borde ni esquinas (272 px; 104 px en tablet). Es el marco de la app, no una tarjeta. Cada opción es un disco con icono; el activo usa Gradient/primary. En móvil es una barra a sangre abajo, con el margen de seguridad del dispositivo. El panel lateral de la configuración inicial sigue la misma regla.

**Tarjetas** (Widget, Calendar, aviso urgente, diagnóstico, listas de alertas, cada cliente en el listado de webs, paneles de ajustes): sin borde exterior; dentro solo quedan las líneas entre filas. Sin ni Elevation/1. Se separan del fondo por Surface/glass y el radio `3xl`. Los eventos del calendario solo muestran borde al pasar el cursor, en el color de su tipo.

**Tab bar y Button group**: carril Surface/well con píldoras; la elegida, Surface/inverse.

**Button outline**: Surface/tile con Border/glass-strong. El borde es decorativo: lo que identifica el botón es su texto.

**Status indicator**: punto de color sin halo y etiqueta obligatoria. El punto solo marca un estado real.

**Button destructive-quiet**: borde Border/error y texto Text/error, sin relleno. Inicia una acción que borra algo ("Stop watching this website"); el botón rojo relleno se reserva para confirmarla en el modal. Borde 3,81:1 contra el fondo, texto 9,83:1.

**Diagnosis panel**: icono de estetoscopio (es un diagnóstico) en vez de destellos. Sin etiqueta "AI diagnosis": el pie dice "Worked out automatically", y la certeza ("Likely, not certain") va en texto, no en una cápsula.

## 19. Decisiones con motivo (antislop, 4 de diciembre de 2026)

Lectura: app de vigilancia de webs para agencias de marketing, gente no técnica, en un estilo de cristal oscuro con la luz del logo. Diales: ENERGY 2 / RHYTHM 2 / MOTION 2.

| Decisión | Motivo |
|---|---|
| Tema oscuro, sin selector | Lo eligió el producto en sus referencias. Es una pantalla que se deja abierta todo el día, y la luz roja de "algo no carga" se ve mejor sobre oscuro |
| Inter | Es la tipografía de la marca desde el design system de Figma. Cifras tabulares para horas y porcentajes |
| Teal como único acento | Es el color de la marca. Va en la acción principal, el día de hoy y el menú activo; el resto es neutro o color de estado |
| Luz del logo detrás | Es el motivo de identidad: las flechas de Vigía ampliadas. Sustituye a cualquier trama o rejilla |
| Cristal en paneles | Deja pasar la luz del logo; por eso no hay desenfoque en ellos |
| Píldora en lo que se pulsa, 16 px en campos, 24 px en paneles | La forma dice qué es cada cosa: botón, campo o contenedor |
| Lucide | Lo trae la tarjeta de Kokonut (shadcn); su trazo fino va con el peso de Inter. Cada icono nombra lo que representa |
| Un solo brillo por pantalla | Marca la acción principal y nada más |
| Baliza del aviso urgente | Llama dos veces al aparecer (4,8 s) y se para. Nada se mueve más de 5 s sin control |
| Flechas solo para moverse | Volver a "Websites" y los pasos de la configuración (atrás y adelante). Ningún otro botón lleva flecha |
| Barras de color en el calendario | Son la leyenda de urgencia, siempre con icono y palabra al lado |
| Fotos de las personas de ejemplo | Las pidió el producto (fotos de prueba de randomuser.me) |
