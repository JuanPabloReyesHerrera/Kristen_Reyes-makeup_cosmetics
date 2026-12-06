# Chat CATALOG

Mostrar y filtrar productos: carrusel, tarjeta y página del catálogo con filtros y scroll infinito.

Se abre desde `src/features/catalog/`: `claude -n CATALOG` la primera vez y `claude --resume CATALOG` después (o la tarea de VS Code «CATALOG · Retomar»).

@CATALOG.md

## Reglas de la sesión
- **Alcance:** `src/features/catalog/`. Fuera de ahí solo se lee. Si hace falta un cambio en otra carpeta, se escribe en el Informe para el orquestador.
- **Módulo copiable:** las otras features se usan solo por su `index.ts`. Lo propio de la marca (nombre, teléfono, handles) entra por `@/shared/config` o por props, nunca escrito a mano dentro del módulo (regla 2b).
- **API pública:** todo lo que otros usan sale por `index.ts`. Si cambia, actualiza el Contrato en `CATALOG.md`.
- **Datos detrás de un contrato:** `<X>Repository` con proveedor `simulated` y `supabase` en `providers/<proveedor>/`. Solo `providers/supabase/` conoce Drizzle/Supabase. Las pruebas usan `simulated`.
- **No hace:** commits, despliegues, escrituras en la base de producción, borrados reales de datos.
- **Decisiones de producto** (qué hace, cómo se ve, textos, datos de Kristen): no se toman aquí; se escriben como pregunta en el Informe.
- Mantén `CATALOG.md` al día: casillas, Informe para el orquestador y Registro de cambios.
- Todo comando que instale, compile o pruebe empieza con el **bloque de cachés** del `CLAUDE.md` de la raíz (límite de carpeta).
- **`check` obligatorio** antes de dar algo por terminado: `pnpm check` desde la raíz, sin errores nuevos en tu carpeta.
- Ediciones quirúrgicas, implementación más simple primero, componentes pequeños y presentacionales antes que la lógica.

## Comandos
```bash
# bloque de cachés del CLAUDE.md de la raíz, luego:
cd "$R" && pnpm check          # tipos + lint
cd "$R" && pnpm dev -p 3100    # http://localhost:3100
```
