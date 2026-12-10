Vigia - app · Figma · 2 de diciembre de 2026

# Vigía Design System

Tokens, tipografía y componentes del sistema, tal como están en tu archivo tras la auditoría. Fondo oscuro, un solo acento (Teal) y colores de estado.

[Color](#color)[Contraste](#contraste)[Tipografía](#tipografia)[Espaciado y radios](#espacio)[Componentes](#componentes)[Estado de la revisión](#estado)

**Cómo leer esta página.** Colores, escalas, tipografía y contrastes salen de las variables reales del archivo (con las correcciones ya aplicadas en Mapped). Los componentes son una representación orientativa construida con esos tokens: no he podido ver tus componentes en Figma, así que formas, alturas y radios pueden diferir de los tuyos.

## Color

Brand es la capa de paletas (11 pasos por familia, 950 a 50). Alias les da significado y Mapped los convierte en tokens de uso. Los componentes solo consumen Mapped.

### Teal · Primary

- **950**#061411
- **900**#0d2922
- **800**#195245
- **700**#267b67
- **600**#32a48a
- **500**#3fcdac
- **400**#65d7bd
- **300**#8ce1cd
- **200**#b2ebde
- **100**#d9f5ee
- **50**#ecfaf7

### Neutral · Grey cool

- **950**#0d0d0d
- **900**#1a191b
- **800**#343236
- **700**#4e4c51
- **600**#68656c
- **500**#817e87
- **400**#9b989f
- **300**#b4b2b7
- **200**#cdcbcf
- **100**#e6e5e7
- **50**#f3f3f3

### Green · Success

- **950**#0b1506
- **900**#172a0b
- **800**#2e5417
- **700**#457e22
- **600**#5ca82d
- **500**#73d238
- **400**#8fdb60
- **300**#abe488
- **200**#c7edb0
- **100**#e3f6d7
- **50**#f1fbec

### Red · Error

- **950**#150707
- **900**#290d0d
- **800**#521b1b
- **700**#7c2828
- **600**#a53636
- **500**#ce4343
- **400**#d86969
- **300**#e28e8e
- **200**#ebb4b4
- **100**#f5d9d9
- **50**#fbeded

### Amber · Warning

- **950**#161005
- **900**#2d2009
- **800**#5a4112
- **700**#87611c
- **600**#b38225
- **500**#e0a22e
- **400**#e6b558
- **300**#edc782
- **200**#f3daab
- **100**#f9ecd5
- **50**#fcf6eb

### Blue · Information

- **950**#010b17
- **900**#03162f
- **800**#062c5e
- **700**#09418c
- **600**#0c57bb
- **500**#0f6dea
- **400**#3f8aee
- **300**#6fa7f2
- **200**#9fc5f7
- **100**#cfe2fb
- **50**#e7f1fd

### Superficies

`Surface/page`#1a191b

`Surface/page-secondary`#0d0d0d

`Surface/default`#343236

`Surface/disabled/default`#4e4c51

`Surface/primary/default`#65d7bd

`Surface/primary/default-hover`#8ce1cd

`Surface/primary/default-subtle`#195245

`Surface/error/default`#d86969

`Surface/success/default`#8fdb60

`Surface/warning/default`#e6b558

`Surface/information/default`#3f8aee

### Texto

`Text/default/heading`#e6e5e7

`Text/default/body`#cdcbcf

`Text/default/caption`#b4b2b7

`Text/default/placeholder`#9b989f

`Text/primary/default`#3fcdac

`Text/error/default`#ebb4b4

`Text/success/default`#5ca82d

`Text/warning/default`#b38225

`Text/information/default`#3f8aee

### Bordes

`Border/default`#817e87

`Border/primary/default`#3fcdac

`Border/error/default`#ce4343

`Border/success/default`#73d238

`Border/warning/default`#e0a22e

`Border/information/default`#0f6dea

`Border/disabled/default`#68656c

## Contraste verificado

Fórmula WCAG sobre los valores reales. Texto: 4,5:1. Iconos y bordes de control: 3:1. Antes de la corrección fallaban, entre otros, Text/information (2,6:1), Text/success hover (2,0:1) e Icon/default/heading (1,4:1).

|  | Par de tokens | Ratio | Mínimo |  |
| --- | --- | --- | --- | --- |
| Aa | Text/default/heading sobre Surface/page | 13.95:1 | mín. 4.5:1 | OK |
| Aa | Text/default/body sobre Surface/page | 10.88:1 | mín. 4.5:1 | OK |
| Aa | Text/default/caption sobre Surface/page | 8.34:1 | mín. 4.5:1 | OK |
| Aa | Text/default/placeholder sobre Surface/page | 6.16:1 | mín. 4.5:1 | OK |
| Aa | Text/default/body sobre Surface/default | 7.88:1 | mín. 4.5:1 | OK |
| Aa | Text/default/caption sobre Surface/default | 6.04:1 | mín. 4.5:1 | OK |
| Aa | Text/primary/default sobre Surface/page | 8.79:1 | mín. 4.5:1 | OK |
| Aa | Text/error/default sobre Surface/page | 9.78:1 | mín. 4.5:1 | OK |
| Aa | Text/success/default sobre Surface/page | 5.92:1 | mín. 4.5:1 | OK |
| Aa | Text/warning/default sobre Surface/page | 5.12:1 | mín. 4.5:1 | OK |
| Aa | Text/information/default sobre Surface/page | 5.07:1 | mín. 4.5:1 | OK |
| Aa | Text/primary/on-color sobre Surface/primary/default | 11.11:1 | mín. 4.5:1 | OK |
| Aa | Text/error/on-color sobre Surface/error/default | 5.77:1 | mín. 4.5:1 | OK |
| Aa | Text/success/on-color sobre Surface/success/default | 11.09:1 | mín. 4.5:1 | OK |
| Aa | Text/warning/on-color sobre Surface/warning/default | 10.01:1 | mín. 4.5:1 | OK |
| Aa | Text/information/on-color sobre Surface/information/default | 5.73:1 | mín. 4.5:1 | OK |
| Aa | Text/default/body sobre Surface/primary/default-subtle | 5.59:1 | mín. 4.5:1 | OK |
| Aa | Icon/default/body sobre Surface/page | 6.16:1 | mín. 3:1 | OK |
| Aa | Icon/default/heading sobre Surface/page | 10.88:1 | mín. 3:1 | OK |
| Aa | Icon/error/default sobre Surface/page | 5.13:1 | mín. 3:1 | OK |
| Aa | Icon/information/default sobre Surface/page | 5.07:1 | mín. 3:1 | OK |
| Aa | Border/default sobre Surface/page | 4.39:1 | mín. 3:1 | OK |
| Aa | Border/error/default sobre Surface/page | 3.76:1 | mín. 3:1 | OK |
| Aa | Border/information/default sobre Surface/page | 3.67:1 | mín. 3:1 | OK |
| Aa | Border/primary/default sobre Surface/page | 8.79:1 | mín. 3:1 | OK |
| Aa | Text/disabled/default sobre Surface/disabled (exento WCAG) | 2.98:1 | exento | OK |

## Tipografía

Familia única: Inter, en Regular, Medium y Bold. Escala desktop de la colección Responsive. En H4, H5 y H6 el interlineado actual del archivo es menor o igual que el tamaño y está pendiente de corregir; aquí se muestran ya con el valor corregido.

`H1`76/92 · Bold

Vigía

`H2`60/72 · Bold

Vigía

`H3`48/56 · Bold

Vigía

`H4`40/48 · Boldinterlineado por corregir

Vigía

`H5`32/40 · Boldinterlineado por corregir

Panel de seguimiento

`H6`24/32 · Boldinterlineado por corregir

Panel de seguimiento

`Body/lg`20/24 · Regular

Panel de seguimiento

`Body/md`16/20 · Regular

Texto de interfaz de ejemplo

`Body/sm`12/16 · Regular

Texto de interfaz de ejemplo

`Body/Caption`12/16 · Regular

Texto de interfaz de ejemplo

## Espaciado y radios

Escala numérica de Brand (valores de uso habitual) y radios de Alias.

### Espaciado (px)

`4`

`8`

`12`

`16`

`24`

`32`

`48`

`64`

### Border radius

`xs · 1`

`sm · 2`

`md · 4`

`lg · 8`

`xl · 12`

`round · 512`

## Componentes

Los 43 componentes del archivo, de los que aquí se representan los principales. Interactivos con eje Status: Default, Hover, Focus y Disabled. Pasa el ratón o el teclado por encima para ver los estados reales.

### Button · Type × Status

DefaultHoverFocusDisabled Default Outline Transparent

[Link con color de acento](#componentes)

### Field · Status × Type

NombreTexto de ayuda

Hover

Focus

Correo ***Introduce una dirección de correo válida

Deshabilitado

### Checkbox · Radio · Switch

Sin marcar Marcado Deshabilitado

Opción A Opción B

Desactivado Activado

### Badge · Tag

31258

Sin seleccionarSeleccionado

### Avatar · Size

GO GO GO GO GO GO

### Tab bar

ResumenActividadAjustes

### Progress bar

### Main menu

Dashboard

Elemento de menú

Elemento de menú

### Snackbar

**Cambios guardados**Se actualizó la configuración.

**No se pudo guardar**Revisa los campos marcados e inténtalo de nuevo.

### Table

| Nombre | Estado | Cantidad |
| --- | --- | --- |
| Elemento uno | Activo | 1.248 |
| Elemento dos | Pausado | 312 |
| Elemento tres | Activo | 87 |

## Estado de la revisión

### Aplicado en Figma

- 68 tokens de Mapped corregidos: contraste, hover más claro, superficies subtle 800 y 700, texto sobre color oscuro.
- Jerarquía de iconos: heading, body y caption.
- Modos renombrados: Value, Value y Dark.

### Pendiente

- Interlineados de H4, H5 y H6 y tokens de layout en Responsive (un solo modo).
- Nombres en inglés: Turquesa a Teal, Switch, Carousel, Title Case en variantes.
- Tokens de espaciado de componentes, elevación, foco, opacidad y motion.
- Componentes nuevos: overlays, contenido y datos, alertas y estado, visualización de datos.
- Descripción en los 43 componentes y orden del archivo.

Generado a partir del archivo "Vigia - app". Las reglas completas están en design.md.