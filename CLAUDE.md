## Design system

La UI de Vigía usa el design system documentado en `docs/design.md`.
Los tokens están en `src/styles/vigia-tokens.css`.

Reglas:
- Usa siempre variables de la capa Mapped (`--surface-*`, `--text-*`, `--icon-*`,
  `--border-*`). Nunca hex, ni `--teal-*` ni `--primary-*` en un componente.
- Espaciado, radios y tamaños salen de `--space-*`, `--radius-*`,
  `--icon-size-*`, `--control-height-*`.
- Todo control interactivo tiene default, hover, focus (anillo de 2 px con
  `--border-*-focus`) y disabled.
- El estado nunca se comunica solo con color: añade icono, forma o texto.
- Contraste mínimo: 4,5:1 en texto, 3:1 en iconos y bordes de control.
- Antes de crear un componente nuevo, mira `docs/design.md` sección 14:
  puede que ya esté especificado.
