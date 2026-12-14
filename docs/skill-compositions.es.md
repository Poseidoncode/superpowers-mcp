# Superpowers MCP: Composiciones de skills y pipelines de flujo de trabajo (Skill Compositions & Workflow Pipelines)

[English](skill-compositions.md) | [繁體中文](skill-compositions.zh-TW.md) | [日本語](skill-compositions.ja.md) | [한국어](skill-compositions.ko.md) | [Español](skill-compositions.es.md) | [Português (BR)](skill-compositions.pt-BR.md) | [हिन्दी](skill-compositions.hi.md)

> **Fuente de verdad:** la versión en inglés es el original. Si cambia el comportamiento de un skill, actualiza primero el inglés y luego sincroniza las traducciones.


## 1. Elige un flujo de trabajo (Choose a Workflow)

Estos prompts son **lanzadores de flujo de trabajo interactivos**, no automatización del lado del servidor. Al elegir uno, se añaden instrucciones estructuradas a la conversación. El agente anfitrión necesita acceso a archivos, terminal y Git, y llama a `read_skill` en cada fase. El flujo se detiene y espera tu decisión en los puntos de aprobación del diseño, revisión del plan y elección de cierre de la rama.

| Objetivo | MCP Prompt | Qué hace |
| :--- | :--- | :--- |
| Construir una funcionalidad nueva | `feature-pipeline` | Inicia el flujo interactivo completo de desarrollo de funcionalidades. |
| Investigar y corregir un bug complejo | `structured-debug` | Inicia el flujo de depuración estructurada. |
| Planificar un refactor grande o una migración | `skill-composition` con un escenario de refactor | Recomienda el Pipeline 3. Aún no hay un prompt lanzador dedicado. |
| Estabilizar un código heredado | `skill-composition` con un escenario heredado | Recomienda el Pipeline 4. Aún no hay un prompt lanzador dedicado. |
| Optimizar, hotfix, spike, retomar trabajo, responder a una revisión, trabajo que no es backend | Consulta "Recetas por escenario (Scenario Recipes)" en la sección 4 | `skill-composition` indica la receta adecuada cuando el escenario usa esas palabras (por ejemplo "hotfix", "optimize", "prototype"). |
| Corregir un bug pequeño y bien entendido | `skill-composition` con un escenario como "quick fix: ..." | Recomienda el Pipeline 5 (Quick Fix) cuando hay una señal clara de "pequeño/rápido". Un escenario genérico de "corregir un bug" sigue yendo al Pipeline 2. No hay un prompt lanzador dedicado. |

La forma de invocación que funciona en todos los clientes es el **menú de MCP Prompts** del cliente. Los nombres de los slash commands varían según el cliente, y mencionar el nombre de un prompt en el chat no garantiza que el cliente lo cargue.

La misma guía se expone a los clientes MCP como `guide://superpowers/skill-compositions`. Para ahorrar contexto, lee solo una parte: `guide://superpowers/skill-compositions/index` lista las secciones y `guide://superpowers/skill-compositions/<section>` devuelve un solo pipeline o receta.

### Elegir según el tamaño de la tarea (Pick by Task Size)

Empieza por el pipeline más ligero que cubra el riesgo y súbelo solo cuando la situación lo exija.

| Situación | Qué usar |
| :--- | :--- |
| Errata, comentario o cambio solo de documentación sin cambio de comportamiento | Sin pipeline: edita y ejecuta `verification-before-completion` si hay verificaciones. |
| Un bug reproducible con una zona de causa conocida | Pipeline 5 (Quick Fix) |
| Varios fallos, tests inestables, causa desconocida o un incidente en producción | Pipeline 2 |
| Funcionalidad o módulo nuevo | Pipeline 1 |
| Cambiar la estructura conservando el comportamiento | Pipeline 3 (primero el Pipeline 4 si el área no tiene tests) |
| Código heredado sin tests o con tests inconsistentes | Pipeline 4 |

**Reglas de escalada:**
- El Pipeline 5 pasa al Pipeline 2 cuando la primera hipótesis falla y la causa raíz sigue sin conocerse, o cuando `systematic-debugging` dice "cuestiona la arquitectura" tras tres correcciones fallidas.
- El Pipeline 5 pasa al Pipeline 1 cuando la corrección resulta necesitar comportamiento nuevo o un cambio de interfaz.
- El Pipeline 4 conduce al Pipeline 3: una vez que los tests de caracterización fijan el comportamiento actual, el refactor puede avanzar sobre una red de seguridad real.

### Requisitos previos (Prerequisites)

- Ejecuta desde una sesión de agente que tenga acceso al repositorio, los archivos, la terminal y Git.
- Crear worktrees requiere un repositorio Git y permiso para crear ramas y directorios.
- `subagent-driven-development` requiere herramientas multiagente proporcionadas por el anfitrión. Si no están disponibles, `feature-pipeline` usa `executing-plans` como alternativa inline.
- Hacer push, abrir pull requests, fusionar y limpiar de forma destructiva siguen siendo decisiones explícitas tuyas.

## 2. Por qué importan las composiciones de skills (Why Skill Compositions Matter)

Los 15 skills principales de `superpowers-mcp` cubren todo el ciclo de vida del desarrollo de software, desde la exploración de requisitos y la planificación hasta TDD, depuración, verificación, revisión de código e integración de ramas. Cada skill es una herramienta precisa; lo que necesitas en la práctica es **orquestación del flujo de trabajo**. Las composiciones de skills convierten la interacción improvisada con la IA en pipelines disciplinados, repetibles y con salvaguardas.

---

## 3. Principios arquitectónicos centrales (Core Architectural Principles)

Al combinar skills, respeta siempre estos cinco mecanismos de seguridad:

1. **Aislamiento primero (Git Worktree):** al coordinar subagentes o depurar hipótesis en paralelo, usa siempre `superpowers:using-git-worktrees` para evitar conflictos en el sistema de archivos y contaminación del espacio de trabajo.
2. **Guiado por tests por defecto (TDD):** no cambies código sin un test que falle (Red-Green-Refactor). Esto garantiza la seguridad ante regresiones.
3. **Puertas de revisión en dos niveles:** no omitas la comprobación de conformidad con la especificación por tarea ni la revisión de la rama por funcionalidad (`requesting-code-review` / `receiving-code-review`).
4. **Verificación completa antes de terminar:** antes de declarar algo terminado o de fusionar una rama, ejecuta la suite de tests completa del proyecto, el verificador de tipos y el linter (`verification-before-completion`).
5. **Límite de seguridad remoto (solo commits locales):** mantén los commits locales y no hagas push/pull/fetch salvo que el plan o tu compañero humano lo indique. Al crear una rama a partir de una ref compartida, usa `--no-track` (o `--unset-upstream` antes del primer commit) para que la rama de funcionalidad no siga a la rama compartida. Nunca reescribas una rama compartida; la única reparación que puedes hacer por tu cuenta es `git revert`.

---

## 4. Cinco pipelines de flujo de trabajo estándar (Five Standard Workflow Pipelines)

**Punto de entrada:** todos los pipelines operan bajo `using-superpowers`, que inyecta el prompt `session-start`: clasifica primero cada tarea (responder directamente, cargar un skill o ejecutar un pipeline; ante la duda, el nivel superior). Así que los pipelines se eligen con esta regla, no de memoria. Los diagramas muestran el camino feliz; cuando falle una puerta, sigue "Bucles de fallo (Failure Loops)" al final de esta sección.

### Pipeline 1: Desarrollo de funcionalidades de extremo a extremo (Feature Development Pipeline)
**Ideal para:** funcionalidades nuevas, módulos grandes, mejoras de subsistemas centrales.

```mermaid
flowchart LR
    F1[brainstorming] --> F2[writing-plans]
    F2 --> F3[using-git-worktrees]
    F3 --> F4["subagent-driven-development / executing-plans (with TDD)"]
    F4 --> F5[verification-before-completion]
    F5 --> F6[requesting-code-review]
    F6 --> F7[finishing-a-development-branch]
```

| Paso | Skill | Rol y entregable |
| :--- | :--- | :--- |
| **1. Requisitos y diseño** | `brainstorming` | Aclara intención, restricciones y casos límite, y entrega una especificación de diseño (Design Spec) ajustando el proceso al tamaño del trabajo (un cambio que cabe en un mensaje no necesita documento de diseño). |
| **2. Redacción del plan** | `writing-plans` | Divide la especificación en tareas pequeñas y comprobables con un Recommended Skill. |
| **3. Aislamiento del espacio de trabajo** | `using-git-worktrees` | Crea un Git worktree aislado que protege la rama principal y el trabajo en curso. |
| **4. Ejecución de tareas** | `subagent-driven-development` o `executing-plans` | Ejecuta con subagentes nuevos si el anfitrión lo permite, o inline en caso contrario. Las tareas de implementación cargan `test-driven-development` (Red ➔ Green ➔ Refactor). |
| **5. Verificación de la suite completa** | `verification-before-completion` | Ejecuta todos los tests, el linter y la comprobación de tipos. Si no hay comando de tests, reabre el entregable y comprueba cada parte de lo pedido. |
| **6. Revisión adversarial** | `requesting-code-review` | Prepara un paquete de revisión y hace una revisión exhaustiva del código y la arquitectura. |
| **7. Cierre de la rama** | `finishing-a-development-branch` | Registra los hallazgos diferidos (en la lista de la PR o en un archivo de follow-ups commiteado), presenta las opciones de fusionar/PR/conservar y ejecuta solo la que elijas. |

---

### Pipeline 2: Resolución estructurada de problemas y depuración de múltiples fallos (Structured Troubleshooting Pipeline)
**Ideal para:** bugs complejos, tests inestables, varios fallos de tests, incidentes en producción.

```mermaid
flowchart LR
    D1[systematic-debugging] --> D2[using-git-worktrees]
    D2 --> D3[dispatching-parallel-agents]
    D3 --> D4[test-driven-development]
    D4 --> D5[verification-before-completion]
    D5 --> D6[requesting-code-review]
    D6 --> D7[finishing-a-development-branch]
```

1. **`systematic-debugging`:** investiga la causa raíz y divide los fallos en hipótesis que se puedan probar de forma independiente.
2. **`using-git-worktrees`:** prepara worktrees aislados para la investigación en paralelo, de modo que los tests no interfieran entre sí.
3. **`dispatching-parallel-agents`:** envía subagentes en paralelo para validar o descartar cada hipótesis.
4. **`test-driven-development`:** escribe el test de reproducción más pequeño que falle antes de hacer la corrección acotada.
5. **`verification-before-completion`:** confirma que todos los tests del repositorio pasan con una salida limpia.
6. **`requesting-code-review`** (y `receiving-code-review`): revisa el diff de la corrección, comprueba que los tests de regresión defensivos son suficientes y resuelve todos los hallazgos.
7. **`finishing-a-development-branch`:** fusiona la rama de corrección y elimina los worktrees temporales para dejar el espacio de trabajo limpio.

---

### Pipeline 3: Refactorización grande y migración de sistemas (Large Refactoring & Migration Pipeline)
**Ideal para:** refactors de arquitectura, migraciones de framework, separación de servicios.

```mermaid
flowchart LR
    R1[brainstorming] --> R2["writing-plans (skeleton-first)"]
    R2 --> R3[using-git-worktrees]
    R3 --> R4["test-driven-development (characterization)"]
    R4 --> R5[subagent-driven-development]
    R5 --> R6[verification-before-completion]
    R6 --> R7[requesting-code-review]
    R7 --> R8[finishing-a-development-branch]
```

1. **`brainstorming`:** define los contratos de interfaz, la estrategia de migración y el criterio para comprobar la equivalencia de comportamiento.
2. **`writing-plans` (modo Skeleton-First):** diseña primero el corte de extremo a extremo más delgado que cruza todos los subsistemas.
3. **`using-git-worktrees`:** prepara un worktree de migración dedicado y de larga duración.
4. **`test-driven-development` (protección de caracterización):** antes de tocar el código que vas a refactorizar, fija su comportamiento actual con tests de caracterización que pasen sobre el código sin modificar. Haz que sean las primeras tareas del plan para que cada tarea de refactor posterior se compruebe contra ellos. Si el área ya tiene una cobertura fiable, no escribas tests nuevos: registra la suite que pasa como línea base. Si el área casi no tiene tests, ejecuta antes el Pipeline 4.
5. **`subagent-driven-development`:** ejecuta las tareas de refactor incremental con puertas de revisión obligatorias por tarea. Un test de caracterización en rojo significa que el comportamiento cambió: detente antes de editar el test y decide si el cambio es intencionado.
6. **`verification-before-completion`** + **`requesting-code-review`:** verificación completa de regresión y revisión de la arquitectura.
7. **`finishing-a-development-branch`:** fusiona la rama de migración y limpia el worktree para completar la entrega.

---

### Pipeline 4: Red de seguridad para código heredado (Legacy Codebase Safety Net)
**Ideal para:** código heredado sin tests automatizados o con patrones inconsistentes.

```mermaid
flowchart LR
    L1[brainstorming] --> L2[writing-plans]
    L2 --> L3[using-git-worktrees]
    L3 --> L4["test-driven-development (characterization)"]
    L4 --> L5[systematic-debugging]
    L5 --> L6[verification-before-completion]
    L6 --> L7[requesting-code-review]
    L7 --> L8[finishing-a-development-branch]
```

1. **`brainstorming`:** identifica las rutas de negocio críticas y los módulos de mayor riesgo.
2. **`writing-plans`:** crea la hoja de ruta para añadir tests de caracterización y de límites.
3. **`using-git-worktrees`:** trabaja en un worktree aislado para que los tests nuevos y las correcciones de defectos no lleguen a la rama principal antes de la revisión.
4. **`test-driven-development`:** usa la protección de caracterización de TDD (mutar → ver que falla → restaurar con el VCS → mantener en verde) para escribir tests golden-master y de regresión sobre el comportamiento existente.
5. **`systematic-debugging`:** investiga la causa raíz de los defectos ocultos que salgan a la luz al establecer la línea base de tests.
6. **`verification-before-completion`:** consolida la barrera de tests automatizados en CI.
7. **`requesting-code-review`:** revisa los tests añadidos como entregable. ¿Fijan el comportamiento real y no detalles de implementación? ¿Cada defecto corregido tiene un test que falla sin la corrección?
8. **`finishing-a-development-branch`:** presenta las opciones de fusionar/PR/conservar y limpia el worktree. Si lo siguiente es un refactor, continúa con el Pipeline 3 desde la línea base completada.

---

### Pipeline 5: Quick Fix
**Ideal para:** un solo bug reproducible con un alcance conocido, donde el coste de un worktree completo, el envío multiagente y el ritual de ramas supera al de la propia corrección.

```mermaid
flowchart LR
    Q1[systematic-debugging] --> Q2[test-driven-development]
    Q2 --> Q3[verification-before-completion]
    Q3 -. "regression or new failure" .-> Q1
```

1. **`systematic-debugging`:** reproduce el fallo y confirma la causa raíz antes de cambiar nada. No te saltes este paso aunque la corrección parezca obvia.
2. **`test-driven-development`:** escribe un test que falle y reproduzca el bug, haz el cambio mínimo que lo ponga en verde y refactoriza solo si hace falta.
3. **`verification-before-completion`:** ejecuta la suite de tests completa, la comprobación de tipos y el linter, no solo el test nuevo.

**Permanece en este pipeline solo mientras se cumpla todo lo siguiente:** hay una única causa raíz sospechosa, no hay cambios de interfaz o de comportamiento más allá del bug y no hace falta una investigación en paralelo. Si no, escala como se describe en "Elegir según el tamaño de la tarea". Mantén los commits en local; hacer push, abrir una PR y fusionar siguen siendo decisiones explícitas tuyas, como en los demás pipelines.

---

### Recetas por escenario (Scenario Recipes)

Las recetas son cadenas ligeras con los mismos skills para situaciones que los cinco pipelines no nombran. Todas conservan los principios de seguridad de la sección 3. Los skills entre paréntesis son opcionales.

**Ingeniería del día a día**

| Receta | Cadena | Regla clave |
| :--- | :--- | :--- |
| **Optimización de rendimiento (Performance Optimization)** | `systematic-debugging` (medir y perfilar) ➔ `using-git-worktrees` ➔ `test-driven-development` (fijar el comportamiento, añadir una comprobación de presupuesto) ➔ `verification-before-completion` ➔ `requesting-code-review` | No cambies nada sin una cifra de referencia. Vuelve a ejecutar el mismo comando después e informa de las cifras de antes y después. El comportamiento debe seguir idéntico. |
| **Respuesta a una revisión (Review Feedback Response)** | `receiving-code-review` ➔ `test-driven-development` o `systematic-debugging` por hallazgo ➔ `verification-before-completion` ➔ `requesting-code-review` sobre el diff de la corrección | Verifica primero cada hallazgo contra el código. Si una sugerencia es incorrecta, responde con argumentos. Implementa los hallazgos de uno en uno. |
| **Actualización de dependencia o runtime (Dependency or Runtime Upgrade)** | `using-git-worktrees` ➔ `verification-before-completion` (línea base en verde) ➔ actualizar ➔ `systematic-debugging` por cada rotura (`dispatching-parallel-agents` si las roturas son independientes) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | Sube una sola cosa a la vez. Un escenario con "upgrade" recomienda el Pipeline 3; usa esta receta cuando solo se mueve la dependencia y el comportamiento no debería cambiar. |
| **Hotfix en producción (Production Hotfix)** | `systematic-debugging` ➔ `test-driven-development` (reproducción mínima que falla) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | El Pipeline 5 más una revisión y un cierre de rama obligatorios. Publica el cambio mínimo y continúa con la corrección de fondo mediante el Pipeline 2. |
| **Spike / prototipo (Spike / Prototype)** | `brainstorming` (la pregunta que responde el spike) ➔ `using-git-worktrees` (desechable) ➔ explorar ➔ anotar la respuesta | Omitir TDD en código desechable requiere el visto bueno de tu compañero humano. El código del spike nunca se fusiona: inicia el Pipeline 1 a partir de la respuesta. Solo se descarta cuando tu compañero humano lo pide. |
| **Retomar trabajo interrumpido (Resume Interrupted Work)** | `using-superpowers` ➔ leer el plan, la especificación y el ledger ➔ `using-git-worktrees` (confirmar que es el espacio correcto) ➔ `executing-plans` o `subagent-driven-development` desde la primera tarea sin terminar ➔ `verification-before-completion` | El ledger es la memoria: vuelve a ejecutar los tests de línea base antes de continuar y no rehagas tareas ya registradas en el ledger. |

**Más allá del código backend**

| Receta | Cadena | Regla clave |
| :--- | :--- | :--- |
| **Cambio de frontend / UI (Frontend / UI Change)** | `brainstorming` (estados, accesibilidad, responsive) ➔ `using-git-worktrees` ➔ `test-driven-development` (lógica y comportamiento de componentes) ➔ `verification-before-completion` ➔ `requesting-code-review` | La verificación incluye ejecutar la app y usar el flujo modificado, no solo la suite de tests. |
| **Datos / ML / analítica (Data / ML / Analytics)** | `brainstorming` (hipótesis, métrica, conjunto de datos) ➔ `test-driven-development` (transformaciones sobre fixtures pequeños) ➔ `verification-before-completion` ➔ `requesting-code-review` | Vuelve a ejecutar de extremo a extremo con semillas fijas y registra las cifras. Las afirmaciones sobre resultados necesitan la salida de la nueva ejecución. |
| **Infraestructura / configuración (Infrastructure / Config)** | `brainstorming` (radio de impacto, rollback) ➔ `using-git-worktrees` ➔ `verification-before-completion` (salida de dry-run o plan) ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | Aplicar en un entorno real es una decisión explícita tuya, igual que un push o una fusión. |
| **Revisión de seguridad (Security Review)** | `security-review` (mapa, análisis, verificación, declaración de cobertura) ➔ `systematic-debugging` + `test-driven-development` (cada hallazgo confirmado) ➔ `verification-before-completion` | Es una revisión de código, no una prueba de penetración: termina con lo que se revisó y lo que no, y nunca dice «seguro». Rota primero los secretos filtrados. |
| **Corrección de seguridad (Security Fix)** | `systematic-debugging` (reproducir) ➔ `test-driven-development` (test de regresión que falla ante el defecto) ➔ `verification-before-completion` ➔ `requesting-code-review` | Sigue tu propio proceso de divulgación antes de poner detalles en un commit o una PR públicos. |
| **Documentación, investigación, redacción (Docs, Research, Writing)** | `brainstorming` (lector, alcance) ➔ `writing-plans` (trabajos largos) ➔ `verification-before-completion` ➔ `requesting-code-review` | No hay comando de tests: reabre el entregable y comprueba cada parte de lo pedido. |
| **Creación de skills (Skill Authoring)** | `writing-skills` ➔ probar el skill con escenarios realistas ➔ `requesting-code-review` | Trata los skills como código: no escribas un skill sin un escenario que falle primero. |

---

### Bucles de fallo (Failure Loops)

Los diagramas muestran el camino feliz. Cuando falla una puerta, no avances a la fuerza: vuelve a la fase que puede arreglarla.

| Puerta que falla | Vuelve a | Regla |
| :--- | :--- | :--- |
| La revisión del diseño o `builder-check` encuentra un hueco | `brainstorming` | Corrige la especificación de diseño y vuelve a ejecutar la comprobación. |
| `plan-reviewer` rechaza el plan | `writing-plans` | Corrige el plan y revísalo de nuevo. |
| Un test nuevo pasa antes de cambiar el código | `test-driven-development` | Arregla el test: primero debe fallar por la razón correcta. |
| La revisión por tarea encuentra problemas (`subagent-driven-development`) | La misma tarea | Ronda de corrección y luego un `sdd-re-review` acotado. Límite de 5 rondas; al alcanzarlo, dictamina cada hallazgo abierto y regístralo en el ledger. |
| La verificación falla | El paso que hizo el cambio | Si la causa no está clara, ve a `systematic-debugging`. No declares que está terminado. |
| La revisión de código tiene hallazgos bloqueantes | `receiving-code-review` y luego corregir | Vuelve a ejecutar la verificación y pide de nuevo la revisión sobre el diff de la corrección. |
| Tres correcciones fallidas en `systematic-debugging` | `brainstorming` | Cuestiona la arquitectura en lugar de intentar una cuarta corrección. |

---

### Meta skill: forense de sesiones (Session Forensics)

Fuera de los cinco pipelines, **`diagnosing-superpowers`** reconstruye qué salió mal en sesiones pasadas a partir de las transcripciones en disco. Entrevista, identifica las sesiones, genera un informe de analistas en paralelo con evidencia citada y, opcionalmente, un paquete anonimizado o un borrador de issue de GitHub. Úsalo cuando una sesión ignoró el plan, repitió trabajo o produjo un resultado inexplicable. El servidor MCP solo sirve el contenido del skill; el agente lee las transcripciones con sus propias herramientas, así que nunca cruzan el límite del servidor.

---

## 5. Esquema de metadatos de skills guiado por el plan (Plan-Driven Skill Metadata Schema)

Los planes producidos por `writing-plans` especifican un skill recomendado por tarea:

```markdown
### Task 1: Implementar el middleware de autenticación por token (Token Authentication Middleware)

**Files:**
- Create: `src/auth/jwt.ts`
- Test: `tests/auth/jwt.test.ts`

**Recommended Skill:** `superpowers:test-driven-development` (or relevant skill)

**Checklist:**
- [ ] 1. Escribir los tests que fallan para firmas caducadas y no válidas (FAIL) — verify with: `npm test`
- [ ] 2. Implementar la verificación mínima de la firma (PASS) — verify with: `npm test`
- [ ] 3. Refactorizar con seguridad de tipos estricta — verify with: `npx tsc --noEmit`
```

### Protocolo de despacho del controlador al subagente
Cuando un agente controlador despacha un subagente para una tarea:
1. El controlador lee el `Recommended Skill` indicado en la tarea del plan.
2. El controlador ordena al subagente que cargue ese skill con `read_skill(skill_name)` (pasa antes `section: "outline"` para cargar solo las secciones necesarias).
3. El subagente ejecuta la tarea siguiendo la metodología estricta de ese skill (por ejemplo, Red-Green-Refactor).

---

## 6. Referencia de MCP Prompts nativos

`superpowers-mcp` ofrece MCP prompts nativos listos para usar en tus IDE (Cursor, Antigravity, VS Code, Devin Desktop):

| MCP Prompt | Argumentos | Propósito |
| :--- | :--- | :--- |
| **`feature-pipeline`** | `feature_name` obligatorio, `requirements` opcional | Lanzador interactivo para iniciar el desarrollo de una funcionalidad de extremo a extremo. |
| **`structured-debug`** | `issue_description`, `failing_tests` | Lanzador interactivo para iniciar la depuración sistemática y, opcionalmente, una investigación multiagente. |
| **`skill-composition`** | `scenario` | Recomienda dinámicamente la composición de skills adecuada para tareas de funcionalidades, depuración, refactor y código heredado. El texto del escenario puede estar en inglés, chino, japonés, coreano, español o portugués; si nada coincide, el prompt lo indica y lista todos los pipelines. |
| **`session-start`** | - | Inyecta el contexto base de Superpowers y las reglas de invocación de skills. |
| **`sdd-implementer`** | `brief_file`, `task_name`, ... | Plantilla de prompt para el subagente implementador de tareas SDD. |
| **`sdd-task-reviewer`** | `brief_file`, `report_file`, `review_file`, ... | Plantilla de prompt del revisor de especificación y calidad por tarea en SDD. |
| **`sdd-re-review`** | `brief_file`, `review_file`, `previous_findings`, ... | Plantilla de prompt del revisor acotado para las rondas de corrección de SDD. |
| **`builder-check`** | `design_file, domain` | Prompt de builder-check con ojos nuevos: el builder lee el diseño aprobado y lista las preguntas que aún necesita hacer. |
| **`plan-reviewer`** | `plan_file`, `spec_file` | Plantilla de prompt del revisor adversarial del plan de implementación. |

---

## 7. Guía de uso práctico (Practical Usage Guide)

Una vez instalado `superpowers-mcp`, empieza por un MCP prompt nativo y deja que sus instrucciones carguen los skills necesarios.

### Método A: menú de MCP Prompts (recomendado)
En un cliente que admita MCP prompts:
1. Comprueba que el servidor MCP `superpowers` que configuraste está conectado.
2. **Desarrollar una funcionalidad nueva:** elige `feature-pipeline` e introduce `feature_name` y, si quieres, `requirements`.
3. **Resolver problemas y corregir bugs:** elige `structured-debug` y pega el registro de errores o el nombre del test que falla.
4. **Tareas personalizadas o de arquitectura:** elige `skill-composition` para que la IA recomiende el mejor pipeline para tu situación.

Algunos clientes también ofrecen slash commands con espacio de nombres. Consulta el selector de prompts para ver la sintaxis exacta.

### Método B: alternativa en lenguaje natural
También puedes pedirle al agente que siga un flujo con nombre, aunque no hay garantía de que el cliente cargue el MCP prompt nativo. Para un uso fiable, elígelo desde el menú de MCP Prompts:
- *"Sigue `feature-pipeline` para construir [nombre de la funcionalidad]."*
- *"Ejecuta el flujo `structured-debug` para este error: [pega el error / la traza]"*
- *"Usa el Refactoring Pipeline de `docs/skill-compositions.es.md` para refactorizar [módulo]."*

### 💬 Ejemplo del flujo de conversación (paso a paso):
```text
[Tú]: (Eliges `feature-pipeline` e introduces "sistema de pago con códigos de cupón")
[IA]: (Carga brainstorming con `read_skill`) "¿Los cupones caducan? ¿Se pueden combinar con ofertas de todo el sitio?"
[Tú]: "Caducan y no se pueden combinar."
[IA]: (Carga `writing-plans` tras aprobar el diseño) "He creado el plan en docs/superpowers/plans/.... Por favor, revísalo."
[Tú]: "Se ve bien. Adelante."
[IA]: (Worktree ➔ SDD o alternativa inline ➔ TDD ➔ verificación ➔ revisión ➔ opciones de cierre de la rama)
[IA]: "Todas las tareas y la suite de tests completa pasan, y la revisión está limpia. ¡La rama está lista para fusionar!"
```
