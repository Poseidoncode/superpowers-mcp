# Superpowers MCP: Composições de skills e pipelines de fluxo de trabalho (Skill Compositions & Workflow Pipelines)

[English](skill-compositions.md) | [繁體中文](skill-compositions.zh-TW.md) | [日本語](skill-compositions.ja.md) | [한국어](skill-compositions.ko.md) | [Español](skill-compositions.es.md) | [Português (BR)](skill-compositions.pt-BR.md) | [हिन्दी](skill-compositions.hi.md)

> **Fonte da verdade:** a versão em inglês é o original. Quando o comportamento de um skill mudar, atualize primeiro o inglês e depois sincronize as traduções.


## 1. Escolha um fluxo de trabalho (Choose a Workflow)

Estes prompts são **lançadores de fluxo de trabalho interativos**, não automação do lado do servidor. Ao escolher um, instruções estruturadas são adicionadas à conversa. O agente hospedeiro precisa de acesso a arquivos, terminal e Git, e chama `read_skill` em cada fase. O fluxo pausa e espera a sua decisão nos pontos de aprovação do design, revisão do plano e escolha de encerramento da branch.

| Objetivo | MCP Prompt | O que faz |
| :--- | :--- | :--- |
| Construir uma funcionalidade nova | `feature-pipeline` | Inicia o fluxo interativo completo de desenvolvimento de funcionalidades. |
| Investigar e corrigir um bug complexo | `structured-debug` | Inicia o fluxo de depuração estruturada. |
| Planejar uma refatoração grande ou migração | `skill-composition` com um cenário de refatoração | Recomenda o Pipeline 3. Ainda não há um prompt lançador dedicado. |
| Estabilizar um código legado | `skill-composition` com um cenário legado | Recomenda o Pipeline 4. Ainda não há um prompt lançador dedicado. |
| Otimizar, hotfix, spike, retomar trabalho, responder a revisão, trabalho que não é backend | Veja "Receitas por cenário (Scenario Recipes)" na seção 4 | `skill-composition` indica a receita adequada quando o cenário usa essas palavras (por exemplo "hotfix", "optimize", "prototype"). |
| Corrigir um bug pequeno e bem entendido | `skill-composition` com um cenário como "quick fix: ..." | Recomenda o Pipeline 5 (Quick Fix) quando há um sinal claro de "pequeno/rápido". Um cenário genérico de "corrigir um bug" continua indo para o Pipeline 2. Não há prompt lançador dedicado. |

A forma de invocação que funciona em todos os clientes é o **menu de MCP Prompts** do cliente. Os nomes dos slash commands variam por cliente, e mencionar o nome de um prompt no chat não garante que o cliente o carregue.

O mesmo guia é exposto aos clientes MCP como `guide://superpowers/skill-compositions`. Para economizar contexto, leia apenas uma parte: `guide://superpowers/skill-compositions/index` lista as seções e `guide://superpowers/skill-compositions/<section>` retorna um único pipeline ou receita.

### Escolher pelo tamanho da tarefa (Pick by Task Size)

Comece pelo pipeline mais leve que cubra o risco e suba apenas quando a situação exigir.

| Situação | O que usar |
| :--- | :--- |
| Erro de digitação, comentário ou mudança só de documentação sem alteração de comportamento | Sem pipeline: edite e execute `verification-before-completion` se houver verificações. |
| Um bug reproduzível com uma área de causa conhecida | Pipeline 5 (Quick Fix) |
| Várias falhas, testes instáveis, causa desconhecida ou um incidente em produção | Pipeline 2 |
| Funcionalidade ou módulo novo | Pipeline 1 |
| Mudar a estrutura preservando o comportamento | Pipeline 3 (antes, o Pipeline 4 se a área não tiver testes) |
| Código legado sem testes ou com testes inconsistentes | Pipeline 4 |

**Regras de escalonamento:**
- O Pipeline 5 vira o Pipeline 2 quando a primeira hipótese falha e a causa raiz continua desconhecida, ou quando `systematic-debugging` diz "questione a arquitetura" após três correções que falharam.
- O Pipeline 5 vira o Pipeline 1 quando a correção se revela dependente de comportamento novo ou de mudança de interface.
- O Pipeline 4 leva ao Pipeline 3: depois que os testes de caracterização fixam o comportamento atual, a refatoração pode avançar sobre uma rede de segurança de verdade.

### Pré-requisitos (Prerequisites)

- Execute em uma sessão de agente com acesso ao repositório, aos arquivos, ao terminal e ao Git.
- Criar worktrees exige um repositório Git e permissão para criar branches e diretórios.
- `subagent-driven-development` exige ferramentas multiagente fornecidas pelo hospedeiro. Se não estiverem disponíveis, `feature-pipeline` usa `executing-plans` como alternativa inline.
- Fazer push, abrir pull requests, fazer merge e limpezas destrutivas continuam sendo decisões explícitas suas.

## 2. Por que as composições de skills importam (Why Skill Compositions Matter)

Os 15 skills centrais do `superpowers-mcp` cobrem todo o ciclo de vida do desenvolvimento de software, da exploração de requisitos e planejamento a TDD, depuração, verificação, revisão de código e integração de branches. Cada skill é uma ferramenta precisa; o que você precisa na prática é de **orquestração do fluxo de trabalho**. As composições de skills transformam a interação improvisada com a IA em pipelines disciplinados, repetíveis e com salvaguardas.

---

## 3. Princípios arquiteturais centrais (Core Architectural Principles)

Ao combinar skills, respeite sempre estes cinco mecanismos de segurança:

1. **Isolamento primeiro (Git Worktree):** ao coordenar subagentes ou depurar hipóteses em paralelo, use sempre `superpowers:using-git-worktrees` para evitar conflitos no sistema de arquivos e contaminação do espaço de trabalho.
2. **Orientado a testes por padrão (TDD):** não altere código sem um teste que falhe (Red-Green-Refactor). Isso garante segurança contra regressões.
3. **Portões de revisão em dois níveis:** não pule a checagem de conformidade com a especificação por tarefa nem a revisão da branch por funcionalidade (`requesting-code-review` / `receiving-code-review`).
4. **Verificação completa antes de concluir:** antes de declarar algo concluído ou de fazer merge de uma branch, execute a suíte de testes completa do projeto, o verificador de tipos e o linter (`verification-before-completion`).
5. **Limite de segurança remoto (apenas commits locais):** mantenha os commits locais e não faça push/pull/fetch a menos que o plano ou seu parceiro humano mande. Ao criar uma branch a partir de uma ref compartilhada, use `--no-track` (ou `--unset-upstream` antes do primeiro commit) para que a branch de funcionalidade não acompanhe a branch compartilhada. Nunca reescreva uma branch compartilhada; o único reparo que você pode fazer por conta própria é `git revert`.

---

## 4. Cinco pipelines de fluxo de trabalho padrão (Five Standard Workflow Pipelines)

**Ponto de entrada:** todos os pipelines operam sob `using-superpowers`, que o prompt `session-start` injeta: classifica primeiro cada tarefa (responder diretamente, carregar um skill ou executar um pipeline; na dúvida, o nível mais alto). Ou seja, os pipelines são escolhidos por essa regra, não de memória. Os diagramas mostram o caminho feliz; quando um portão falhar, siga "Laços de falha (Failure Loops)" no fim desta seção.

### Pipeline 1: Desenvolvimento de funcionalidades de ponta a ponta (Feature Development Pipeline)
**Ideal para:** funcionalidades novas, módulos grandes, melhorias de subsistemas centrais.

```mermaid
flowchart LR
    F1[brainstorming] --> F2[writing-plans]
    F2 --> F3[using-git-worktrees]
    F3 --> F4["subagent-driven-development / executing-plans (with TDD)"]
    F4 --> F5[verification-before-completion]
    F5 --> F6[requesting-code-review]
    F6 --> F7[finishing-a-development-branch]
```

| Passo | Skill | Papel e entregável |
| :--- | :--- | :--- |
| **1. Requisitos e design** | `brainstorming` | Esclarece intenção, restrições e casos de borda, e entrega uma especificação de design (Design Spec) ajustando o processo ao tamanho do trabalho (uma mudança que cabe em uma mensagem dispensa documento de design). |
| **2. Redação do plano** | `writing-plans` | Divide a especificação em tarefas pequenas e testáveis, cada uma com um Recommended Skill. |
| **3. Isolamento do espaço de trabalho** | `using-git-worktrees` | Cria um Git worktree isolado que protege a branch principal e o trabalho em andamento. |
| **4. Execução das tarefas** | `subagent-driven-development` ou `executing-plans` | Executa com subagentes novos se o hospedeiro permitir, ou inline caso contrário. As tarefas de implementação carregam `test-driven-development` (Red ➔ Green ➔ Refactor). |
| **5. Verificação da suíte completa** | `verification-before-completion` | Executa todos os testes, o linter e a checagem de tipos. Sem comando de testes, reabre o entregável e confere cada parte do pedido. |
| **6. Revisão adversarial** | `requesting-code-review` | Monta um pacote de revisão e faz uma revisão abrangente do código e da arquitetura. |
| **7. Encerramento da branch** | `finishing-a-development-branch` | Registra os achados adiados (no checklist da PR ou em um arquivo de follow-ups commitado), apresenta as opções de merge/PR/manter e executa só a que você escolher. |

---

### Pipeline 2: Resolução estruturada de problemas e depuração de múltiplas falhas (Structured Troubleshooting Pipeline)
**Ideal para:** bugs complexos, testes instáveis, várias falhas de testes, incidentes em produção.

```mermaid
flowchart LR
    D1[systematic-debugging] --> D2[using-git-worktrees]
    D2 --> D3[dispatching-parallel-agents]
    D3 --> D4[test-driven-development]
    D4 --> D5[verification-before-completion]
    D5 --> D6[requesting-code-review]
    D6 --> D7[finishing-a-development-branch]
```

1. **`systematic-debugging`:** investiga a causa raiz e divide as falhas em hipóteses que podem ser testadas de forma independente.
2. **`using-git-worktrees`:** prepara worktrees isolados para a investigação em paralelo, para que os testes não interfiram entre si.
3. **`dispatching-parallel-agents`:** envia subagentes em paralelo para validar ou descartar cada hipótese.
4. **`test-driven-development`:** escreve o menor teste de reprodução que falhe antes de fazer a correção direcionada.
5. **`verification-before-completion`:** confirma que todos os testes do repositório passam com uma saída limpa.
6. **`requesting-code-review`** (e `receiving-code-review`): revisa o diff da correção, confirma que os testes de regressão defensivos são suficientes e resolve todos os achados.
7. **`finishing-a-development-branch`:** faz merge da branch de correção e remove os worktrees temporários para deixar o espaço de trabalho limpo.

---

### Pipeline 3: Refatoração grande e migração de sistemas (Large Refactoring & Migration Pipeline)
**Ideal para:** refatorações de arquitetura, migrações de framework, separação de serviços.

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

1. **`brainstorming`:** define os contratos de interface, a estratégia de migração e o critério para conferir a equivalência de comportamento.
2. **`writing-plans` (modo Skeleton-First):** projeta primeiro a fatia de ponta a ponta mais fina que atravessa todos os subsistemas.
3. **`using-git-worktrees`:** prepara um worktree de migração dedicado e de longa duração.
4. **`test-driven-development` (proteção de caracterização):** antes de tocar o código que será refatorado, fixe seu comportamento atual com testes de caracterização que passem sobre o código sem modificações. Coloque-os como as primeiras tarefas do plano para que toda tarefa de refatoração seguinte seja conferida contra eles. Se a área já tem cobertura confiável, não escreva testes novos: registre a suíte que passa como linha de base. Se a área quase não tem testes, execute antes o Pipeline 4.
5. **`subagent-driven-development`:** executa as tarefas de refatoração incremental com portões de revisão obrigatórios por tarefa. Um teste de caracterização vermelho significa que o comportamento mudou: pare antes de editar o teste e decida se a mudança é intencional.
6. **`verification-before-completion`** + **`requesting-code-review`:** verificação completa de regressão e revisão da arquitetura.
7. **`finishing-a-development-branch`:** faz merge da branch de migração e limpa o worktree para concluir a entrega.

---

### Pipeline 4: Rede de segurança para código legado (Legacy Codebase Safety Net)
**Ideal para:** código legado sem testes automatizados ou com padrões inconsistentes.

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

1. **`brainstorming`:** identifica os caminhos de negócio críticos e os módulos de maior risco.
2. **`writing-plans`:** cria o roteiro para adicionar testes de caracterização e de limites.
3. **`using-git-worktrees`:** trabalha em um worktree isolado para que os testes novos e as correções de defeitos não cheguem à branch principal antes da revisão.
4. **`test-driven-development`:** usa a proteção de caracterização do TDD (mutar → ver falhar → restaurar pelo VCS → manter verde) para escrever testes golden-master e de regressão sobre o comportamento existente.
5. **`systematic-debugging`:** investiga a causa raiz dos defeitos ocultos que aparecerem ao estabelecer a linha de base de testes.
6. **`verification-before-completion`:** consolida a barreira de testes automatizados no CI.
7. **`requesting-code-review`:** revisa os testes adicionados como entregável. Eles fixam o comportamento real e não detalhes de implementação? Cada defeito corrigido tem um teste que falha sem a correção?
8. **`finishing-a-development-branch`:** apresenta as opções de merge/PR/manter e limpa o worktree. Se o próximo passo é uma refatoração, continue com o Pipeline 3 a partir da linha de base concluída.

---

### Pipeline 5: Quick Fix
**Ideal para:** um único bug reproduzível com escopo conhecido, em que o custo de um worktree completo, do envio multiagente e do ritual de branches supera o da própria correção.

```mermaid
flowchart LR
    Q1[systematic-debugging] --> Q2[test-driven-development]
    Q2 --> Q3[verification-before-completion]
    Q3 -. "regression or new failure" .-> Q1
```

1. **`systematic-debugging`:** reproduz a falha e confirma a causa raiz antes de mudar qualquer coisa. Não pule este passo mesmo que a correção pareça óbvia.
2. **`test-driven-development`:** escreve um teste que falhe e reproduza o bug, faz a menor mudança que o deixe verde e refatora só se for preciso.
3. **`verification-before-completion`:** executa a suíte de testes completa, a checagem de tipos e o linter, não apenas o teste novo.

**Permaneça neste pipeline apenas enquanto tudo isto for verdade:** há uma única causa raiz suspeita, não há mudança de interface ou de comportamento além do bug e não é preciso investigar em paralelo. Caso contrário, escale como descrito em "Escolher pelo tamanho da tarefa". Mantenha os commits locais; push, PR e merge continuam sendo decisões explícitas suas, como nos demais pipelines.

---

### Receitas por cenário (Scenario Recipes)

As receitas são cadeias leves com os mesmos skills para situações que os cinco pipelines não nomeiam. Todas mantêm os princípios de segurança da seção 3. Os skills entre parênteses são opcionais.

**Engenharia do dia a dia**

| Receita | Cadeia | Regra-chave |
| :--- | :--- | :--- |
| **Otimização de desempenho (Performance Optimization)** | `systematic-debugging` (medir e fazer profiling) ➔ `using-git-worktrees` ➔ `test-driven-development` (fixar o comportamento, adicionar uma checagem de orçamento) ➔ `verification-before-completion` ➔ `requesting-code-review` | Não mude nada sem um número de referência. Execute o mesmo comando depois e informe os números de antes e depois. O comportamento deve continuar idêntico. |
| **Resposta a revisão (Review Feedback Response)** | `receiving-code-review` ➔ `test-driven-development` ou `systematic-debugging` por achado ➔ `verification-before-completion` ➔ `requesting-code-review` sobre o diff da correção | Verifique cada achado contra o código antes. Se uma sugestão estiver errada, rebata com argumentos. Implemente os achados um de cada vez. |
| **Atualização de dependência ou runtime (Dependency or Runtime Upgrade)** | `using-git-worktrees` ➔ `verification-before-completion` (linha de base verde) ➔ atualizar ➔ `systematic-debugging` para cada quebra (`dispatching-parallel-agents` se as quebras forem independentes) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | Suba uma coisa de cada vez. Um cenário com "upgrade" recomenda o Pipeline 3; use esta receita quando só a dependência muda e o comportamento não deveria mudar. |
| **Hotfix em produção (Production Hotfix)** | `systematic-debugging` ➔ `test-driven-development` (reprodução mínima que falha) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | O Pipeline 5 mais uma revisão e um encerramento de branch obrigatórios. Entregue a menor mudança e continue a correção de fundo pelo Pipeline 2. |
| **Spike / protótipo (Spike / Prototype)** | `brainstorming` (a pergunta que o spike responde) ➔ `using-git-worktrees` (descartável) ➔ explorar ➔ anotar a resposta | Pular o TDD em código descartável exige o aval do seu parceiro humano. O código do spike nunca sofre merge: inicie o Pipeline 1 a partir da resposta. Só se descarta quando o parceiro humano pede. |
| **Retomar trabalho interrompido (Resume Interrupted Work)** | `using-superpowers` ➔ ler o plano, a especificação e o ledger ➔ `using-git-worktrees` (confirmar que é o espaço correto) ➔ `executing-plans` ou `subagent-driven-development` a partir da primeira tarefa incompleta ➔ `verification-before-completion` | O ledger é a memória: execute de novo os testes de linha de base antes de continuar e não refaça tarefas já registradas no ledger. |

**Além do código backend**

| Receita | Cadeia | Regra-chave |
| :--- | :--- | :--- |
| **Mudança de frontend / UI (Frontend / UI Change)** | `brainstorming` (estados, acessibilidade, responsivo) ➔ `using-git-worktrees` ➔ `test-driven-development` (lógica e comportamento de componentes) ➔ `verification-before-completion` ➔ `requesting-code-review` | A verificação inclui rodar o app e usar o fluxo alterado, não só a suíte de testes. |
| **Dados / ML / análise (Data / ML / Analytics)** | `brainstorming` (hipótese, métrica, conjunto de dados) ➔ `test-driven-development` (transformações sobre fixtures pequenas) ➔ `verification-before-completion` ➔ `requesting-code-review` | Execute de novo de ponta a ponta com sementes fixas e registre os números. Afirmações sobre resultados precisam da saída da nova execução. |
| **Infraestrutura / configuração (Infrastructure / Config)** | `brainstorming` (raio de impacto, rollback) ➔ `using-git-worktrees` ➔ `verification-before-completion` (saída de dry-run ou plan) ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | Aplicar em um ambiente real é uma decisão explícita sua, como um push ou merge. |
| **Revisão de segurança (Security Review)** | `security-review` (mapa, varreduras, verificação, declaração de cobertura) ➔ `systematic-debugging` + `test-driven-development` (cada achado confirmado) ➔ `verification-before-completion` | É uma revisão de código, não um teste de penetração: termina com o que foi e o que não foi verificado, e nunca diz «seguro». Rotacione primeiro os segredos vazados. |
| **Correção de segurança (Security Fix)** | `systematic-debugging` (reproduzir) ➔ `test-driven-development` (teste de regressão que falha diante do defeito) ➔ `verification-before-completion` ➔ `requesting-code-review` | Siga seu próprio processo de divulgação antes de colocar detalhes em um commit ou PR público. |
| **Documentação, pesquisa, escrita (Docs, Research, Writing)** | `brainstorming` (leitor, escopo) ➔ `writing-plans` (trabalhos longos) ➔ `verification-before-completion` ➔ `requesting-code-review` | Não há comando de testes: reabra o entregável e confira cada parte do pedido. |
| **Criação de skills (Skill Authoring)** | `writing-skills` ➔ testar o skill com cenários realistas ➔ `requesting-code-review` | Trate skills como código: não escreva um skill sem um cenário que falhe primeiro. |

---

### Laços de falha (Failure Loops)

Os diagramas mostram o caminho feliz. Quando um portão falhar, não avance à força: volte à fase que pode consertá-lo.

| Portão que falha | Volte para | Regra |
| :--- | :--- | :--- |
| A revisão do design ou o `builder-check` encontra uma lacuna | `brainstorming` | Corrija a especificação de design e execute a checagem de novo. |
| `plan-reviewer` rejeita o plano | `writing-plans` | Corrija o plano e revise de novo. |
| Um teste novo passa antes de mudar o código | `test-driven-development` | Conserte o teste: primeiro ele precisa falhar pela razão certa. |
| A revisão por tarefa encontra problemas (`subagent-driven-development`) | A mesma tarefa | Rodada de correção e depois um `sdd-re-review` delimitado. Limite de 5 rodadas; ao atingi-lo, julgue cada achado em aberto e registre no ledger. |
| A verificação falha | O passo que fez a mudança | Se a causa não estiver clara, vá para `systematic-debugging`. Não declare como concluído. |
| A revisão de código tem achados bloqueantes | `receiving-code-review` e depois corrigir | Execute a verificação de novo e peça nova revisão sobre o diff da correção. |
| Três correções que falharam em `systematic-debugging` | `brainstorming` | Questione a arquitetura em vez de tentar uma quarta correção. |

---

### Meta skill: forense de sessões (Session Forensics)

Fora dos cinco pipelines, **`diagnosing-superpowers`** reconstrói o que deu errado em sessões passadas a partir das transcrições em disco. Ele entrevista, identifica as sessões, produz um relatório de analistas em paralelo com evidências citadas e, opcionalmente, um pacote anonimizado ou um rascunho de issue do GitHub. Use quando uma sessão ignorou o plano, repetiu trabalho ou produziu um resultado inexplicável. O servidor MCP serve apenas o conteúdo do skill; o agente lê as transcrições com suas próprias ferramentas, então elas nunca cruzam o limite do servidor.

---

## 5. Esquema de metadados de skills orientado pelo plano (Plan-Driven Skill Metadata Schema)

Os planos produzidos por `writing-plans` especificam um skill recomendado por tarefa:

```markdown
### Task 1: Implementar o middleware de autenticação por token (Token Authentication Middleware)

**Files:**
- Create: `src/auth/jwt.ts`
- Test: `tests/auth/jwt.test.ts`

**Recommended Skill:** `superpowers:test-driven-development` (or relevant skill)

**Checklist:**
- [ ] 1. Escrever os testes que falham para assinaturas expiradas e inválidas (FAIL) — verify with: `npm test`
- [ ] 2. Implementar a verificação mínima da assinatura (PASS) — verify with: `npm test`
- [ ] 3. Refatorar com segurança de tipos estrita — verify with: `npx tsc --noEmit`
```

### Protocolo de despacho do controlador para o subagente
Quando um agente controlador despacha um subagente para uma tarefa:
1. O controlador lê o `Recommended Skill` indicado na tarefa do plano.
2. O controlador instrui o subagente a carregar esse skill com `read_skill(skill_name)` (passe antes `section: "outline"` para carregar só as seções necessárias).
3. O subagente executa a tarefa seguindo a metodologia rigorosa desse skill (por exemplo, Red-Green-Refactor).

---

## 6. Referência de MCP Prompts nativos

O `superpowers-mcp` oferece MCP prompts nativos prontos para uso nas suas IDEs (Cursor, Antigravity, VS Code, Devin Desktop):

| MCP Prompt | Argumentos | Finalidade |
| :--- | :--- | :--- |
| **`feature-pipeline`** | `feature_name` obrigatório, `requirements` opcional | Lançador interativo para iniciar o desenvolvimento de uma funcionalidade de ponta a ponta. |
| **`structured-debug`** | `issue_description`, `failing_tests` | Lançador interativo para iniciar a depuração sistemática e, opcionalmente, uma investigação multiagente. |
| **`skill-composition`** | `scenario` | Recomenda dinamicamente a composição de skills adequada para tarefas de funcionalidades, depuração, refatoração e código legado. O texto do cenário pode estar em inglês, chinês, japonês, coreano, espanhol ou português; se nada corresponder, o prompt avisa e lista todos os pipelines. |
| **`session-start`** | - | Injeta o contexto base do Superpowers e as regras de invocação de skills. |
| **`sdd-implementer`** | `brief_file`, `task_name`, ... | Modelo de prompt do subagente implementador de tarefas SDD. |
| **`sdd-task-reviewer`** | `brief_file`, `report_file`, `review_file`, ... | Modelo de prompt do revisor de especificação e qualidade por tarefa no SDD. |
| **`sdd-re-review`** | `brief_file`, `review_file`, `previous_findings`, ... | Modelo de prompt do revisor delimitado para as rodadas de correção do SDD. |
| **`builder-check`** | `design_file, domain` | Prompt de builder-check com olhar novo: o builder lê o design aprovado e lista as perguntas que ainda precisa fazer. |
| **`plan-reviewer`** | `plan_file`, `spec_file` | Modelo de prompt do revisor adversarial do plano de implementação. |

---

## 7. Guia de uso prático (Practical Usage Guide)

Depois de instalar o `superpowers-mcp`, comece por um MCP prompt nativo e deixe que suas instruções carreguem os skills necessários.

### Método A: menu de MCP Prompts (recomendado)
Em um cliente com suporte a MCP prompts:
1. Confirme que o servidor MCP `superpowers` que você configurou está conectado.
2. **Desenvolver uma funcionalidade nova:** escolha `feature-pipeline` e informe `feature_name` e, se quiser, `requirements`.
3. **Resolver problemas e corrigir bugs:** escolha `structured-debug` e cole o log de erros ou o nome do teste que falha.
4. **Tarefas personalizadas ou de arquitetura:** escolha `skill-composition` para que a IA recomende o melhor pipeline para a sua situação.

Alguns clientes também oferecem slash commands com namespace. Consulte o seletor de prompts para ver a sintaxe exata.

### Método B: alternativa em linguagem natural
Você também pode pedir ao agente que siga um fluxo nomeado, mas não há garantia de que o cliente carregue o MCP prompt nativo. Para uso confiável, escolha-o no menu de MCP Prompts:
- *"Siga o `feature-pipeline` para construir [nome da funcionalidade]."*
- *"Execute o fluxo `structured-debug` para este erro: [cole o erro / o stack trace]"*
- *"Use o Refactoring Pipeline de `docs/skill-compositions.pt-BR.md` para refatorar [módulo]."*

### 💬 Exemplo do fluxo de conversa (passo a passo):
```text
[Você]: (Escolhe `feature-pipeline` e informa "sistema de pagamento com códigos de cupom")
[IA]: (Carrega brainstorming com `read_skill`) "Os cupons expiram? Podem ser combinados com promoções do site inteiro?"
[Você]: "Expiram e não podem ser combinados."
[IA]: (Carrega `writing-plans` depois da aprovação do design) "Criei o plano em docs/superpowers/plans/.... Por favor, revise."
[Você]: "Parece bom. Pode seguir."
[IA]: (Worktree ➔ SDD ou alternativa inline ➔ TDD ➔ verificação ➔ revisão ➔ opções de encerramento da branch)
[IA]: "Todas as tarefas e a suíte de testes completa passam, e a revisão está limpa. A branch está pronta para merge!"
```
