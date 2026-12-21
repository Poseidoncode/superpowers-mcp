# Guia de Uso do Toolpack Superpowers MCP

[English](README.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português (BR)](README.pt-BR.md) | [हिन्दी](README.hi.md)

[![Versão](https://img.shields.io/badge/version-7.1.2-blue.svg)](https://github.com/Poseidoncode/superpowers-mcp)
[![Licença](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Este documento resume as informações e instruções de uso para empacotar as skills do Superpowers e o sistema de fluxos de trabalho autônomos em um servidor **Model Context Protocol (MCP)** independente, de alta performance e seguro.

---

## 🚀 Como instalar e usar

### Ambientes e plataformas compatíveis

- **Editores de código e IDEs com IA**: **Antigravity (AGY)**, **Cursor**, **VSCode** (GitHub Copilot), **VSCode Insiders** (GitHub Copilot), **Devin Desktop**, **Trae**, **Cline**, **Kilo Code**, **Qoder**, **Kiro**, **MiniMax Code Desktop** (configuração manual), **Codex**.
- **Aplicativos de desktop e plataformas de agentes IA**: **Claude Desktop**, **Pi Desktop**, **QwenPaw**, **Hermes Desktop**, **Kimi Work**, **Goose**, **OpenClaw**.
- **Plataformas de IA locais e auto-hospedadas**: **AnythingLLM**, **LibreChat**.

### Recursos MCP fornecidos

| Recurso do protocolo | Itens / Quantidade | Descrição |
| :--- | :--- | :--- |
| **Tools** | `list_skills`, `read_skill` | Descubra, pesquise e carregue as instruções completas e checklists de cada skill sob demanda. |
| **Prompts** | 9 Native Prompts | `session-start`, `feature-pipeline`, `structured-debug`, `skill-composition`, `sdd-implementer`, `sdd-task-reviewer`, `sdd-re-review`, `builder-check`, `plan-reviewer` |
| **Resources** | 16 Skill URIs + 1 Guide | `skill://superpowers/<skill-name>` além de `guide://superpowers/skill-compositions` |

### Conversando com o agente de IA (uso básico)

Depois de instalado ou configurado, seu cliente MCP consegue descobrir as tools, prompts e resources do Superpowers. Os prompts MCP são invocados pelo usuário; selecione um no menu de MCP Prompts do seu cliente. O carregamento das skills depende então do agente seguir o prompt selecionado e chamar `read_skill`.

**Exemplos básicos de interação:**
- **Inicializar a disciplina de engenharia:** "Aplique o prompt `session-start`" (injeta as regras e o contexto do Superpowers)
- **Descobrir as skills disponíveis:** "Liste todas as skills do superpowers"
- **Carregar uma skill atômica:** "Use o `read_skill` para carregar a skill `brainstorming` e me ajude a explorar os requisitos"

---

## ⚡ Configuração direcionada com um clique

Para começar a usar o Superpowers na hora, sem modificações intrusivas em segundo plano, use nossa ferramenta de configuração com um clique, **direcionada e respeitosa com a privacidade**.

> [!NOTE]
> **Execute de qualquer diretório**: você NÃO precisa clonar este repositório nem navegar até uma pasta específica. Você pode executar estes comandos diretamente de **qualquer diretório** no seu terminal. O instalador mira automaticamente os arquivos de configuração globais no seu diretório home (`~`), ativando o Superpowers em todos os seus workspaces na hora.

ChatWise e Cherry Studio exigem importação manual, consulte o [guia de importação para desktop](docs/desktop-setup.md).

### 1. Escolha seu agente / editor de IA (comando direcionado)

Selecione seu cliente e execute o comando correspondente no terminal:

| Plataforma / Cliente | SOs suportados | Comando de configuração com um clique | Local da configuração global |
| :--- | :--- | :--- | :--- |
| **LM Studio** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target lmstudio` | `~/.lmstudio/mcp.json` |
| **Roo Code (VS Code Desktop)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target roo` | `.../rooveterinaryinc.roo-cline/settings/mcp_settings.json` |
| **Antigravity (Google DeepMind)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target antigravity` | `~/.gemini/config/mcp_config.json` |
| **Pi Desktop / Pi Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target pi-desktop` | `~/.pi/agent/mcp.json` |
| **Cursor** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cursor` | `~/.cursor/mcp.json` |
| **GitHub Copilot (VS Code)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot` | `Code/User/mcp.json` *(esquema `servers` do VS Code)* |
| **GitHub Copilot (VS Code Insiders)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot-insiders` | `Code - Insiders/User/mcp.json` *(esquema `servers` do VS Code)* |
| **Hermes Desktop / Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target hermes` | `~/.hermes/config.yaml` *(Win: `%LOCALAPPDATA%\hermes`)* |
| **Kimi Work / Kimi Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kimi` | `~/.kimi-code/mcp.json` |
| **Claude Desktop** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target claude` | `Claude/claude_desktop_config.json` |
| **Devin Desktop (antes Windsurf)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target devin` | `~/.config/devin/mcp_config.json` *(ou `windsurf`)* |
| **QwenPaw (estação pessoal de agentes)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qwenpaw` | `~/.qwenpaw/config.json` *(apelidos: `copaw`)* |
| **Cline (VS Code / CLI)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cline` | `.../saoudrizwan.claude-dev/settings/cline_mcp_settings.json` |
| **Kilo Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kilo` | `~/.config/kilo/kilo.jsonc` *(esquema nativo `mcp`)* |
| **Qoder** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qoder` | `~/.qoder/settings.json` |
| **Kiro** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kiro` | `~/.kiro/settings/mcp.json` |
| **Trae** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target trae` | `.../Trae/User/mcp.json` *(compatível com Trae CN)* |
| **Codex** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target codex` | `~/.codex/config.toml` *(TOML `[mcp_servers]`)* |
| **OpenClaw** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target openclaw` | `~/.openclaw/openclaw.json` *(JSON5 `mcp.servers`)* |
| **Goose** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target goose` | `~/.config/goose/config.yaml` *(Win: `%APPDATA%\Block\goose\config\config.yaml`)* |

*(Se você usa Bun, adicione `--bun` para inicialização mais rápida, ex. `npx -y superpowers-mcp setup --target cursor --bun`)*

---

### 2. Configuração via Curl ou PowerShell

- **macOS / Linux (via Curl com target explícito):**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.sh | bash -s -- --target cursor
  ```

- **Windows (via PowerShell com target explícito):**
  ```powershell
  & ([scriptblock]::Create((irm https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.ps1))) -Target cursor
  ```

> [!IMPORTANT]
> **Segurança**: o servidor MCP não tem autenticação em nível de aplicativo (modelo de confiança stdio local). Instaladores por pipe `curl`/`irm` seguem o branch mutável `main`; prefira clonar o repositório e executar `./scripts/install.sh` / `.\scripts\install.ps1`, ou fixe uma tag de release. Diretórios `SKILLS_PATH` personalizados são tratados como instruções confiáveis do agente. Detalhes em [`SECURITY.md`](SECURITY.md).

#### Flags avançadas:
- `--dry-run`: Mostra as mudanças sem gravar no disco.
- `--remove`: Remove com segurança a configuração do Superpowers do cliente selecionado.
- `--backup`: Cria um backup `.bak` com timestamp antes de modificar (padrão: desativado, poluição zero).
- `--bun`: Usa `bunx` em vez de `npx` na configuração gerada.
- `--target <name>`: Nome explícito do alvo (apelidos suportados, ex. `code`, `vscode`, `kimi-code`).

---

## 🛠️ Configuração manual do MCP

Se preferir configurar manualmente, adicione as configurações abaixo ao seu IDE ou cliente MCP (ex. Cursor, Antigravity, VSCode, AnythingLLM, etc.).

### Método: NPX / BUNX (recomendado)

É a forma mais fácil, pois resolve os caminhos automaticamente.

#### Usando Bun (mais rápido)
```json
{
  "superpowers": {
    "command": "bunx",
    "args": ["superpowers-mcp@7.1.2"]
  }
}
```

#### Usando Node/NPM
```json
{
  "superpowers": {
    "command": "npx",
    "args": ["-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

#### Windows (Node/NPM)

Os executores de pacotes do Windows são shims de comando; use o wrapper `cmd.exe` gerado por `setup --print-config`.

```json
{
  "superpowers": {
    "command": "cmd.exe",
    "args": ["/d", "/s", "/c", "npx", "-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

Para Bun, execute `--print-config --bun`.

---

## 🔄 Composição de skills e pipelines de workflow

Para tarefas complexas de engenharia, use estes **lançadores interativos de workflow**. Eles iniciam um processo guiado pelo agente e pausam nas decisões de design, revisão do plano e finalização do branch; não executam no servidor nem de forma autônoma. Veja o [`Guia de Composição de Skills`](docs/skill-compositions.pt-BR.md) publicado, também disponível como resource MCP `guide://superpowers/skill-compositions`.

### 1. Pipeline de desenvolvimento de novas features
```
brainstorming ➔ writing-plans ➔ using-git-worktrees ➔ subagent-driven-development (TDD) ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **Como iniciar:** Selecione `feature-pipeline` no menu de MCP Prompts do seu cliente e informe `feature_name` mais `requirements` opcional.
- **Fluxo:** Esclarece requisitos (Spec) ➔ aguarda aprovação do design ➔ cria um plano revisável ➔ aguarda aprovação do plano ➔ isola um worktree ➔ implementa com SDD ou o fallback inline e TDD ➔ verifica ➔ revisa ➔ pergunta como finalizar o branch.
- **Fallback:** Se o host não tiver ferramentas multiagente, o workflow usa `executing-plans` em vez de dizer que despacha subagentes.

### 2. Pipeline estruturada de troubleshooting
```
systematic-debugging ➔ using-git-worktrees ➔ dispatching-parallel-agents ➔ test-driven-development ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **Como iniciar:** Selecione `structured-debug` no menu de MCP Prompts do seu cliente e informe o problema ou os testes que falham.
- **Fluxo:** Levanta hipóteses de causa raiz ➔ isola worktrees para agentes paralelos ➔ cria testes de reprodução que falham ➔ aplica a correção pontual ➔ confirma zero regressões ➔ revisa a correção ➔ finaliza o branch.

### 3. Guia dinâmico de workflows
- **Como iniciar:** Selecione `skill-composition` para obter um workflow recomendado para refatoração, migração ou codebase legado. Esses cenários não têm prompts lançadores dedicados no momento.
- **Fluxo:** Recomenda dinamicamente a composição ideal de múltiplas skills para grandes refatorações, redes de segurança de migração ou onboarding:
  - **Refatoração e migração grandes:** `brainstorming` ➔ `writing-plans (skeleton-first)` ➔ `using-git-worktrees` ➔ `subagent-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`
  - **Rede de segurança para código legado:** `brainstorming` ➔ `writing-plans` ➔ `test-driven-development (characterization)` ➔ `systematic-debugging` ➔ `verification-before-completion`
  - **Quick Fix (Pipeline 5):** `systematic-debugging` ➔ `test-driven-development` ➔ `verification-before-completion` para um único bug reproduzível em uma área conhecida; só é recomendado diante de um sinal explícito de tarefa pequena ou rápida.
  - **Receitas por cenário:** variantes mais leves para hotfixes, desempenho, resposta a revisões, spikes, retomada de trabalho, atualizações, frontend, dados, infraestrutura, correções de segurança, documentação e criação de skills. Leia só uma parte com `guide://superpowers/skill-compositions/<section>` (índice: `guide://superpowers/skill-compositions/index`).


---

## 📋 Visão geral das skills (16 skills principais e cenários)

Para ajudar você a escolher a skill certa, estruturamos as 16 skills ao longo do ciclo de vida do software (SDLC), combinando capacidades principais e cenários recomendados pela comunidade:

| # | Fase do SDLC | Nome da skill | O que faz (propósito e valor principal) | Cenário recomendado |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **🚀 Planejamento e design** | **`brainstorming`** | **Requisitos e design de arquitetura**: Explora opções e restrições antes de codar; gera specs de design; inclui revisão de UI no navegador com Visual Companion. | Antes de começar qualquer feature nova ou grande mudança; evita pular direto para o código. |
| 2 | **🚀 Planejamento e design** | **`writing-plans`** | **Planejamento da implementação**: Decompõe specs em tarefas pequenas e testáveis, com skills recomendadas e referências exatas de arquivos. | Antes de refatorações multiarquivo, migrações complexas ou implementações grandes. |
| 3 | **💻 Implementação** | **`executing-plans`** | **Execução do plano na sessão**: Executa cada tarefa passo a passo na sessão atual e depois faz uma revisão do branch inteiro no final. | Execução de planos em lote dentro da mesma sessão, sem criar subagentes. |
| 4 | **💻 Implementação** | **`subagent-driven-development`** | **Desenvolvimento dirigido por subagentes (SDD)**: Despacha subagentes novos e isolados por tarefa, com revisões adversariais em duas camadas. | Modelo de execução recomendado para planos complexos, sem poluição de contexto. |
| 5 | **💻 Implementação** | **`test-driven-development`** | **Desenvolvimento guiado por testes (TDD)**: Aplica ciclos rigorosos de Vermelho ➔ Verde ➔ Refatoração, garantindo cobertura robusta. | Ao implementar features logicamente desafiadoras ou algoritmos críticos. |
| 6 | **🔍 Debugging** | **`systematic-debugging`** | **Debugging sistemático de causa raiz**: Decompõe erros complexos em hipóteses testáveis com experimentos de validação. | Diante de qualquer erro inesperado, falha de teste ou bug intermitente. |
| 7 | **🛡️ Qualidade e revisão** | **`verification-before-completion`** | **Verificação baseada em evidências**: Exige rodar toda a suíte de testes, linter e checagens de tipos. | Antes de dizer "funciona" ou "está pronto"; traz prova tangível de conclusão. |
| 8 | **🛡️ Qualidade e revisão** | **`requesting-code-review`** | **Início de code reviews**: Empacota diffs e relatórios para revisões multidimensionais de arquitetura e qualidade. | Antes de fazer merge de branches ou finalizar tarefas, para garantir integridade arquitetural. |
| 9 | **🛡️ Qualidade e revisão** | **`receiving-code-review`** | **Tratamento de feedback de revisão**: Avalia sistematicamente os comentários, aplica correções e registra as decisões. | Ao tratar findings de revisão de forma sistemática, sem perder contexto. |
| 10 | **🛡️ Qualidade e revisão** | **`finishing-a-development-branch`** | **Integração e limpeza do branch**: Gerencia PR/merge, limpa os worktrees do Git e remove branches temporários. | Quando todas as verificações passam, para integrar a feature no branch principal. |
| 11 | **🌿 Versionamento** | **`using-git-worktrees`** | **Isolamento físico com Git**: Cria diretórios worktree isolados para features ou debugging, evitando race conditions. | Ao trabalhar em tarefas concorrentes ou investigações paralelas multiagente. |
| 12 | **🤖 Agentes avançados** | **`dispatching-parallel-agents`** | **Orquestração de agentes em paralelo**: Despacha subagentes concorrentes em workspaces isolados para investigar várias hipóteses ao mesmo tempo. | Quando vários testes falham ou é preciso investigar teorias independentes em paralelo. |
| 13 | **🤖 Agentes avançados** | **`using-superpowers`** | **Fundamentos e disciplina do Superpowers**: Estabelece a disciplina obrigatória de descoberta e carregamento de skills e as regras de prioridade. | Carregado automaticamente no início da sessão para impor os padrões de engenharia. |
| 14 | **🤖 Agentes avançados** | **`writing-skills`** | **Criação e manutenção de skills**: Guia a criação, teste e empacotamento de novas skills do Superpowers. | Ao criar skills personalizadas ou melhorar instruções existentes. |
| 15 | **🤖 Agentes avançados** | **`diagnosing-superpowers`** | **Forense de sessão e relatórios**: Reconstrói o que deu errado na sessão a partir de transcrições em disco com evidências citadas; prepara pacotes anonimizados e issues do GitHub. | Quando uma sessão saiu do trilho e você precisa de evidência do porquê, ou de um relatório para os mantenedores. |
| 16 | **🛡️ Qualidade e revisão** | **`security-review`** | **Revisão de segurança**: Mapeia os pontos de entrada, executa varreduras de dependências e segredos (incluindo o histórico do git), verifica cada achado e termina com uma declaração de cobertura. Revisa código; não é um teste de penetração. | Antes de publicar código que lida com autenticação, entrada do usuário ou segredos; ao pedirem para verificar um app, API ou frontend quanto a problemas de segurança. |

## 🆕 Novidades recentes

### v7.1.2 (atual)

- **Setup a partir de um clone novo**: `scripts/install.sh` / `install.ps1` incluem um bundle de setup versionado, sem precisar de dependências de desenvolvimento. A configuração gerada para o cliente fixa `superpowers-mcp@7.1.2` (npx com `--prefer-offline`, ou `bunx` com `--bun`); execute o setup novamente após atualizar para avançar a versão fixada.
- **Brainstorming companion mais confiável**: um servidor por projeto por padrão, trava de inicialização atômica, verificação de atividade que detecta processos em segundo plano encerrados, URL `/health` autenticada que não prolonga o tempo de inatividade e logs mais claros para telas grandes demais.
- **Correções no roteamento de cenários**: `렉` (coreano) e `ラグ` (japonês) deixam de casar dentro de palavras como 디렉토리 ou フラグ, e `stuck` / `hang` / `freeze` só levam a Performance Optimization quando o sujeito é uma UI, app ou servidor.
- **Cache de skills**: o intervalo de revalidação de 5 s só vale quando todos os diretórios de skills são monitorados; com mais de 64 skills ele permanece em 1 s.

### v7.1.1

- **Node 20 ou superior é obrigatório** (mudança incompatível para as instalações): `engines.node` passou a `>=20` porque o Node 18 chegou ao fim da vida útil. A verificação de engines do npm rejeita o Node 18; a CI roda com Node 20 e 22.
- **Sincronização com upstream obra/superpowers v7.1.0**: criação de worktrees mais segura (verificação de `START_HEAD`, correção de um problema no zsh que sobrescrevia `PATH`), proteção de branch em `main`/`master`, limpeza de worktree bloqueada quando há arquivos nunca commitados, rascunhos do `diagnosing-superpowers` higienizados antes de serem gravados, e `review-package`/`task-done` agora exigem que BASE/HEAD resolvam para commits.
- **`brainstorming` reescrito (upstream v7.1.0)**: faz menos perguntas (só quando a resposta mudaria o que é construído), olha o projeto primeiro e dispensa documento de design e plano para uma mudança que cabe em uma mensagem. **Mudança de comportamento**: a Planning-Handoff Review anterior e o roteador de três caminhos foram removidos.
- **Menor custo por sessão**: descrições mais curtas de `list_skills`/`read_skill`, leituras completas de skills grandes terminam com uma indicação para usar `section="outline"`, e os templates de prompt do subagent-driven-development ficaram cerca de 15% menores. O pipeline completo de funcionalidades agora carrega cerca de 89,2 mil caracteres (≈ 22,3 mil tokens), contra 82,9 mil, porque a sincronização com o upstream adicionou conteúdo.
- **Testes mais rápidos**: `npm test` executa as suítes em paralelo (de cerca de 50 s para cerca de 31 s localmente; dá para alterar com `--serial` e `--jobs N`), e um novo teste falha quando os badges do README ou o `package-lock.json` divergem da versão do `package.json`.
- **Numeração de versões**: `major.minor` segue a versão do upstream obra/superpowers com a qual este fork está sincronizado; o último número é o contador de versões próprio do fork (7.1.1 = primeira versão sobre o upstream v7.1.0). Até a 6.7.0 usou-se numeração independente.
- Veja [SECURITY.md](SECURITY.md) para o escopo e as limitações.

### v6.7.0

- **Menos contexto por tarefa**: as skills servidas não incluem mais os fluxogramas Graphviz `dot` (cerca de 13 KB). O pipeline completo de novas funcionalidades agora carrega cerca de 82,9 mil caracteres (cerca de 20,7 mil tokens), protegido por um novo teste de orçamento de tokens.
- **Carregar só parte de uma skill**: `read_skill` aceita `section`. Use `section: "outline"` para listar as seções com o tamanho (brainstorming: cerca de 1 KB em vez de cerca de 17 KB) e peça apenas as que precisar.
- **Triagem no lugar da «regra do 1%»**: `using-superpowers` agora tem três níveis (responder direto, uma skill, um pipeline), então tarefas triviais não carregam skills.
- **Roteamento de cenários em 6 idiomas**: o prompt `skill-composition` reconhece cenários em inglês, chinês, japonês, coreano, espanhol e português e avisa quando nada corresponde, em vez de adivinhar.
- **Uma única lista de pipelines**: o prompt expande só o pipeline roteado; `using-superpowers` não repete mais as cadeias.
- Veja [SECURITY.md](SECURITY.md) para escopo e limitações.

### v6.6.0

- **Nova skill `security-review`** (16 skills no total): revisa seu próprio app, API, frontend ou ambiente de desenvolvimento em busca de problemas de segurança. Mapeia os pontos de entrada, executa as varreduras de dependências, segredos e histórico do git disponíveis, classifica cada achado como Confirmado ou Suspeito e termina dizendo o que foi e o que não foi verificado. Nunca diz «seguro»; é uma revisão de código, não um teste de penetração. Adiciona a receita Security Review.
- **Novo pipeline Quick Fix e receitas por cenário**: `docs/skill-compositions.md` adiciona o Pipeline 5 (Quick Fix), uma tabela para escolher pelo tamanho da tarefa, loops de falha e 12 receitas por cenário (hotfix, desempenho, resposta a revisões, spike, retomar trabalho, atualização, frontend, dados, infraestrutura, correção de segurança, documentação/pesquisa, criação de skills). O prompt `skill-composition` as recomenda automaticamente.
- **Ler só uma parte do guia**: `guide://superpowers/skill-compositions/index` lista as 32 seções e `guide://superpowers/skill-compositions/<section>` devolve apenas um pipeline ou receita, em vez do guia inteiro de ~24 KB.
- **Inicialização mais rápida**: um launcher pequeno ativa o cache de compilação do Node e o setup runner só é carregado com `--setup`; na máquina de medição a inicialização foi de cerca de 58,7 ms para 52,1 ms e o RSS de cerca de 68 MB para 64 MB.
- **Servidor visual do brainstorming**: o observador de conteúdo volta a se reconectar de forma confiável depois que o diretório de conteúdo é recriado.
- **Segurança**: dependência de desenvolvimento `cross-spawn` 7.0.6 → 7.1.2 (GHSA-ghv9-86vm-4v8m). O novo cache de compilação fica no diretório temporário do sistema; veja [SECURITY.md](SECURITY.md) para o compromisso e como desativá-lo.
- Verificação: `npm run build` passou; `npm test` verde — **18/25** suítes (**7** suítes PowerShell ignoradas sem `pwsh`). Escopo e limitações conhecidas em [SECURITY.md](SECURITY.md).

### v6.5.1

- **`setup` não trava mais com um arquivo de configuração que não é regular**: se o caminho de configuração do cliente fosse um FIFO, a leitura síncrona bloqueava indefinidamente; agora o arquivo é aberto sem bloqueio, verificado como arquivo regular e lido com limite de 5 MiB.
- **Documentos de referência do `read_skill` além do 100º agora podem ser lidos**: o limite de 100 vale só para a listagem; a leitura valida o nome e confirma que é um arquivo regular em `references/` da skill.
- **Varredura de skills mais robusta**: uma falha de leitura transitória não esconde mais uma skill até que seus arquivos mudem (varreduras incompletas são repetidas), e o orçamento de 20 MiB do cache é aplicado durante a varredura.
- **Orientação de brainstorming**: adota seletivamente a orientação do upstream v7.0.2 (perguntar só o relevante, decidir explicitamente pontos menores, explicar trade-offs); os três caminhos e os portões de aprovação não mudam.
- Verificação: `npm run build` passou; `npm test` verde — **18/25** suítes (**7** suítes PowerShell ignoradas sem `pwsh`). Escopo e limitações conhecidas em [SECURITY.md](SECURITY.md).

### v6.5.0

- **`read_skill` pode carregar os documentos de referência de uma skill**: novo argumento opcional `reference` (ex.: `read_skill("subagent-driven-development", reference="fix-loop")`); as skills que trazem `references/` agora terminam com um índice, para que clientes que só acessam por MCP (sem sistema de arquivos) alcancem o detalhe para o qual o `SKILL.md` aponta. Só os `*.md` listados no `references/` da própria skill podem ser lidos: nenhum caminho é montado a partir da entrada do cliente, links simbólicos são ignorados e os erros nunca incluem caminhos do sistema de arquivos (`tests/mcp_coverage_test.js`).
- **Sincronização com upstream (obra/superpowers v7.0.0 → v7.0.2)**: todo `SKILL.md` agora fica abaixo do limite de 20.000 caracteres que o Claude Code reanexa após a compactação — `subagent-driven-development` (42,8 KB → 19,9 KB), `executing-plans` (24 KB → 19,7 KB) e `brainstorming` (23,8 KB → 19,7 KB) moveram o detalhe situacional para `references/`, e o novo `tests/skill-size/test-skill-size.sh` impõe o limite. `writing-skills` foi reorganizada em `references/` (novos `bulletproofing`, `discovery`, `flowcharts`). A reescrita do brainstorming do upstream 7.0.x foi deliberadamente não adotada.
- **Correção do setup YAML**: executar o setup novamente em uma configuração Hermes/Goose cuja lista `args:` usa o estilo PyYAML (`- item` com o mesmo recuo de `args:`) deixava os itens antigos para trás (YAML inválido); agora eles são removidos junto com a chave (`tests/setup_test.js`).
- Verificação: `npm run build` passou; `npm test` verde — **17/24** suítes (**7** suítes de PowerShell ignoradas sem `pwsh`).

### v6.4.10

- **`--remove` da instalação agora é completo** (CWE-459): TOML remove todas as tabelas de array `[[mcp_servers.superpowers]]` gerenciadas e suas subtabelas, JSON remove todas as entradas raiz equivalentes e YAML remove entradas de flow map preenchidas, preservando um `mcp_servers:` aninhado sob outro pai (`tests/setup_test.js` agora **100/100**).
- **Verificação de proprietário de `SKILLS_PATH`** (CWE-22 / CWE-668): em POSIX, a raiz deve ser um diretório existente, pertencente ao usuário atual e sem permissão de escrita para grupo/outros. **Mudança de comportamento:** `/tmp` no Linux (incluindo `SKILLS_PATH=$(mktemp -d)`) é rejeitado e as skills incluídas são usadas; use um diretório dentro do seu home. As raízes `/private/var/folders` do macOS continuam funcionando.
- **Entrada não confiável limitada**: `skill_name` e URIs `skill://` com mais de 256 caracteres são rejeitados, e mensagens de erro e `stderr` cortam em 80 caracteres qualquer entrada repetida, evitando a amplificação de respostas com nomes de vários megabytes (`tests/mcp_coverage_test.js`).
- **Menos memória e bloqueio**: o WebSocket do brainstorm não recopia mais o buffer a cada fragmento de um frame fragmentado, o orçamento do cache de conteúdo usa o tamanho do snapshot de stat em vez de remedir cada corpo, e a comparação de arquivos de revisão de `sdd-task-reviewer` / `sdd-re-review` não bloqueia mais o event loop.
- **Automação do repositório**: Dependabot (npm + GitHub Actions) e um workflow de CI foram adicionados em `.github/`.
- Verificação: `npm run build` passou; `npm test` verde — **16/23** suítes (**7** suítes de PowerShell ignoradas sem `pwsh`).

### v6.4.9

- **Remediação CodeQL (`list_skills` + YAML setup)**: `escapeListMarkdown` escapa toda pontuação ASCII e colapsa quebras de linha para impedir injeção de Markdown ou HTML bruto em `list_skills` (`tests/client_truncation_test.js`). Detecção de chaves YAML aninhadas usa `isBareYamlMappingKey()` linear no lugar do regex com backtracking `/:\s*(?:#.*)?$/` (alerta CodeQL #11; fixado em `tests/setup_test.js`).
- **Checagens allowed-root no macOS**: `safeWriteConfig` resolve caminhos de configuração pelo ancestral pai existente mais profundo, para que `/var/folders/...` e `/private/var/folders/...` coincidam na contenção de raízes permitidas. Corrige recusas falsas `Refusing to write configuration outside allowed roots` na configuração com um clique sob o temp por usuário no macOS (`tests/setup_test.js` **97/97**).
- Verificação: `npm run build` ok; `npm test` verde — **16/23** suítes (**7** PowerShell ignoradas sem `pwsh`).

### v6.4.8

- **Limites de resposta ao cliente MCP**: corpos inline de skills limitados a **20 KB** em `read_skill`, `list_skills`, resources e o guia de compositions para que um `SKILL.md` enorme não esgote o contexto do agente (`tests/client_truncation_test.js`).
- **Detecção de troca da raiz de skills** (`EROOTCHANGED`): o inode do diretório de skills é registrado na inicialização; se `SKILLS_PATH` for substituído sem reiniciar o servidor MCP, listagens e leituras em caminho quente falham de forma segura com aviso de reinício (edge-cases Test 15).
- **Higiene de erros ao cliente**: `read_skill`, templates de prompt e o guia de compositions retornam erros MCP genéricos; caminhos do sistema de arquivos ficam apenas em `stderr` (mcp_coverage Test 3c).
- **Modelo de confiança e cadeia de suprimentos**: threat model em [SECURITY.md](SECURITY.md), avisos de instalação no README, notificações de confiança em `stderr` na inicialização e alertas nos instaladores via pipe/registry.
- **Correções de cache de skills**: `forceReload` descarta corpos em cache antes do rescan sem perder a impressão digital do diretório; o orçamento de cache usa comprimento em bytes UTF-8.
- **Helpers SDD mais seguros e portáveis**: falham de forma segura fora de um worktree Git, resolvem caminhos com base no worktree em execução e, quando disponível, permitem selecionar outro checkout com `-C DIR`. Helpers que registram uma base exigem um `HEAD` Git resolvível (crie um commit inicial primeiro). As variantes PowerShell continuam compatíveis.
- **Task briefs mais confiáveis**: IDs aceitam segmentos alfanuméricos separados por pontos (com pelo menos um dígito); se um bloco de código não fechado puder truncar o brief, a extração falha de forma segura.
- **Pacote de skills mais limpo**: fixtures de pressão de systematic-debugging e seu registro de criação foram movidos para `tests/`, com uma verificação estrutural para impedir que sejam incluídos nas skills instaladas.
- **Relatos de problemas melhores**: `diagnosing-superpowers` exige o contexto de quem relata e um resumo escrito por uma pessoa, rejeita resumos de placeholder e usa o template upstream atual `bug_report.md`.
- Verificação (execução local): `npm run build` passou. `npm test` não está totalmente verde: 15/23 suites passaram, 7 suites PowerShell foram ignoradas porque `pwsh` não está disponível e `tests/setup_test.js` teve 3 falhas (69 testes passaram). Consulte os casos em [CHANGELOG.md](CHANGELOG.md); a suíte completa não passou nesta execução.

### v6.4.7

- **Varredura completa de segurança do projeto (2026-10-09)**: `src/*.ts`, o servidor companion de brainstorming, `scripts/`, `esbuild.js`, integridade do empacotamento npm e do lockfile, higiene de segredos/permissões e todas as suítes automatizadas. Controles de base reverificados limpos — 0 `eval` / `new Function` / `innerHTML` / `document.write` / `shell: true` no código distribuído, `child_process` somente por argv, 0 segredos hardcodados, 0 arquivos rastreados world-writable (detalhes em [SECURITY.md](SECURITY.md)).
- **`--remove` poderia reportar sucesso enquanto uma entrada MCP viva sobrevivia** (CWE-459, reproduzido por execução): o TOML mantém todas as tabelas de array `[[mcp_servers.superpowers]]` exceto a última e deixa órfã `[[mcp_servers.superpowers.env]]`; o JSON limpa apenas a primeira chave raiz que contém uma entrada `superpowers`; a remoção em YAML é um no-op sobre um mapa de fluxo populado `superpowers: {…}`. Assim, um `command` escolhido pelo chamador continua sendo iniciado automaticamente após uma desinstalação que reportou sucesso.
- **A remoção em YAML via `--remove` poderia apagar o bloco `superpowers` de outro pai** (CWE-459): a nova guarda em nível de raiz cobre a reescrita do mapa vazio, mas não a exclusão da entrada, de modo que um `mcp_servers:` aninhado sob outra chave de nível superior perdeu sua subárvore `superpowers` — incluindo chaves do usuário como `env`.
- **O confinamento de `SKILLS_PATH` é uma blocklist, não uma allowlist** (CWE-22, preexistente): `~/.ssh`, `~/.config/gh` e `/Users/Shared` são aceitos porque existem, enquanto `~/.aws` é rejeitado apenas por não existir. No **Linux**, o fluxo documentado `SKILLS_PATH=$(mktemp -d)` resolve para `/tmp` world-writable, de modo que um usuário local em um host compartilhado pode plantar conteúdo de skills que o agente passa a tratar como instruções confiáveis.
- **O `[MODEL]` não é mais descartado para `sdd-task-reviewer` / `sdd-re-review`** (encontrado por esta varredura, corrigido aqui): ambos os templates escreviam esse slot como `model: [MODEL — REQUIRED: …]`, que não carrega nenhum token literal, então o valor `model` do chamador chegava ao prompt renderizado **zero** vezes e o novo diagnóstico não conseguia enxergá-lo. Agora ambos usam `model: [MODEL]` mais um comentário `#`, alinhados a `implementer-prompt.md`, e ficam fixados por duas asserções que falham sem e passam com.
- **Alertas CodeQL `js/polynomial-redos` #9/#10 encerradas — o matcher de entrada gerenciada do YAML era quadrático** (reproduzido por execução): `managedEntryPattern` colocava um grupo opcional `{…}` entre dois `\s*`, de modo que em qualquer linha que o padrão não conseguia completar, o motor tentava novamente cada divisão daquela sequência de espaços. Não é necessário um payload exótico — `superpowers:` + uma sequência longa de espaços + **um caractere estranho** já é uma linha de configuração malformada comum, e uma linha de 200 KB custava **18.3 s** em uma única correspondência, travando o `setup`. Substituído por `managedEntryIndent()`, um varredor de passagem única: **18.3 s → 0.08 ms**. O conjunto de linhas aceitas permanece comprovadamente inalterado (um fuzz diferencial de **300 030** linhas contra a regex removida encontrou **0** divergências), os três padrões irmãos foram medidos como lineares e foram deixados como estão, e dois novos casos em `tests/setup_test.js` fixam tanto o tempo quanto o conjunto exato de aceitação (verificado que falham na versão vulnerável e passam na corrigida).
- **Alvos de endurecimento do empacotamento**: `npm pack` não reconstrói (`prepublishOnly` é apenas para publicação e `out/` está no gitignore, então um tarball empacotado distribui `out/*.js` em disco sem revisão — o build pertence ao `prepack`); e `files: ["scripts"]` distribui o instalador, que prefere um `setup.js` colocalizado.
- Verificação: `npm test` verde **10/10 suítes**, suíte PowerShell **128/128**, `npx tsc --noEmit` limpo, `npm run build` ok, `npm audit` **0** vulnerabilidades, `npm run drift` 0 (piso de regressão remedido em **398 asserções**: Node.js 238 + Bash 32 + PowerShell 128).

### v6.4.6

- **Varredura completa de segurança (2026-10-06)**: nenhuma nova descoberta em `src/*.ts`, no servidor companion de brainstorming, em `scripts/` e no pipeline de build — 0 `eval` / `new Function` / `innerHTML` / `shell: true` no código distribuído, processos filho somente por argv, nonces temporários com `crypto.randomBytes`, 0 segredos hardcodados, 0 arquivos world-writable (detalhes em [SECURITY.md](SECURITY.md)).
- **Avisos de dependências corrigidos (`npm audit` 2 → 0)**: GHSA-6qxp-vccf-f47h (alta, vazamento de credenciais OAuth do SDK MCP) corrigido elevando `@modelcontextprotocol/sdk` a `^1.32.1`; GHSA-jqcg-44mw-7w3h (crítica, falsificação de IP em `proxy-addr` via `express`) corrigido com o novo piso `overrides.proxy-addr ^2.0.8`. Ambos existem só em tempo de compilação e são inalcançáveis a partir do pacote stdio-only.
- **Correções pós-v6.4.5 registradas**: a injeção de molduras do brainstorming preserva tokens `$` literais com function replacers; varreduras de skills em single-flight, tratamento de chaves raiz YAML entre aspas (com emissão de mapa vazio e preservação CRLF) e guardas de anexo por chave de placeholder.
- Verificação: `npm test` verde (base **409 asserções**: setup 78/78, edge-cases 12/12, brainstorming 35/35, prompts 18/18), `tsc` limpo, `npm audit` 0 vulnerabilidades.

### v6.4.5

- **Sincronização com `obra/superpowers@8ca22db` (v6.4.2, 2026-09-25, PR #2384 "leaner plans")**: `writing-plans` agora registra as decisões que o implementador precisa (assinaturas, asserções de teste, valores do spec) em vez de transcrever código: novo cabeçalho de plano centrado no spec com `Spec:` explícito, nova plantilha `## What a Step Contains`, `## Bite-Sized Task Granularity` renomeado para `## Step Granularity` e `## Self-Review` com sete verificações.
- **Conteúdo do fork preservado no merge**: a seção própria `## Two Plan Shapes` e `skeleton-first-plans.md` permanecem intactos; `plan-document-reviewer-prompt.md` fica no fork porque `src/server.ts` o renderiza como prompt MCP `plan-reviewer`.
- **Baseline de drift regravada em `8ca22db`** (74/74 arquivos de skills upstream, `npm run drift` limpo); novo teste de regressão `Test 19 (v6.4.2)` em `tests/upstream_sync_test.js`.
- **Documentação e higiene do scan**: a matriz de skills deste README e os exemplos de `docs/skill-compositions.*` seguem o template atual do `writing-plans` (referências exatas de arquivos, não os "contratos de arquivos" já removidos); `npm run drift` ignora arquivos do sistema (`.DS_Store`).

### v6.4.4

- **Correção CodeQL e patch de segurança (2026-09-28)**:
  - O code scanning fica em **0 abertos / 7 corrigidos**: fechados os 3 alertas reportados contra a v6.4.3 em `src/setup-runner.ts` (detalhes em [SECURITY.md](SECURITY.md)).
  - **Correção ReDoS no TOML**: as regex de detecção de tabelas entre aspas foram trocadas por scanners lineares — linhas de configuração adversas não causam mais backtracking polinomial; o comportamento fail-closed não muda.
  - **Guarda contra prototype pollution**: os segmentos `serverPath` do JSON aninhado (usados pelo target `openclaw`) agora rejeitam `__proto__` / `constructor` / `prototype` e chaves não identificadoras antes de gravar.
  - Sem mudança para configurações válidas; verificação: `npm test` verde (base **389/389**), `tsc` limpo, `npm audit` 0 vulnerabilidades.

### v6.4.3

- **Target Codex e limpeza de docs (2026-09-28)**:
  - Novo target `codex`: `setup --target codex` grava `~/.codex/config.toml` (`[mcp_servers.superpowers]`) com merge TOML sem dependências; suporta `--dry-run` / `--backup` / `--bun` / `--remove`.
  - Novos targets `openclaw` / `goose`: o primeiro grava `~/.openclaw/openclaw.json` (`mcp.servers`); o segundo o bloco `extensions` do `config.yaml` do goose (preserva `enabled`/`timeout`/`envs` do usuário).
  - Removido o bloco TIP redundante de transparência do setup (duplicava o cabeçalho); detalhes de segurança ficam em Advanced Flags e SECURITY.md.
  - `docs/desktop-setup.md` agora é o guia de importação em inglês para ChatWise e Cherry Studio (`setup --print-config`); LM Studio / Roo Code seguem na tabela de um clique. Removida a nota obsoleta de "opções não publicadas" (`lmstudio`, `roo` e `--print-config` saíram na v6.3.9).
  - Publicadas a navegação em 7 idiomas (novos README ES / PT-BR / HI), os guias de skill-composition ES / PT-BR / HI e a correção de negrito adjacente a CJK.
  - MiniMax Code Desktop consta como (configuração manual) (caminho não verificado).
  - Verificação: `npm test` verde, base agora 389/389 (+17 casos setup-target), `npm audit` 0 vulnerabilidades.

### v6.4.2

- **Auditoria de segurança e code review v6.4.2 (2026-09-24)**: fechou os achados de auditoria no servidor MCP, scripts de setup, pipeline de build e harness de testes (detalhes em [SECURITY.md](SECURITY.md)).
  - **Traversal e higiene de erros**: nomes de skill são decodificados *antes* da validação contra a allowlist, então payloads com dupla codificação `..%2f` / `%2e%2e` são rejeitados com `InvalidParams`; tools e prompts desconhecidos agora retornam erros `InvalidParams` acionáveis em vez de `MethodNotFound`.
  - **Defesa TOCTOU e contra paths destrutivos**: paths canônicos são reverificados após checagem de symlinks, limpeza de cache é protegida pelo manifesto de cópia (skills próprias do fork nunca são apagadas) e registros de drift/coverage são gravados atomicamente via arquivo temp + rename.
  - **Builds sem race e sync tolerante**: o build de `out/setup.js` usa lock exclusivo com rechecagem de staleness por mtime, a saída do modo watch recebe chmod executável e fontes upstream ausentes terminam de forma limpa em vez de gerar drift falso.
  - **Harness de testes honesto**: watchdog com ref mais handlers `exit`/`close` do servidor encerram hangs silenciosos, testes de drift rodam com proteção de rede e skips por privilégio limitado não contam mais como passe — o piso de regressão segue em **365/365** assertions.

### v6.4.1

- **Sync upstream com obra/superpowers v6.4.1**:
  - **Execução nativa inline do plano**: o `executing-plans` reescrito roda o plano inteiro com os novos helpers `task-start` / `task-done` e depois faz uma única revisão do branch inteiro — sem check-ins no meio.
  - **Nova skill: `diagnosing-superpowers`**: forense de sessão a partir de transcrições em disco com evidências citadas, além de pacotes anonimizados e rascunhos de GitHub issues (15 skills no total).
  - **Comportamento de revisão**: avalia comportamento não especificado pela expectativa razoável do usuário, lista `Declined to judge`, `BASE_SHA` via `git merge-base origin/main HEAD`.
  - **Foco de revisão do plano**: nova seção de template e item de autorrevisão que amarram edge cases implícitos na spec às tarefas responsáveis.
  - **Novas refs de plataformas**: mapeamentos de ferramentas do Muse e Claude Code; refs de Devin/OpenCode mantidas.
  - Scripts invocados via seu interpretador (`bash` / `node`) para que o empacotamento do marketplace não os quebre.
- **Paridade Windows e piso de regressão**:
  - Novos ports `task-start.ps1` / `task-done.ps1` com suítes de simetria sh/ps1.
  - Todo o conteúdo durável dos PRs adotados preservado (ledger Discoveries, contrato de arquivos de revisão, scripts greenfield, segurança remota); baseline de drift regravada com zero drift.
- **Auditoria de segurança completa e piso de regressão automatizado** ([`SECURITY.md`](SECURITY.md)):
  - 100% verificado em **365 assertions de testes automatizados** (Node.js 170, Bash 67, PowerShell 128), 0 vulnerabilidades, 0 segredos hardcoded.
  - O `task-done` inline executa os testes escolhidos pelo operador como argv (`"$@"` / `& $exe @rest`), não como shell; o texto do ledger é só informativo.
  - `diagnosing-superpowers` é só leitura local e exportação controlada; a anonimização é best-effort — revise cada arquivo antes de compartilhar.
  - A exportação de achados diferidos agora inclui `Final: minor (deferred):` sem contar parked de linhas de conclusão.
  - A config local do Devin (`.devin/`) está no gitignore.

### v6.3.10

- **Resolução de conflitos de chaves de setup universal e preservação sem perdas**:
  - Descobre automaticamente declarações existentes nas chaves reconhecidas (`servers`, `mcp`, `mcpServers`), evitando configurações duplicadas em conflito.
  - Faz merge e preserva com segurança campos criados pelo usuário (`env`, `cwd`, `disabled`, `alwaysAllow`, `args`) na reinstalação.
  - Elimina estados contraditórios entre flags opostas (`disabled: true` vs `enabled: true`).
  - Rejeita flags desconhecidas e argumentos posicionais inesperados com exit code 1; padroniza em `process.exitCode` para não truncar saída em pipes Unix.
- **Verificação de cache do motor de skills com stat rápido e proteção de época de scan**:
  - Implementa verificação rápida com um único stat (`dev`, `ino`, `size`, `mtimeMs`) em paths cacheados, invalidando na hora se symlinks redirecionarem, sem revarrer a árvore toda.
  - O `scanEpoch` monotônico crescente e o reset de `loadingEpoch` no `clearCache()` impedem que scans async pendentes repovoem caches esvaziados.
  - A verificação com descritor autoritativo (`readFileNoFollow`) evita trocas de descritor TOCTOU.
- **Robustez e deduplicação de templates de prompts MCP**:
  - Para com `McpError(ErrorCode.InternalError)` e diagnóstico estruturado em stderr quando templates estão ausentes ou vazios.
  - Rastreia substituições aplicadas via `appliedInterpolations`, evitando anexos redundantes de argumentos.
- **Auditoria de segurança completa e piso de regressão automatizado**:
  - 100% verificado em **292 assertions de testes automatizados** (Node.js 163, Bash 35, PowerShell 94), 0 vulnerabilidades, 0 segredos hardcoded.

### v6.3.9

- **Defesa permanente contra ReDoS (CodeQL Alert #4 resolvido)**:
  - Trocou o backtracking ambíguo de regex no parsing YAML (`updateYamlConfig`) por matching de prefixo sem ambiguidade e `String.prototype.trim()` nativo.
  - Adicionou scan linear `extractInlineComment` ($O(N)$), evitando backtracking polinomial em entradas com longos paddings de espaços. CodeQL Alert #4 (`js/polynomial-redos`) formalmente encerrado.
  - Adicionada suíte de regressão em `tests/setup_test.js` validando processamento linear (<1ms) contra 60.000 espaços.
- **Expansão de clientes (17 clientes de agentes IA)**:
  - Adicionados targets para **LM Studio** (`lmstudio`, `~/.lmstudio/mcp.json`) e **Roo Code** no VS Code Desktop (`roo`, `rooveterinaryinc.roo-cline/settings/mcp_settings.json`) em macOS, Windows e Linux.
  - Parser YAML aprimorado para preservar comentários inline em `mcp_servers:` e `superpowers:`.
- **Ferramentas de importação desktop e integridade do exit code**:
  - Adicionado `setup --print-config` (opcional `--bun`) para saída JSON limpa para importação em clientes desktop (ChatWise, Cherry Studio, etc.) sem gravar arquivos.
  - A delegação de setup em `src/server.ts` agora preserva o `process.exitCode` dos comandos CLI.
- **Guia de configuração desktop**:
  - Adicionado o guia completo [`docs/desktop-setup.md`](docs/desktop-setup.md) para LM Studio, Roo Code, ChatWise e Cherry Studio.

👉 *Para o histórico completo de releases, veja [CHANGELOG.md](CHANGELOG.md).*

---

## 🙏 Agradecimentos

Este projeto é um fork e adaptação do projeto original [Superpowers](https://github.com/obra/superpowers) de [obra](https://github.com/obra). Somos gratos pelo trabalho pioneiro deles na definição do framework de skills agênticas e da metodologia de desenvolvimento que sustenta este servidor MCP.
