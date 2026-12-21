# Guía de uso del Toolpack Superpowers MCP

[English](README.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português (BR)](README.pt-BR.md) | [हिन्दी](README.hi.md)

[![Versión](https://img.shields.io/badge/version-7.1.2-blue.svg)](https://github.com/Poseidoncode/superpowers-mcp)
[![Licencia](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Este documento resume la información y las instrucciones de uso para empaquetar las habilidades (skills) de Superpowers y el sistema de flujos de trabajo autónomos en un servidor **Model Context Protocol (MCP)** independiente, de alto rendimiento y seguro.

---

## 🚀 Cómo instalar y usar

### Entornos y plataformas compatibles

- **Editores de código e IDE con IA**: **Antigravity (AGY)**, **Cursor**, **VSCode** (GitHub Copilot), **VSCode Insiders** (GitHub Copilot), **Devin Desktop**, **Trae**, **Cline**, **Kilo Code**, **Qoder**, **Kiro**, **MiniMax Code Desktop** (configuración manual), **Codex**.
- **Aplicaciones de escritorio y plataformas de agentes IA**: **Claude Desktop**, **Pi Desktop**, **QwenPaw**, **Hermes Desktop**, **Kimi Work**, **Goose**, **OpenClaw**.
- **Plataformas de IA locales y autoalojadas**: **AnythingLLM**, **LibreChat**.

### Funcionalidades MCP incluidas

| Función del protocolo | Elementos / Cantidad | Descripción |
| :--- | :--- | :--- |
| **Tools** | `list_skills`, `read_skill` | Descubre, busca y carga las instrucciones completas y listas de verificación de cada skill bajo demanda. |
| **Prompts** | 9 Native Prompts | `session-start`, `feature-pipeline`, `structured-debug`, `skill-composition`, `sdd-implementer`, `sdd-task-reviewer`, `sdd-re-review`, `builder-check`, `plan-reviewer` |
| **Resources** | 16 Skill URIs + 1 Guide | `skill://superpowers/<skill-name>` además de `guide://superpowers/skill-compositions` |

### Conversar con el agente de IA (uso básico)

Una vez instalado o configurado, tu cliente MCP puede descubrir las herramientas, prompts y recursos de Superpowers. Los prompts MCP los invoca el usuario; selecciónalos desde el menú de MCP Prompts de tu cliente. Después, la carga de skills depende de que el agente siga el prompt seleccionado y llame a `read_skill`.

**Ejemplos básicos de interacción:**
- **Inicializar la disciplina de ingeniería:** «Aplica el prompt `session-start`» (inyecta las reglas y el contexto de Superpowers)
- **Descubrir los skills disponibles:** «Lista todos los skills de superpowers»
- **Cargar un skill atómico:** «Usa `read_skill` para cargar el skill `brainstorming` y ayúdame a explorar los requisitos»

---

## ⚡ Configuración dirigida con un clic

Para empezar a usar Superpowers al instante, sin modificaciones intrusivas en segundo plano, utiliza nuestra herramienta de configuración con un clic, **dirigida y respetuosa con la privacidad**.

> [!NOTE]
> **Ejecútalo desde cualquier directorio**: NO necesitas clonar este repositorio ni navegar a una carpeta específica. Puedes ejecutar estos comandos directamente desde **cualquier directorio** de tu terminal. El instalador apunta automáticamente a los archivos de configuración globales en tu directorio personal (`~`), habilitando Superpowers en todos tus espacios de trabajo al instante.

ChatWise y Cherry Studio requieren importación manual, consulta la [guía de importación de escritorio](docs/desktop-setup.md).

### 1. Elige tu agente / editor de IA (comando dirigido)

Selecciona tu cliente y ejecuta el comando correspondiente en tu terminal:

| Plataforma / Cliente | SO compatibles | Comando de configuración con un clic | Ubicación de la configuración global |
| :--- | :--- | :--- | :--- |
| **LM Studio** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target lmstudio` | `~/.lmstudio/mcp.json` |
| **Roo Code (VS Code Desktop)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target roo` | `.../rooveterinaryinc.roo-cline/settings/mcp_settings.json` |
| **Antigravity (Google DeepMind)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target antigravity` | `~/.gemini/config/mcp_config.json` |
| **Pi Desktop / Pi Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target pi-desktop` | `~/.pi/agent/mcp.json` |
| **Cursor** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cursor` | `~/.cursor/mcp.json` |
| **GitHub Copilot (VS Code)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot` | `Code/User/mcp.json` *(esquema `servers` de VS Code)* |
| **GitHub Copilot (VS Code Insiders)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot-insiders` | `Code - Insiders/User/mcp.json` *(esquema `servers` de VS Code)* |
| **Hermes Desktop / Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target hermes` | `~/.hermes/config.yaml` *(Win: `%LOCALAPPDATA%\hermes`)* |
| **Kimi Work / Kimi Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kimi` | `~/.kimi-code/mcp.json` |
| **Claude Desktop** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target claude` | `Claude/claude_desktop_config.json` |
| **Devin Desktop (antes Windsurf)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target devin` | `~/.config/devin/mcp_config.json` *(o `windsurf`)* |
| **QwenPaw (estación de trabajo personal)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qwenpaw` | `~/.qwenpaw/config.json` *(alias: `copaw`)* |
| **Cline (VS Code / CLI)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cline` | `.../saoudrizwan.claude-dev/settings/cline_mcp_settings.json` |
| **Kilo Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kilo` | `~/.config/kilo/kilo.jsonc` *(esquema nativo `mcp`)* |
| **Qoder** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qoder` | `~/.qoder/settings.json` |
| **Kiro** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kiro` | `~/.kiro/settings/mcp.json` |
| **Trae** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target trae` | `.../Trae/User/mcp.json` *(compatible con Trae CN)* |
| **Codex** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target codex` | `~/.codex/config.toml` *(TOML `[mcp_servers]`)* |
| **OpenClaw** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target openclaw` | `~/.openclaw/openclaw.json` *(JSON5 `mcp.servers`)* |
| **Goose** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target goose` | `~/.config/goose/config.yaml` *(Win: `%APPDATA%\Block\goose\config\config.yaml`)* |

*(Si usas Bun, añade `--bun` para un arranque más rápido, p. ej. `npx -y superpowers-mcp setup --target cursor --bun`)*

---

### 2. Configuración con Curl o PowerShell

- **macOS / Linux (con Curl y objetivo explícito):**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.sh | bash -s -- --target cursor
  ```

- **Windows (con PowerShell y objetivo explícito):**
  ```powershell
  & ([scriptblock]::Create((irm https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.ps1))) -Target cursor
  ```

> [!IMPORTANT]
> **Seguridad**: el servidor MCP no tiene autenticación a nivel de aplicación (modelo de confianza stdio local). Los instaladores por tubería `curl`/`irm` siguen la rama mutable `main`; prefiera clonar el repositorio y ejecutar `./scripts/install.sh` / `.\scripts\install.ps1`, o fije un tag de release. Los directorios `SKILLS_PATH` personalizados se tratan como instrucciones de agente de confianza. Detalles en [`SECURITY.md`](SECURITY.md).

#### Opciones avanzadas:
- `--dry-run`: Muestra los cambios sin escribir en disco.
- `--remove`: Elimina de forma segura la configuración de Superpowers del cliente seleccionado.
- `--backup`: Crea una copia de seguridad `.bak` con marca de tiempo antes de modificar (por defecto: desactivado, cero contaminación).
- `--bun`: Usa `bunx` en lugar de `npx` en la configuración generada.
- `--target <name>`: Nombre explícito del objetivo (se admiten alias, p. ej. `code`, `vscode`, `kimi-code`).

---

## 🛠️ Configuración manual de MCP

Si prefieres configurar manualmente, añade los siguientes ajustes a tu IDE o cliente MCP (p. ej. Cursor, Antigravity, VSCode, AnythingLLM, etc.).

### Método: NPX / BUNX (recomendado)

Es la forma más sencilla, ya que resuelve las rutas automáticamente.

#### Con Bun (más rápido)
```json
{
  "superpowers": {
    "command": "bunx",
    "args": ["superpowers-mcp@7.1.2"]
  }
}
```

#### Con Node/NPM
```json
{
  "superpowers": {
    "command": "npx",
    "args": ["-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

#### Windows (Node/NPM)

Los lanzadores de paquetes de Windows son shims de comandos; usa el envoltorio `cmd.exe` generado por `setup --print-config`.

```json
{
  "superpowers": {
    "command": "cmd.exe",
    "args": ["/d", "/s", "/c", "npx", "-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

Para Bun, ejecuta `--print-config --bun`.

---

## 🔄 Composición de skills y flujos de trabajo

Para tareas de ingeniería complejas, usa estos **lanzadores de flujo de trabajo interactivos**. Inician un proceso guiado por el agente y se detienen en las decisiones de diseño, revisión del plan y finalización de la rama; no se ejecutan en el servidor ni de forma desatendida. Consulta la [`Guía de composición de skills`](docs/skill-compositions.es.md) publicada, también disponible como recurso MCP `guide://superpowers/skill-compositions`.

### 1. Flujo de desarrollo de nuevas funcionalidades
```
brainstorming ➔ writing-plans ➔ using-git-worktrees ➔ subagent-driven-development (TDD) ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **Cómo iniciarlo:** Selecciona `feature-pipeline` en el menú de MCP Prompts de tu cliente e indica `feature_name` y, opcionalmente, `requirements`.
- **Flujo:** Aclara los requisitos (Spec) ➔ espera la aprobación del diseño ➔ crea un plan revisable ➔ espera la aprobación del plan ➔ aísla un worktree ➔ implementa con SDD o la alternativa integrada y TDD ➔ verifica ➔ revisa ➔ pregunta cómo finalizar la rama.
- **Alternativa:** Si el host no dispone de herramientas multiagente, el flujo usa `executing-plans` en lugar de afirmar que despacha subagentes.

### 2. Flujo estructurado de resolución de problemas
```
systematic-debugging ➔ using-git-worktrees ➔ dispatching-parallel-agents ➔ test-driven-development ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **Cómo iniciarlo:** Selecciona `structured-debug` en el menú de MCP Prompts de tu cliente e indica el problema o las pruebas que fallan.
- **Flujo:** Formula hipótesis de causa raíz ➔ aísla worktrees para agentes en paralelo ➔ crea pruebas de reproducción que fallan ➔ aplica la corrección específica ➔ confirma cero regresiones ➔ revisa la corrección ➔ finaliza la rama.

### 3. Guía dinámica de flujos de trabajo
- **Cómo iniciarla:** Selecciona `skill-composition` para obtener un flujo recomendado para refactorización, migración o un código heredado. Estos escenarios no tienen actualmente prompts lanzadores dedicados.
- **Flujo:** Recomienda dinámicamente la composición óptima de varios skills para grandes refactorizaciones, redes de seguridad de migración o incorporación:
  - **Refactorización y migración grandes:** `brainstorming` ➔ `writing-plans (skeleton-first)` ➔ `using-git-worktrees` ➔ `subagent-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`
  - **Red de seguridad para código heredado:** `brainstorming` ➔ `writing-plans` ➔ `test-driven-development (characterization)` ➔ `systematic-debugging` ➔ `verification-before-completion`
  - **Quick Fix (Pipeline 5):** `systematic-debugging` ➔ `test-driven-development` ➔ `verification-before-completion` para un único bug reproducible en un área conocida; solo se recomienda ante una señal explícita de tarea pequeña o rápida.
  - **Recetas por escenario:** variantes más ligeras para hotfixes, rendimiento, respuesta a revisiones, spikes, retomar trabajo, actualizaciones, frontend, datos, infraestructura, correcciones de seguridad, documentación y creación de skills. Lee una sola parte con `guide://superpowers/skill-compositions/<section>` (índice: `guide://superpowers/skill-compositions/index`).


---

## 📋 Resumen de skills compatibles (16 skills principales y escenarios)

Para ayudarte a elegir el skill adecuado, hemos estructurado los 16 skills a lo largo del ciclo de vida del desarrollo de software (SDLC), combinando capacidades principales y escenarios recomendados por la comunidad:

| # | Fase del SDLC | Nombre del skill | Qué hace (propósito y valor principal) | Escenario recomendado |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **🚀 Planificación y diseño** | **`brainstorming`** | **Requisitos y diseño de arquitectura**: Explora opciones y restricciones antes de programar; produce especificaciones de diseño; incluye revisión de IU en el navegador con Visual Companion. | Antes de empezar cualquier funcionalidad nueva o cambio importante; evita saltar directamente al código. |
| 2 | **🚀 Planificación y diseño** | **`writing-plans`** | **Planificación de la implementación**: Descompone las especificaciones en tareas pequeñas y verificables, con skills recomendados y referencias exactas de archivos. | Antes de refactorizaciones multifichero, migraciones complejas o implementaciones grandes. |
| 3 | **💻 Implementación** | **`executing-plans`** | **Ejecución del plan en la sesión**: Ejecuta cada tarea paso a paso en la sesión actual y luego hace una revisión de toda la rama al final. | Ejecución de planes por lotes dentro de la misma sesión sin crear subagentes. |
| 4 | **💻 Implementación** | **`subagent-driven-development`** | **Desarrollo dirigido por subagentes (SDD)**: Despacha subagentes nuevos y aislados por tarea, con revisiones adversariales de doble capa. | Modelo de ejecución recomendado para planes complejos, sin contaminación de contexto. |
| 5 | **💻 Implementación** | **`test-driven-development`** | **Desarrollo guiado por pruebas (TDD)**: Aplica ciclos estrictos de Rojo ➔ Verde ➔ Refactorización para una cobertura sólida. | Al implementar funcionalidades lógicamente difíciles o algoritmos críticos. |
| 6 | **🔍 Depuración** | **`systematic-debugging`** | **Depuración sistemática de causa raíz**: Descompone errores complejos en hipótesis verificables con experimentos de validación. | Ante cualquier error inesperado, fallo de pruebas o bug intermitente. |
| 7 | **🛡️ Calidad y revisión** | **`verification-before-completion`** | **Verificación basada en evidencia**: Exige ejecutar toda la suite de pruebas, el linter y las comprobaciones de tipos. | Antes de afirmar «funciona» o «está listo»; aporta pruebas tangibles de finalización. |
| 8 | **🛡️ Calidad y revisión** | **`requesting-code-review`** | **Inicio de revisiones de código**: Empaqueta diffs e informes para revisiones multidimensionales de arquitectura y calidad. | Antes de fusionar ramas o finalizar tareas, para garantizar la integridad arquitectónica. |
| 9 | **🛡️ Calidad y revisión** | **`receiving-code-review`** | **Gestión de comentarios de revisión**: Evalúa sistemáticamente los comentarios, aplica correcciones y registra las decisiones. | Al abordar hallazgos de revisión de forma sistemática y sin perder contexto. |
| 10 | **🛡️ Calidad y revisión** | **`finishing-a-development-branch`** | **Integración y limpieza de la rama**: Gestiona el PR/merge, limpia los worktrees de Git y elimina ramas temporales. | Cuando pasan todas las verificaciones, para integrar la funcionalidad en la rama principal. |
| 11 | **🌿 Control de versiones** | **`using-git-worktrees`** | **Aislamiento físico con Git**: Crea directorios worktree aislados para funcionalidades o depuración, evitando condiciones de carrera. | Al trabajar en tareas concurrentes o investigaciones paralelas con varios agentes. |
| 12 | **🤖 Agentes avanzados** | **`dispatching-parallel-agents`** | **Orquestación de agentes en paralelo**: Despacha subagentes concurrentes en espacios aislados para investigar varias hipótesis a la vez. | Cuando fallan varias pruebas o se investigan teorías independientes en paralelo. |
| 13 | **🤖 Agentes avanzados** | **`using-superpowers`** | **Fundamentos y disciplina de Superpowers**: Establece la disciplina obligatoria de descubrimiento y carga de skills y las reglas de prioridad. | Se carga automáticamente al iniciar la sesión para imponer los estándares de ingeniería. |
| 14 | **🤖 Agentes avanzados** | **`writing-skills`** | **Creación y mantenimiento de skills**: Guía la creación, prueba y empaquetado de nuevos skills de Superpowers. | Al crear skills personalizados o mejorar las instrucciones existentes. |
| 15 | **🤖 Agentes avanzados** | **`diagnosing-superpowers`** | **Forense de sesiones e informes**: Reconstruye qué falló en una sesión a partir de transcripciones en disco con evidencia citada; prepara paquetes depurados e issues de GitHub. | Cuando una sesión se desvió y necesitas evidencia del porqué, o un informe para los mantenedores. |
| 16 | **🛡️ Calidad y revisión** | **`security-review`** | **Revisión de seguridad**: Mapea los puntos de entrada, ejecuta análisis de dependencias y secretos (incluido el historial de git), verifica cada hallazgo y termina con una declaración de cobertura. Revisa código; no es una prueba de penetración. | Antes de publicar código que maneja autenticación, entradas de usuario o secretos; cuando se pide revisar una app, API o frontend en busca de problemas de seguridad. |

## 🆕 Novedades recientes

### v7.1.2 (última versión)

- **Setup desde un clon nuevo**: `scripts/install.sh` / `install.ps1` incluyen un bundle de setup ya versionado, por lo que no hacen falta dependencias de desarrollo. La configuración generada para el cliente fija `superpowers-mcp@7.1.2` (npx con `--prefer-offline`, o `bunx` con `--bun`); vuelve a ejecutar setup tras actualizar para avanzar la versión fijada.
- **Brainstorming companion más fiable**: un servidor por proyecto por defecto, bloqueo de arranque atómico, una comprobación de actividad que detecta procesos en segundo plano eliminados, una URL `/health` autenticada que no prolonga el tiempo de inactividad y registros más claros para pantallas demasiado grandes.
- **Correcciones del enrutado de escenarios**: `렉` (coreano) y `ラグ` (japonés) ya no coinciden dentro de palabras como 디렉토리 o フラグ, y `stuck` / `hang` / `freeze` solo llevan a Performance Optimization cuando el sujeto es una UI, app o servidor.
- **Caché de skills**: el intervalo de revalidación de 5 s solo se aplica cuando se vigilan todos los directorios de skills; con más de 64 skills se mantiene en 1 s.

### v7.1.1

- **Se requiere Node 20 o superior** (cambio incompatible para las instalaciones): `engines.node` pasa a `>=20` porque Node 18 llegó al fin de su vida útil. La comprobación de engines de npm rechaza Node 18; la CI se ejecuta con Node 20 y 22.
- **Sincronización con upstream obra/superpowers v7.1.0**: creación de worktrees más segura (comprobación de `START_HEAD`, corrección de un problema en zsh que sobrescribía `PATH`), protección de rama en `main`/`master`, limpieza de worktrees bloqueada si hay archivos nunca confirmados, borradores de `diagnosing-superpowers` depurados antes de escribirse, y `review-package`/`task-done` ahora exigen que BASE/HEAD se resuelvan a commits.
- **`brainstorming` reescrito (upstream v7.1.0)**: hace menos preguntas (solo cuando la respuesta cambiaría lo que se construye), mira primero el proyecto y omite el documento de diseño y el plan para un cambio que cabe en un mensaje. **Cambio de comportamiento**: la Planning-Handoff Review anterior y el enrutador de tres caminos desaparecen.
- **Menor coste por sesión**: descripciones más cortas de `list_skills`/`read_skill`, las lecturas completas de skills grandes terminan con una indicación de usar `section="outline"`, y las plantillas de prompt de subagent-driven-development son un 15 % más pequeñas. El pipeline completo de funcionalidades carga ahora unos 89,2 mil caracteres (aprox. 22,3 mil tokens), frente a 82,9 mil, porque la sincronización con upstream añadió contenido.
- **Pruebas más rápidas**: `npm test` ejecuta las suites en paralelo (de unos 50 s a unos 31 s en local; se puede cambiar con `--serial` y `--jobs N`), y una nueva prueba falla cuando las insignias del README o `package-lock.json` no coinciden con la versión de `package.json`.
- **Numeración de versiones**: `major.minor` sigue la versión de upstream obra/superpowers con la que está sincronizado este fork; el último número es el contador de versiones propio del fork (7.1.1 = primera versión sobre upstream v7.1.0). Hasta 6.7.0 se usó una numeración independiente.
- Consulta [SECURITY.md](SECURITY.md) para el alcance y las limitaciones.

### v6.7.0

- **Menos contexto por tarea**: las skills servidas ya no incluyen los diagramas Graphviz `dot` (unos 13 KB). El pipeline completo de nuevas funcionalidades carga ahora unos 82,9 mil caracteres (unos 20,7 mil tokens), vigilado por una nueva prueba de presupuesto de tokens.
- **Cargar solo una parte de una skill**: `read_skill` acepta `section`. Usa `section: "outline"` para listar las secciones con su tamaño (brainstorming: unos 1 KB en lugar de unos 17 KB) y pide solo las que necesites.
- **Triaje en lugar de la «regla del 1 %»**: `using-superpowers` tiene ahora tres niveles (responder directamente, una skill, un pipeline), así que las tareas triviales ya no cargan skills.
- **Enrutamiento de escenarios en 6 idiomas**: el prompt `skill-composition` reconoce escenarios en inglés, chino, japonés, coreano, español y portugués, y lo indica cuando nada coincide en lugar de adivinar.
- **Una sola lista de pipelines**: el prompt solo despliega el pipeline enrutado; `using-superpowers` ya no repite las cadenas.
- Consulta [SECURITY.md](SECURITY.md) para el alcance y las limitaciones.

### v6.6.0

- **Nuevo skill `security-review`** (16 skills en total): revisa tu propia app, API, frontend o entorno de desarrollo en busca de problemas de seguridad. Mapea los puntos de entrada, ejecuta los análisis de dependencias, secretos e historial de git que existan, marca cada hallazgo como Confirmado o Sospechado y termina indicando qué se revisó y qué no. Nunca dice «seguro»; es una revisión de código, no una prueba de penetración. Añade la receta Security Review.
- **Nuevo pipeline Quick Fix y recetas por escenario**: `docs/skill-compositions.md` añade el Pipeline 5 (Quick Fix), una tabla para elegir según el tamaño de la tarea, bucles de fallo y 12 recetas por escenario (hotfix, rendimiento, respuesta a revisiones, spike, retomar trabajo, actualización, frontend, datos, infraestructura, corrección de seguridad, documentación/investigación, creación de skills). El prompt `skill-composition` las recomienda automáticamente.
- **Leer solo una parte de la guía**: `guide://superpowers/skill-compositions/index` lista las 32 secciones y `guide://superpowers/skill-compositions/<section>` devuelve solo un pipeline o una receta en lugar de toda la guía de ~24 KB.
- **Arranque más rápido**: un launcher pequeño activa la caché de compilación de Node y el setup runner solo se carga con `--setup`; en la máquina de medición el arranque pasó de unos 58,7 ms a 52,1 ms y el RSS de unos 68 MB a 64 MB.
- **Servidor visual de brainstorming**: el vigilante de contenido vuelve a engancharse de forma fiable cuando se recrea su directorio de contenido.
- **Seguridad**: dependencia de desarrollo `cross-spawn` 7.0.6 → 7.1.2 (GHSA-ghv9-86vm-4v8m). La nueva caché de compilación vive en el directorio temporal del sistema; consulta [SECURITY.md](SECURITY.md) para el compromiso y cómo desactivarla.
- Verificación: `npm run build` correcto; `npm test` en verde — **18/25** suites (**7** suites de PowerShell omitidas sin `pwsh`). Alcance y limitaciones conocidas en [SECURITY.md](SECURITY.md).

### v6.5.1

- **`setup` ya no se bloquea con un archivo de configuración que no es regular**: si la ruta de configuración del cliente era un FIFO, la lectura síncrona se quedaba esperando indefinidamente; ahora se abre sin bloqueo, se verifica que sea un archivo regular y se lee con un límite de 5 MiB.
- **Los documentos de referencia de `read_skill` posteriores al 100.º ahora se pueden leer**: el límite de 100 solo afecta al listado; la lectura valida el nombre y comprueba que sea un archivo regular dentro de `references/` de la skill.
- **Escaneo de skills más robusto**: un fallo de lectura transitorio ya no oculta una skill hasta que cambien sus archivos (los escaneos incompletos se reintentan), y el presupuesto de 20 MiB de la caché se aplica durante el escaneo.
- **Guía de brainstorming**: adopta de forma selectiva la guía de upstream v7.0.2 (preguntar solo lo consecuente, decidir explícitamente los puntos menores, explicar compromisos); los tres caminos y las puertas de aprobación no cambian.
- Verificación: `npm run build` correcto; `npm test` en verde — **18/25** suites (**7** suites de PowerShell omitidas sin `pwsh`). Alcance y limitaciones conocidas en [SECURITY.md](SECURITY.md).

### v6.5.0

- **`read_skill` puede cargar los documentos de referencia de una skill**: nuevo argumento opcional `reference` (p. ej. `read_skill("subagent-driven-development", reference="fix-loop")`); las skills que incluyen `references/` ahora terminan con un índice, de modo que los clientes que solo acceden por MCP (sin sistema de archivos) pueden llegar al detalle al que apunta `SKILL.md`. Solo se pueden leer los `*.md` listados en el `references/` de esa skill: no se construye ninguna ruta con la entrada del cliente, se omiten los enlaces simbólicos y los errores nunca incluyen rutas del sistema de archivos (`tests/mcp_coverage_test.js`).
- **Sincronización con upstream (obra/superpowers v7.0.0 → v7.0.2)**: todos los `SKILL.md` quedan por debajo del límite de 20.000 caracteres que Claude Code vuelve a adjuntar tras compactar — `subagent-driven-development` (42,8 KB → 19,9 KB), `executing-plans` (24 KB → 19,7 KB) y `brainstorming` (23,8 KB → 19,7 KB) movieron el detalle situacional a `references/`, y el nuevo `tests/skill-size/test-skill-size.sh` hace cumplir el límite. `writing-skills` se reorganizó bajo `references/` (nuevos `bulletproofing`, `discovery`, `flowcharts`). La reescritura de brainstorming de upstream 7.0.x no se adoptó a propósito.
- **Corrección del setup YAML**: volver a ejecutar setup sobre una configuración de Hermes/Goose cuya lista `args:` usa el estilo PyYAML (`- item` con la misma sangría que `args:`) dejaba los elementos antiguos (YAML inválido); ahora se eliminan junto con la clave (`tests/setup_test.js`).
- Verificación: `npm run build` pasó; `npm test` en verde — **17/24** suites (**7** suites de PowerShell omitidas sin `pwsh`).

### v6.4.10

- **`--remove` de la instalación ahora es completo** (CWE-459): TOML elimina todas las tablas de matriz `[[mcp_servers.superpowers]]` gestionadas y sus subtablas, JSON elimina todas las entradas raíz equivalentes y YAML elimina las entradas de flow map con contenido, dejando intacto un `mcp_servers:` anidado bajo otro padre (`tests/setup_test.js` ahora **100/100**).
- **Comprobación de propietario de `SKILLS_PATH`** (CWE-22 / CWE-668): en POSIX la raíz debe ser un directorio existente, propiedad del usuario actual y sin permisos de escritura para grupo/otros. **Cambio de comportamiento:** `/tmp` en Linux (incluido `SKILLS_PATH=$(mktemp -d)`) se rechaza y se usan las skills incluidas; usa un directorio dentro de tu home. Las raíces `/private/var/folders` de macOS siguen funcionando.
- **Entrada no confiable acotada**: los `skill_name` y URI `skill://` de más de 256 caracteres se rechazan, y los mensajes de error y `stderr` recortan a 80 caracteres cualquier entrada repetida, evitando la amplificación de respuestas con nombres de varios megabytes (`tests/mcp_coverage_test.js`).
- **Menos memoria y bloqueos**: el WebSocket de brainstorm ya no recopia su búfer en cada fragmento de un marco fragmentado, el presupuesto de la caché de contenido usa el tamaño de la instantánea stat en lugar de volver a medir cada cuerpo, y la comparación de archivos de revisión de `sdd-task-reviewer` / `sdd-re-review` ya no bloquea el bucle de eventos.
- **Automatización del repositorio**: se añadieron Dependabot (npm + GitHub Actions) y un workflow de CI en `.github/`.
- Verificación: `npm run build` correcto; `npm test` en verde — **16/23** suites (**7** suites de PowerShell omitidas sin `pwsh`).

### v6.4.9

- **Remediación CodeQL (`list_skills` + YAML setup)**: `escapeListMarkdown` escapa toda la puntuación ASCII y colapsa saltos de línea para que descripciones no confiables no inyecten Markdown ni HTML crudo en `list_skills` (`tests/client_truncation_test.js`). La detección de claves anidadas YAML usa `isBareYamlMappingKey()` lineal en lugar del regex con backtracking `/:\s*(?:#.*)?$/` (alerta CodeQL #11; fijado en `tests/setup_test.js`).
- **Comprobaciones allowed-root en macOS**: `safeWriteConfig` resuelve rutas de configuración mediante el ancestro padre existente más profundo, de modo que `/var/folders/...` y `/private/var/folders/...` coinciden en la contención de raíces permitidas. Corrige rechazos falsos al configurar con un clic bajo el árbol temp del usuario en macOS (`tests/setup_test.js` **97/97**).
- Verificación: `npm run build` correcto; `npm test` en verde — **16/23** suites (**7** de PowerShell omitidas sin `pwsh`).

### v6.4.8

- **Límites de respuesta al cliente MCP**: el cuerpo inline de las skills se limita a **20 KB** en `read_skill`, `list_skills`, resources y la guía de compositions para que un `SKILL.md` enorme no agote el contexto del agente (`tests/client_truncation_test.js`).
- **Detección de reemplazo del directorio raíz** (`EROOTCHANGED`): se registra el inode del directorio de skills al arrancar; si `SKILLS_PATH` se sustituye sin reiniciar el servidor MCP, listados y lecturas en caliente fallan de forma segura con aviso de reinicio (edge-cases Test 15).
- **Higiene de errores hacia el cliente**: `read_skill`, plantillas de prompt y la guía de compositions devuelven errores MCP genéricos; las rutas del sistema de archivos solo van a `stderr` (mcp_coverage Test 3c).
- **Modelo de confianza y cadena de suministro**: threat model en [SECURITY.md](SECURITY.md), avisos de instalación en el README, notificaciones de confianza en `stderr` al iniciar el servidor y advertencias en instaladores por tubería/registry.
- **Correcciones de caché de skills**: `forceReload` descarta cuerpos en caché antes del rescan sin perder la huella del directorio; el presupuesto de caché usa longitud en bytes UTF-8.
- **Helpers SDD más seguros y portables**: fallan de forma segura fuera de un worktree de Git, resuelven las rutas respecto al worktree en ejecución y, cuando está disponible, permiten elegir otro checkout con `-C DIR`. Los helpers que registran una base requieren un `HEAD` de Git resoluble (crea primero un commit inicial). Se mantienen las variantes de PowerShell.
- **Resúmenes de tarea más fiables**: los ID aceptan segmentos alfanuméricos separados por puntos (con al menos un dígito); si un bloque de código sin cerrar puede truncar el resumen, la extracción falla de forma segura.
- **Paquete de skills más limpio**: los fixtures de presión de systematic-debugging y su registro de creación se trasladaron a `tests/`, con una prueba estructural que evita incluirlos en las skills instaladas.
- **Mejores informes de problemas**: `diagnosing-superpowers` exige el contexto de quien informa y un resumen escrito por una persona, rechaza los textos de marcador de posición y usa la plantilla upstream actual `bug_report.md`.
- Verificación (ejecución local): `npm run build` pasó. `npm test` no está verde: pasaron 15/23 suites, 7 suites de PowerShell se omitieron porque `pwsh` no está disponible y `tests/setup_test.js` tuvo 3 fallos (69 pruebas pasaron). Consulta los casos fallidos en [CHANGELOG.md](CHANGELOG.md); la suite completa no pasó en esta ejecución.

### v6.4.7

- **Escaneo completo de seguridad del proyecto (2026-10-09)**: `src/*.ts`, el servidor companion de brainstorming, `scripts/`, `esbuild.js`, integridad del empaquetado npm y del lockfile, higiene de secretos y permisos, y todas las suites automatizadas. Controles base reverificados limpios — 0 `eval` / `new Function` / `innerHTML` / `document.write` / `shell: true` en el código distribuido, `child_process` solo por argv, 0 secretos hardcodeados, 0 archivos world-writable versionados (detalles en [SECURITY.md](SECURITY.md)).
- **`--remove` podría reportar éxito mientras sobrevivía una entrada MCP activa** (CWE-459, reproducido por ejecución): TOML conserva todas las tablas de array `[[mcp_servers.superpowers]]` salvo la última y deja huérfana `[[mcp_servers.superpowers.env]]`; JSON solo limpia la primera clave raíz que contiene una entrada `superpowers`; la eliminación en YAML es un no-op sobre un mapa de flujo poblado `superpowers: {…}`. Por tanto, un `command` elegido por quien llama sigue auto-lanzándose tras una desinstalación que reportó éxito.
- **El `--remove` en YAML podría borrar el bloque `superpowers` de otro padre** (CWE-459): la nueva guarda a nivel raíz cubre la reescritura del mapa vacío pero no la eliminación de la entrada, por lo que un `mcp_servers:` anidado bajo otra clave de primer nivel perdió su subárbol `superpowers` — incluidas claves del usuario como `env`.
- **La contención de `SKILLS_PATH` es una lista de bloqueo, no una lista de permisos** (CWE-22, preexistente): `~/.ssh`, `~/.config/gh` y `/Users/Shared` se aceptan porque existen, mientras que `~/.aws` se rechaza solo por no existir. En **Linux** el flujo documentado `SKILLS_PATH=$(mktemp -d)` resuelve a `/tmp` world-writable, así que un usuario local en un host compartido puede plantar contenido de skills que el agente luego trata como instrucciones de confianza.
- **`[MODEL]` ya no se descarta para `sdd-task-reviewer` / `sdd-re-review`** (detectado por este escaneo, corregido aquí): ambas plantillas escribían ese hueco como `model: [MODEL — REQUIRED: …]`, que no lleva ningún token literal, por lo que el valor `model` de quien llama llegaba al prompt renderizado **cero** veces y el nuevo diagnóstico no podía detectarlo. Ambas usan ahora `model: [MODEL]` más un comentario `#`, igual que `implementer-prompt.md`, y quedan fijadas por dos aserciones que fallan sin él y pasan con él.
- **Cerrados los avisos CodeQL `js/polynomial-redos` #9/#10: el matcher de entrada gestionada de YAML era cuadrático** (reproducido por ejecución): `managedEntryPattern` colocaba un grupo opcional `{…}` entre dos `\s*`, de modo que en cualquier línea que el patrón no podía completar, el motor reintentaba cada división de esa secuencia de espacios. No hace falta un payload exótico — `superpowers:` + una secuencia larga de espacios + **un carácter suelto** ya es una línea de configuración mal formada común, y una línea de 200 KB costaba **18.3 s** en una sola coincidencia, lo que bloqueaba `setup`. Se sustituyó por `managedEntryIndent()`, un escáner de una sola pasada: **18.3 s → 0.08 ms**. El conjunto de líneas aceptadas no cambia de forma demostrable (un fuzz diferencial de **300 030** líneas contra el regex eliminado dio **0** discrepancias), los tres patrones hermanos se midieron como lineales y se dejaron sin tocar, y dos casos nuevos de `tests/setup_test.js` fijan tanto el tiempo como el conjunto exacto de aceptación (verificado que fallan con la versión vulnerable y pasan con la corregida).
- **Objetivos de endurecimiento del empaquetado**: `npm pack` no reconstruye (`prepublishOnly` es solo de publicación y `out/` está en .gitignore, así que un tarball empaquetado distribuye `out/*.js` del disco sin revisar — el build corresponde a `prepack`); y `files: ["scripts"]` distribuye el instalador, que prefiere un `setup.js` coexistente.
- Verificación: `npm test` en verde **10/10 suites**, suite de PowerShell **128/128**, `npx tsc --noEmit` limpio, `npm run build` correcto, `npm audit` **0** vulnerabilidades, `npm run drift` 0 (piso de regresión remedido en **398 aserciones**: Node.js 238 + Bash 32 + PowerShell 128).

### v6.4.6

- **Escaneo completo de seguridad (2026-10-06)**: sin hallazgos nuevos en `src/*.ts`, el servidor companion de brainstorming, `scripts/` y el pipeline de build — 0 `eval` / `new Function` / `innerHTML` / `shell: true` en el código distribuido, procesos hijo solo por argv, nonces temporales con `crypto.randomBytes`, 0 secretos hardcodeados, 0 archivos world-writable (detalles en [SECURITY.md](SECURITY.md)).
- **Avisos de dependencias corregidos (`npm audit` 2 → 0)**: GHSA-6qxp-vccf-f47h (alta, fuga de credenciales OAuth del SDK MCP) corregido subiendo `@modelcontextprotocol/sdk` a `^1.32.1`; GHSA-jqcg-44mw-7w3h (crítica, suplantación de IP en `proxy-addr` vía `express`) corregido con el nuevo piso `overrides.proxy-addr ^2.0.8`. Ambos solo existen en tiempo de compilación e inalcanzables desde el paquete stdio-only.
- **Correcciones posteriores a v6.4.5 ya registradas**: la inyección de marcos de brainstorming conserva tokens `$` literales con function replacers; escaneos de skills en single-flight, manejo de claves raíz YAML entrecomilladas (con emisión de mapa vacío y preservación CRLF) y guardias de anexado por clave de placeholder.
- Verificación: `npm test` en verde (base **409 aserciones**: setup 78/78, edge-cases 12/12, brainstorming 35/35, prompts 18/18), `tsc` limpio, `npm audit` 0 vulnerabilidades.

### v6.4.5

- **Sincronización con `obra/superpowers@8ca22db` (v6.4.2, 2026-09-25, PR #2384 "leaner plans")**: `writing-plans` ahora registra las decisiones que necesita quien implementa (firmas, aserciones de prueba, valores del spec) en lugar de transcribir código: nuevo encabezado de plan centrado en el spec con `Spec:` explícito, nueva plantilla `## What a Step Contains`, `## Bite-Sized Task Granularity` renombrado a `## Step Granularity` y `## Self-Review` con siete comprobaciones.
- **Contenido del fork preservado en el merge**: la sección propia `## Two Plan Shapes` y `skeleton-first-plans.md` se mantienen intactos; `plan-document-reviewer-prompt.md` permanece en el fork porque `src/server.ts` lo renderiza como prompt MCP `plan-reviewer`.
- **Baseline de drift rehecha en `8ca22db`** (74/74 archivos de skills upstream, `npm run drift` limpio); nuevo test de regresión `Test 19 (v6.4.2)` en `tests/upstream_sync_test.js`.
- **Documentación e higiene del escaneo**: la matriz de skills de este README y los ejemplos de `docs/skill-compositions.*` coinciden con la plantilla actual de `writing-plans` (referencias exactas de archivos, no los "contratos de archivos" ya eliminados); `npm run drift` ignora archivos del sistema (`.DS_Store`).

### v6.4.4

- **Corrección CodeQL y parche de seguridad (2026-09-28)**:
  - El análisis de código queda en **0 abiertos / 7 corregidos**: se cerraron las 3 alertas reportadas contra v6.4.3 en `src/setup-runner.ts` (detalles en [SECURITY.md](SECURITY.md)).
  - **Corrección ReDoS en TOML**: las regex de detección de tablas entrecomilladas se sustituyeron por escáneres lineales — las líneas de configuración adversas ya no provocan backtracking polinómico; el comportamiento fail-closed no cambia.
  - **Guardia contra prototype pollution**: los segmentos `serverPath` del JSON anidado (los usa el target `openclaw`) ahora rechazan `__proto__` / `constructor` / `prototype` y claves no identificadoras antes de escribir.
  - Sin cambios para configuraciones válidas; verificación: `npm test` en verde (base **389/389**), `tsc` limpio, `npm audit` 0 vulnerabilidades.

### v6.4.3

- **Target Codex y limpieza de docs (2026-09-28)**:
  - Nuevo target `codex`: `setup --target codex` escribe `~/.codex/config.toml` (`[mcp_servers.superpowers]`) con fusión TOML sin dependencias; soporta `--dry-run` / `--backup` / `--bun` / `--remove`.
  - Nuevos targets `openclaw` / `goose`: el primero escribe `~/.openclaw/openclaw.json` (`mcp.servers`); el segundo el bloque `extensions` del `config.yaml` de goose (se preservan `enabled`/`timeout`/`envs` del usuario).
  - Eliminado el bloque TIP redundante de transparencia del setup (duplicaba el encabezado); los detalles de seguridad quedan en Advanced Flags y SECURITY.md.
  - `docs/desktop-setup.md` ahora es la guía de importación en inglés para ChatWise y Cherry Studio (`setup --print-config`); LM Studio / Roo Code siguen en la tabla de un clic. Eliminada la nota obsoleta de "opciones sin publicar" (`lmstudio`, `roo` y `--print-config` se publicaron en v6.3.9).
  - Publicados la navegación en 7 idiomas (nuevos README ES / PT-BR / HI), las guías de skill-composition ES / PT-BR / HI y la corrección de negritas adyacentes a CJK.
  - MiniMax Code Desktop figura como (configuración manual) (ruta sin verificar).
  - Verificación: `npm test` en verde, base ahora 389/389 (+17 casos setup-target), `npm audit` 0 vulnerabilidades.

### v6.4.2

- **Auditoría de seguridad y revisión de código v6.4.2 (2026-09-24)**: se cerraron los hallazgos de auditoría en el servidor MCP, los scripts de configuración, el pipeline de compilación y el arnés de pruebas (detalles en [SECURITY.md](SECURITY.md)).
  - **Recorrido de rutas e higiene de errores**: los nombres de skill se decodifican *antes* de la validación contra la lista permitida, por lo que cargas con doble codificación `..%2f` / `%2e%2e` se rechazan con `InvalidParams`; las herramientas y prompts desconocidos ahora devuelven errores `InvalidParams` accionables en lugar de `MethodNotFound`.
  - **Defensa TOCTOU y contra rutas destructivas**: las rutas canónicas se verifican de nuevo tras comprobar symlinks, la limpieza de caché está protegida por el manifiesto de copia (los skills propios del fork nunca se eliminan) y los registros de drift/coverage se escriben de forma atómica con archivo temporal + rename.
  - **Compilaciones sin carreras y sincronización tolerante**: la compilación de `out/setup.js` usa bloqueo exclusivo con revalidación de staleness por mtime, la salida en modo watch recibe chmod ejecutable y las fuentes upstream faltantes terminan limpiamente en lugar de generar falsos drifts.
  - **Arnés de pruebas honesto**: un watchdog con ref más manejadores `exit`/`close` del servidor terminan los bloqueos silenciosos, las pruebas de drift se ejecutan con protección de red y los saltos por privilegios limitados ya no cuentan como aprobados — el piso de regresión se mantiene en **365/365** aserciones.

### v6.4.1

- **Sincronización upstream con obra/superpowers v6.4.1**:
  - **Ejecución nativa del plan en línea**: el `executing-plans` reescrito ejecuta todo el plan con los nuevos ayudantes `task-start` / `task-done` y luego hace una sola revisión de toda la rama, sin check-ins intermedios.
  - **Nuevo skill: `diagnosing-superpowers`**: forense de sesiones desde transcripciones en disco con evidencia citada, además de paquetes depurados y borradores de GitHub issues (15 skills en total).
  - **Comportamiento de revisión**: califica el comportamiento no especificado según la expectativa razonable del usuario, lista `Declined to judge`, `BASE_SHA` vía `git merge-base origin/main HEAD`.
  - **Foco de revisión del plan**: nueva sección de plantilla y elemento de autorrevisión que vinculan los casos borde implícitos en la spec con sus tareas responsables.
  - **Nuevas referencias de plataformas**: asignaciones de herramientas de Muse y Claude Code; se conservan las refs de Devin/OpenCode.
  - Los scripts se invocan a través de su intérprete (`bash` / `node`) para que el empaquetado del marketplace no los rompa.
- **Paridad en Windows y piso de regresión**:
  - Nuevos ports `task-start.ps1` / `task-done.ps1` con suites de simetría sh/ps1.
  - Se conserva todo el contenido durable de los PR adoptados (libro Discoveries, contrato de archivos de revisión, scripts greenfield, seguridad remota); baseline de drift regrabada con cero drift.
- **Auditoría de seguridad integral y piso de regresión automatizado** ([`SECURITY.md`](SECURITY.md)):
  - 100 % verificado en **365 aserciones de pruebas automatizadas** (Node.js 170, Bash 67, PowerShell 128), 0 vulnerabilidades, 0 secretos hardcodeados.
  - El `task-done` en línea ejecuta las pruebas elegidas por el operador como argv (`"$@"` / `& $exe @rest`), no como shell; el texto del libro es solo informativo.
  - `diagnosing-superpowers` es de solo lectura local y exportación controlada; la redacción es best-effort — revisa cada archivo antes de compartirlo.
  - La exportación de hallazgos diferidos ahora incluye `Final: minor (deferred):` sin contar parked de líneas de finalización.
  - La configuración local de Devin (`.devin/`) está en gitignore.

### v6.3.10

- **Resolución de conflictos de claves de configuración universales y preservación sin pérdidas**:
  - Descubre automáticamente declaraciones existentes en claves reconocidas (`servers`, `mcp`, `mcpServers`), evitando configuraciones duplicadas en conflicto.
  - Fusiona y preserva con seguridad los campos creados por el usuario (`env`, `cwd`, `disabled`, `alwaysAllow`, `args`) al reinstalar.
  - Elimina estados contradictorios entre flags opuestas (`disabled: true` frente a `enabled: true`).
  - Rechaza flags desconocidas y argumentos posicionales inesperados con código de salida 1; estandariza en `process.exitCode` para no truncar la salida en pipes Unix.
- **Verificación de caché del motor de skills con stat rápido y protección de época de escaneo**:
  - Implementa verificación rápida con un solo stat (`dev`, `ino`, `size`, `mtimeMs`) en rutas cacheadas, invalidando al instante si los symlinks redirigen sin reescanear todo el árbol.
  - El `scanEpoch` monotónico creciente y el reinicio de `loadingEpoch` en `clearCache()` impiden que escaneos async pendientes repueblen cachés vaciadas.
  - La verificación con descriptor de archivo autoritativo (`readFileNoFollow`) evita intercambios de descriptor TOCTOU.
- **Robustez y deduplicación de plantillas de prompts MCP**:
  - Se detiene con `McpError(ErrorCode.InternalError)` y diagnóstico estructurado en stderr cuando faltan plantillas o están vacías.
  - Rastrea sustituciones aplicadas con `appliedInterpolations`, evitando anexos redundantes de argumentos.
- **Auditoría de seguridad integral y piso de regresión automatizado**:
  - 100 % verificado en **292 aserciones de pruebas automatizadas** (Node.js 163, Bash 35, PowerShell 94), 0 vulnerabilidades, 0 secretos hardcodeados.

### v6.3.9

- **Defensa permanente contra ReDoS (CodeQL Alert #4 resuelto)**:
  - Reemplazó el backtracking ambiguo de regex en el parseo YAML (`updateYamlConfig`) con coincidencia de prefijo sin ambigüedad y `String.prototype.trim()` nativo.
  - Añadió escaneo lineal `extractInlineComment` ($O(N)$), evitando backtracking polinómico con entradas rellenas de espacios largos. CodeQL Alert #4 (`js/polynomial-redos`) formalmente cerrado.
  - Añadida suite de regresión en `tests/setup_test.js` que valida procesamiento lineal (<1 ms) contra 60 000 espacios.
- **Expansión de clientes (17 clientes de agentes IA)**:
  - Añadidos objetivos para **LM Studio** (`lmstudio`, `~/.lmstudio/mcp.json`) y **Roo Code** en VS Code Desktop (`roo`, `rooveterinaryinc.roo-cline/settings/mcp_settings.json`) en macOS, Windows y Linux.
  - Parser YAML mejorado para preservar comentarios en línea en `mcp_servers:` y `superpowers:`.
- **Herramientas de importación de escritorio e integridad del exit code**:
  - Añadido `setup --print-config` (opcional `--bun`) para salida JSON limpia para importación en clientes de escritorio (ChatWise, Cherry Studio, etc.) sin escribir archivos.
  - La delegación de setup en `src/server.ts` ahora preserva el `process.exitCode` de los comandos CLI.
- **Guía de configuración de escritorio**:
  - Añadida la guía completa [`docs/desktop-setup.md`](docs/desktop-setup.md) para LM Studio, Roo Code, ChatWise y Cherry Studio.

👉 *Para el historial completo de versiones, consulta [CHANGELOG.md](CHANGELOG.md).*

---

## 🙏 Agradecimientos

Este proyecto es un fork y adaptación del proyecto original [Superpowers](https://github.com/obra/superpowers) de [obra](https://github.com/obra). Agradecemos su trabajo pionero en la definición del framework de skills agénticas y la metodología de desarrollo que impulsa este servidor MCP.
