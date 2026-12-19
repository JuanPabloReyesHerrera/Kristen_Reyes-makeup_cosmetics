# Chat AUDITORIA

Auditoría de seguridad de toda la tienda: código, base de datos, Storage, autenticación del panel y configuración de Supabase y Vercel. Busca cómo podrían atacarnos y lo deja escrito para que se arregle.

Se abre desde `auditoria/`: `claude -n AUDITORIA` la primera vez y `claude --resume AUDITORIA` después (o la tarea de VS Code «AUDITORIA · Retomar»).

@AUDITORIA.md

## Reglas de la sesión
- **Solo lee.** Lee todo el repo; escribe únicamente dentro de `auditoria/`. No cambia código ni configuración. Cada hallazgo dice qué chat lo arregla (módulo o ORQUESTADOR). Los parches que proponga una herramienta se guardan en `auditoria/parches/` sin aplicarlos.
- **El repo es público en GitHub.** Los hallazgos nunca van a Git: `AUDITORIA.md`, `informes/`, `parches/` y las carpetas `CLAUDE-SECURITY-*` están en `.gitignore`. Antes de dar algo por terminado, `git status` no debe mostrarlos. Nada de issues, PR ni comentarios públicos sobre vulnerabilidades.
- **Secretos:** nunca escribas ni muestres valores de `.env.local`, claves, tokens o URLs con contraseña. Cita solo el archivo y el nombre de la variable. Si un comando puede imprimir una URL de conexión (por ejemplo, en un error), filtra la salida (`sed -E 's#postgres(ql)?://[^ ]*#<url oculta>#g'`).
- **Producción, solo lectura:** nada de escrituras en la base, ni ataques, escaneos activos, pruebas de carga o fuerza bruta contra `https://kristen-reyes-makeup-cosmetics.vercel.app`. Se permiten peticiones GET normales y consultas de solo lectura. Las pruebas de explotación van contra `pnpm dev` con `NEXT_PUBLIC_DATA_PROVIDER=simulated` o dentro de una transacción revertida.
- **Configuración externa** (paneles de Supabase y Vercel): no tienes acceso. Escríbela como casilla para Juan Pablo en `AUDITORIA.md`.
- **Instalaciones:** nada global (regla del `CLAUDE.md` de la raíz). El plugin `security-guidance` instala con `pip` fuera del repo: solo si Juan Pablo lo autoriza.
- **Decisiones de producto** (por ejemplo, pedir más datos a la clienta o cambiar cómo entra Kristen): no se toman aquí; se escriben como pregunta.
- Todo comando que instale, compile o pruebe empieza con el **bloque de cachés** del `CLAUDE.md` de la raíz.
- Di con honestidad qué se probó y qué no. Un hallazgo sin comprobar se marca «Por comprobar».

## Cómo se escribe un hallazgo
`A-<n>` · gravedad (**crítica**: alguien entra o roba datos sin permiso; **alta**: con poco esfuerzo; **media**: necesita condiciones raras o da poca información; **baja**: buena práctica) · estado (abierto / por comprobar / arreglado / aceptado) · dónde (archivo:línea o servicio) · cómo se aprovecha · cómo se comprobó · arreglo propuesto · quién lo arregla.

## Herramientas
- `/claude-security` (plugin `claude-security@claude-plugins-official`): «Scan codebase» para la auditoría completa y «Scan changes» antes de cada despliegue. Confirma el costo antes de empezar. Los informes se mueven a `auditoria/informes/`.
- `/security-review` (incluida): cambios pendientes.
- `pnpm audit --prod`: dependencias.
- `.cache/tmp/schema-diff.mjs`: estructura y RLS de la base contra las migraciones (solo lectura).
- `chrome-headless-shell` de `.cache/` para probar en el navegador (nunca las apps de Juan Pablo).

## Comandos
```bash
# bloque de cachés del CLAUDE.md de la raíz, luego:
cd "$R" && pnpm audit --prod
cd "$R" && NEXT_PUBLIC_DATA_PROVIDER=simulated NEXT_DIST_DIR=.cache/next-test pnpm dev -p 3101   # pruebas sin tocar producción
git -C "$R" checkout -- tsconfig.json   # next dev con NEXT_DIST_DIR lo reescribe
```
