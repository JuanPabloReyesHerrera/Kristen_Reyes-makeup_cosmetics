# Chat DATA

Base técnica: esquema Drizzle y clientes, mappers, tipos de dominio, clientes Supabase, componentes shadcn y config de la marca.

Se abre desde `src/shared/`: `claude -n DATA` la primera vez y `claude --resume DATA` después (o la tarea de VS Code «DATA · Retomar»).

@DATA.md

## Reglas de la sesión
- **Alcance:** `src/shared/`, `drizzle.config.ts`, `drizzle/` y los scripts y dependencias de `package.json`. Fuera de ahí solo se lee. Si hace falta un cambio en otra carpeta, se escribe en el Informe para el orquestador.
- **Módulo copiable:** las otras features se usan solo por su `index.ts`. Lo propio de la marca (nombre, teléfono, handles) entra por `@/shared/config` o por props, nunca escrito a mano dentro del módulo (regla 2b).
- **API pública:** todo lo que otros usan sale por `index.ts`. Si cambia, actualiza el Contrato en `DATA.md`.
- **Datos detrás de un contrato:** `<X>Repository` con proveedor `simulated` y `supabase` en `providers/<proveedor>/`. Solo `providers/supabase/` conoce Drizzle/Supabase. Las pruebas usan `simulated`.
- **No hace:** commits, despliegues, escrituras en la base de producción, borrados reales de datos.
- **Decisiones de producto** (qué hace, cómo se ve, textos, datos de Kristen): no se toman aquí; se escriben como pregunta en el Informe.
- Mantén `DATA.md` al día: casillas, Informe para el orquestador y Registro de cambios.
- Todo comando que instale, compile o pruebe empieza con el **bloque de cachés** del `CLAUDE.md` de la raíz (límite de carpeta).
- **`check` obligatorio** antes de dar algo por terminado: `pnpm check` desde la raíz, sin errores nuevos en tu carpeta.
- Ediciones quirúrgicas, implementación más simple primero, componentes pequeños y presentacionales antes que la lógica.

## Comandos
```bash
# bloque de cachés del CLAUDE.md de la raíz, luego:
cd "$R" && pnpm check          # tipos + lint
cd "$R" && pnpm dev -p 3100    # http://localhost:3100
```
