# Superpowers MCP Toolpack 사용 가이드

[English](README.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português (BR)](README.pt-BR.md) | [हिन्दी](README.hi.md)

[![Version](https://img.shields.io/badge/version-7.1.2-blue.svg)](https://github.com/Poseidoncode/superpowers-mcp)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

이 문서는 Superpowers 스킬 라이브러리와 자율 에이전트 워크플로우를 독립적이고 고성능이며 안전한 **Model Context Protocol (MCP)** 서버로 패키징한 사용 지침을 요약한 것입니다.

---

## 🚀 설치 및 사용 방법

### 지원 환경 및 에이전트 플랫폼

- **AI 코드 편집기 & IDE**: **Antigravity (AGY)**, **Cursor**, **VSCode** (GitHub Copilot), **VSCode Insiders** (GitHub Copilot), **Devin Desktop**, **Trae**, **Cline**, **Kilo Code**, **Qoder**, **Kiro**, **MiniMax Code Desktop** (수동 설정), **Codex**.
- **AI 데스크톱 앱 & 에이전트 도구**: **Claude Desktop**, **Pi Desktop**, **QwenPaw**, **Hermes Desktop**, **Kimi Work**, **Goose**, **OpenClaw**.
- **자체 호스팅 & 로컬 AI 플랫폼**: **AnythingLLM**, **LibreChat**.

### 제공되는 MCP 프로토콜 기능

| 프로토콜 기능 | 포함 항목 / 수량 | 설명 |
| :--- | :--- | :--- |
| **Tools** | `list_skills`, `read_skill` | 전체 스킬 지침과 체크리스트를 온디맨드로 탐색, 검색 및 로드합니다. |
| **Prompts** | 9개의 네이티브 Prompts | `session-start`, `feature-pipeline`, `structured-debug`, `skill-composition`, `sdd-implementer`, `sdd-task-reviewer`, `sdd-re-review`, `builder-check`, `plan-reviewer` |
| **Resources** | 16개 Skill URI + 1개 가이드 | `skill://superpowers/<skill-name>` 및 `guide://superpowers/skill-compositions` |

### AI 에이전트와 대화하기 (기본 사용법)

설치 또는 구성 후 MCP 클라이언트는 Superpowers tools, prompts, resources를 탐색할 수 있습니다. MCP prompt는 사용자가 선택하여 시작하며, 이후 에이전트가 지침에 따라 `read_skill`을 호출합니다.

**기본 대화 예시:**
- **엔지니어링 규율 초기화**: "`session-start` 프롬프트 적용해줘" (Superpowers 규칙 및 환경 주입)
- **사용 가능한 스킬 목록 확인**: "모든 superpowers 스킬을 나열해줘"
- **단일 스킬 로드**: "`read_skill`로 `brainstorming` 스킬을 읽고 요구사항을 분석해줘"

---

## ⚡ 타겟 지정형 원클릭 설정 (Targeted One-Click Setup)

불필요한 환경 수정을 방지하고 필요한 클라이언트에만 안전하게 도입할 수 있도록, **명시적인 타겟 지정과 개인정보/환경 보호를 최우선**으로 하는 원클릭 설정 도구를 제공합니다.

> [!NOTE]
> **모든 디렉터리에서 바로 실행 가능**: 이 저장소를 복제(clone)하거나 특정 폴더로 이동할 필요가 없습니다. 터미널의 **어느 위치에서나** 바로 아래 명령어를 실행할 수 있습니다. 설치 도구가 사용자 홈 디렉터리(`~`)를 기준으로 전역 설정 파일을 자동 탐지하여 모든 작업 공간에서 즉시 활성화합니다.

ChatWise, Cherry Studio는 수동 가져오기가 필요합니다. [데스크톱 가져오기 가이드](docs/desktop-setup.md)를 참조하세요.

### 1. 사용 중인 AI Agent / 에디터 선택 (원클릭 정밀 설정)

사용 중인 클라이언트에 맞춰 터미널에서 해당 명령어를 실행하세요:

| Harness / 클라이언트 | 지원 OS | 원클릭 설정 명령어 | 기본 설정 파일 경로 |
| :--- | :--- | :--- | :--- |
| **LM Studio** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target lmstudio` | `~/.lmstudio/mcp.json` |
| **Roo Code (VS Code Desktop)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target roo` | `.../rooveterinaryinc.roo-cline/settings/mcp_settings.json` |
| **Antigravity (Google DeepMind)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target antigravity` | `~/.gemini/config/mcp_config.json` |
| **Pi Desktop / Pi Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target pi-desktop` | `~/.pi/agent/mcp.json` |
| **Cursor** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cursor` | `~/.cursor/mcp.json` |
| **GitHub Copilot (VS Code)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot` | `Code/User/mcp.json` *(VS Code `servers` 형식)* |
| **GitHub Copilot (VS Code Insiders)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot-insiders` | `Code - Insiders/User/mcp.json` *(VS Code `servers` 형식)* |
| **Hermes Desktop / Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target hermes` | `~/.hermes/config.yaml` *(Win: `%LOCALAPPDATA%\hermes`)* |
| **Kimi Work / Kimi Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kimi` | `~/.kimi-code/mcp.json` |
| **Claude Desktop** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target claude` | `Claude/claude_desktop_config.json` |
| **Devin Desktop (구 Windsurf)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target devin` | `~/.config/devin/mcp_config.json` *(또는 `windsurf`)* |
| **QwenPaw (개인 AI 워크스테이션)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qwenpaw` | `~/.qwenpaw/config.json` *(별칭: `copaw`)* |
| **Cline (VS Code / CLI)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cline` | `.../saoudrizwan.claude-dev/settings/cline_mcp_settings.json` |
| **Kilo Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kilo` | `~/.config/kilo/kilo.jsonc` *(적응형 `mcp` 규격)* |
| **Qoder** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qoder` | `~/.qoder/settings.json` |
| **Kiro** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kiro` | `~/.kiro/settings/mcp.json` |
| **Trae** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target trae` | `.../Trae/User/mcp.json` *(Trae CN 지원)* |
| **Codex** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target codex` | `~/.codex/config.toml` *(TOML `[mcp_servers]`)* |
| **OpenClaw** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target openclaw` | `~/.openclaw/openclaw.json` *(JSON5 `mcp.servers`)* |
| **Goose** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target goose` | `~/.config/goose/config.yaml` *(Win: `%APPDATA%\Block\goose\config\config.yaml`)* |

*(Bun을 선호하는 경우 `--bun`을 추가할 수 있습니다, 예: `npx -y superpowers-mcp setup --target cursor --bun`)*

---

### 2. Curl 또는 PowerShell을 통한 설정

- **macOS / Linux (Curl 이용 타겟 지정):**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.sh | bash -s -- --target cursor
  ```

- **Windows (PowerShell 이용 타겟 지정):**
  ```powershell
  & ([scriptblock]::Create((irm https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.ps1))) -Target cursor
  ```

> [!IMPORTANT]
> **보안**: MCP 서버에는 애플리케이션 수준 인증이 없습니다(로컬 stdio 신뢰 모델). 파이프로 실행하는 `curl`/`irm` 설치 스크립트는 변경 가능한 `main`을 따릅니다. 저장소를 clone한 뒤 `./scripts/install.sh` / `.\scripts\install.ps1`을 사용하거나 release 태그를 고정하세요. 사용자 지정 `SKILLS_PATH`의 모든 스킬은 신뢰된 agent 지시로 처리됩니다. 자세히는 [`SECURITY.md`](SECURITY.md).

#### 유용한 고급 옵션:
- `--dry-run`: 디스크에 쓰지 않고 변경될 파일과 내용을 미리 확인합니다.
- `--remove`: 지정된 대상 Harness에서 Superpowers 설정을 안전하게 제거합니다.
- `--backup`: 변경 전 타임스탬프가 포함된 `.bak` 백업 파일을 생성 (기본값은 해제, 클린 환경 유지).
- `--bun`: 생성되는 명령어에서 `bunx`를 사용합니다.
- `--target <name>`: 특정 대상을 지정 (별칭 지원, 예: `code`, `vscode`, `kimi-code`).

---

## 🛠️ 수동 MCP 구성 (Manual Configuration)

수동으로 설정하려는 경우, 다음 설정을 IDE 또는 MCP 클라이언트(예: Cursor, Antigravity, VSCode, AnythingLLM 등)의 MCP 설정에 추가하세요.

### 방법: NPX / BUNX (권장)

경로 해결을 자동으로 처리하므로 가장 쉬운 방법입니다.

#### Bun 사용 (더 빠름)
```json
{
  "superpowers": {
    "command": "bunx",
    "args": ["superpowers-mcp@7.1.2"]
  }
}
```

#### Node/NPM 사용
```json
{
  "superpowers": {
    "command": "npx",
    "args": ["-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

#### Windows (Node/NPM)

Windows 패키지 실행기는 command shim이므로 `setup --print-config`가 생성하는 `cmd.exe` 래퍼를 사용하세요.

```json
{
  "superpowers": {
    "command": "cmd.exe",
    "args": ["/d", "/s", "/c", "npx", "-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

Bun은 `--print-config --bun`으로 생성하세요.

---

## 🔄 스킬 조합 및 워크플로우 파이프라인 (Skill Compositions & Pipelines)

여러 단계의 복잡한 작업에는 아래 **대화형 워크플로 런처**를 사용하세요. 설계, 계획 검토, 브랜치 마무리 단계에서 사용자 결정을 기다리므로 서버 측 무인 자동화가 아닙니다(상세: [`docs/skill-compositions.ko.md`](docs/skill-compositions.ko.md)).

### 1. 엔드투엔드 새 기능 개발 파이프라인 (Feature Development Pipeline)
```
brainstorming ➔ writing-plans ➔ using-git-worktrees ➔ subagent-driven-development (TDD) ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **시작 방법:** MCP Prompts 메뉴에서 `feature-pipeline`을 선택하고 필수 `feature_name`과 선택적 `requirements`를 입력합니다.
- **특징:** 요구사항 확인 (Spec) ➔ 작업 분해 (Plan) ➔ Worktree 격리 ➔ 독립 서브에이전트 + TDD 구현 ➔ 전체 테스트 검증 ➔ 대립 코드 리뷰 ➔ 브랜치 마무리.

### 2. 구조화된 문제 해결 파이프라인 (Structured Troubleshooting Pipeline)
```
systematic-debugging ➔ using-git-worktrees ➔ dispatching-parallel-agents ➔ test-driven-development ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **시작 방법:** MCP Prompts 메뉴에서 `structured-debug`를 선택하고 문제 또는 실패 테스트를 입력합니다.
- **특징:** 근본 원인 가설 분해 ➔ Worktree 격리 병렬 조사 ➔ 다중 에이전트 검증 ➔ 실패 테스트 작성 및 수정 ➔ 완전한 회귀 검증 ➔ 리뷰 지적 해결 ➔ 브랜치 마무리.

### 3. 동적 워크플로우 가이드 (Dynamic Workflow Guide)
- **시작 방법:** `skill-composition`을 선택해 리팩터링, 마이그레이션, 레거시 코드용 권장 흐름을 확인합니다. 현재 이 시나리오에는 전용 런처 prompt가 없습니다.
- **특징:** 대규모 리팩토링, 레거시 시스템 안전망 구축, 온보딩에 맞는 최적의 파이프라인을 동적으로 추천:
  - **대규모 리팩토링 및 마이그레이션 (Pipeline 3):** `brainstorming` ➔ `writing-plans (skeleton-first)` ➔ `using-git-worktrees` ➔ `subagent-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`
  - **레거시 코드베이스 안전망 (Pipeline 4):** `brainstorming` ➔ `writing-plans` ➔ `test-driven-development (characterization)` ➔ `systematic-debugging` ➔ `verification-before-completion`
  - **Quick Fix (Pipeline 5):** `systematic-debugging` ➔ `test-driven-development` ➔ `verification-before-completion`. 범위가 알려진 재현 가능한 단일 버그용이며, 작거나 빠른 처리라는 신호가 명확할 때만 추천됩니다.
  - **시나리오 레시피:** hotfix, 성능, 리뷰 반영, 스파이크, 작업 재개, 업그레이드, 프런트엔드, 데이터, 인프라, 보안 수정, 문서, 스킬 작성을 위한 가벼운 변형입니다. `guide://superpowers/skill-compositions/<section>`으로 일부만 읽을 수 있습니다(인덱스: `guide://superpowers/skill-compositions/index`).


---

## 📋 지원되는 스킬 총람 (15대 핵심 스킬 및 추천 시나리오)

상황에 맞는 스킬을 신속하게 선택할 수 있도록, 16개의 스킬을 소프트웨어 개발 라이프사이클(SDLC)에 맞추어 분류하고 주요 역할과 커뮤니티 권장 시나리오를 하나로 통합했습니다:

| # | 개발 단계 (Phase) | 스킬 이름 (Skill Name) | 역할 및 핵심 가치 (Purpose & Core Value) | 추천 사용 시나리오 (Recommended Scenario) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **🚀 계획 및 설계** | **`brainstorming`** | **요구사항 명확화 및 설계 탐색**：코드 작성 전 아키텍처 방안과 제약을 명확히 하고 스펙을 산출. Visual Companion 브라우저 UI 검토 지원. | 새 기능이나 대규모 변경을 시작하기 전, AI가 바로 코딩하는 것을 방지. |
| 2 | **🚀 계획 및 설계** | **`writing-plans`** | **구현 계획 분해**：스펙을 독립 검증 가능한 작업 목록으로 분해하고 Recommended Skill 및 정확한 파일 참조 명시. | 여러 파일 리팩토링이나 복잡한 마이그레이션 전 명확한 청사진 수립. |
| 3 | **💻 구현 및 개발** | **`executing-plans`** | **세션 내 계획 순차 실행**：현재 세션에서 모든 작업을 단계별로 실행한 뒤 마지막에 브랜치 전체를 한 번 검토. | 서브에이전트를 생성하지 않고 동일 세션 내에서 순차적으로 계획을 실행할 때. |
| 4 | **💻 구현 및 개발** | **`subagent-driven-development`** | **서브에이전트 주도 개발 (SDD)**：작업별로 깨끗한 컨텍스트의 서브에이전트를 디스패치하고 이중 대립 코드 리뷰 수행. | 복잡한 계획 실행 시 컨텍스트 오염을 방지하고 정확도를 높이는 권장 방식. |
| 5 | **💻 구현 및 개발** | **`test-driven-development`** | **테스트 주도 개발 (TDD)**：Red ➔ Green ➔ Refactor 주기를 엄격히 준수하여 견고한 테스트를 갖춘 코드 구현. | 논리적으로 복잡한 기능이나 핵심 알고리즘을 구현할 때. |
| 6 | **🔍 디버깅 및 조사** | **`systematic-debugging`** | **체계적 근본 원인 디버깅**：오류를 검증 가능한 가설로 분해하고 체계적으로 원인을 추적하여 임의 수정을 방지. | 오류, 비정상 동작 또는 재현하기 어려운 버그가 발생했을 때. |
| 7 | **🛡️ 품질 및 리뷰** | **`verification-before-completion`** | **완료 전 증거 기반 검증**：전체 테스트 스위트, Linter, 타입 검사를 실행하여 회귀가 없음을 입증. | "고쳤다" 또는 "완료했다"고 말하기 전, 객관적인 완료 증거 제시. |
| 8 | **🛡️ 품질 및 리뷰** | **`requesting-code-review`** | **코드 리뷰 요청**：Diff와 리포트를 패키징하여 다각적인 아키텍처 및 코드 품질 검토 요청. | 브랜치 병합이나 작업 완료 전, 다차원 아키텍처 및 품질 검사 수행. |
| 9 | **🛡️ 품질 및 리뷰** | **`receiving-code-review`** | **리뷰 피드백 반영**：리뷰 지적사항을 체계적으로 평가 및 수정하고 모든 Finding에 대한 조치를 기록. | 코드 리뷰 피드백을 받아 체계적으로 수정하고 기록할 때. |
| 10 | **🛡️ 품질 및 리뷰** | **`finishing-a-development-branch`** | **브랜치 마무리 및 정리**：PR/병합, Git Worktree 정리, 임시 브랜치 안전 삭제를 통해 깔끔하게 마무리. | 기능 개발 완료 후 메인 브랜치에 안전하게 통합하고 작업 환경 정리. |
| 11 | **🌿 버전 관리** | **`using-git-worktrees`** | **Git Worktree 물리적 격리**：기능 개발이나 병렬 조사를 위한 독립 디렉토리를 생성하여 파일 충돌 및 환경 오염 방지. | 여러 작업을 동시에 진행하거나 다중 에이전트 병렬 디버깅 시. |
| 12 | **🤖 고급 에이전트 제어** | **`dispatching-parallel-agents`** | **병렬 에이전트 조율**：격리된 환경에서 여러 서브에이전트를 병렬 디스패치하여 복수 가설을 동시에 검증. | 여러 테스트가 동시에 실패하여 병렬 조사로 원인 규명을 가속화할 때. |
| 13 | **🤖 고급 에이전트 제어** | **`using-superpowers`** | **기본 규율 및 스킬 로드**：작업 전 적절한 스킬을 탐색하고 적용하도록 안내하는 Superpowers 기본 규율. | 세션 시작 시 자동으로 로드되어 AI의 행동 규범을 설정. |
| 14 | **🤖 고급 에이전트 제어** | **`writing-skills`** | **스킬 작성 및 관리**：새로운 Superpowers 스킬을 생성, 테스트 및 패키징하는 표준 가이드. | 팀 전용 새 스킬을 작성하거나 기존 스킬을 확장할 때. |
| 15 | **🤖 고급 에이전트 제어** | **`diagnosing-superpowers`** | **세션 포렌식 및 버그 리포트**：디스크의 트랜스크립트에서 문제 경위를 증거와 함께 재구성하고, 스크럽된 번들과 GitHub 이슈 초안을 작성. | 세션이 어긋난 원인을 증거로 규명하거나 Superpowers 메인테이너에게 버그를 보고할 때. |
| 16 | **🛡️ 품질 및 리뷰** | **`security-review`** | **보안 리뷰**: 진입점을 파악하고 의존성 및 시크릿 스캔(git 기록 포함)을 실행하며 각 발견을 검증한 뒤 점검 범위 명시로 마무리. 코드 리뷰이며 모의 침투 테스트가 아님. | 인증, 사용자 입력, 시크릿을 다루는 코드를 배포하기 전이나 앱·API·프런트엔드의 보안 문제 점검을 요청받았을 때. |

## 🆕 최근 업데이트

### v7.1.2 (최신)

- **새로 clone한 상태에서도 setup 가능**: `scripts/install.sh` / `install.ps1`이 커밋된 setup 번들을 포함하므로 개발 의존성이 필요 없습니다. 생성되는 클라이언트 설정은 `superpowers-mcp@7.1.2`로 고정됩니다(npx는 `--prefer-offline`, `--bun`이면 `bunx`). 업그레이드 후 setup을 다시 실행하면 고정 버전이 갱신됩니다.
- **더 안정적인 brainstorming companion**: 프로젝트당 서버 1개(기본), 원자적 시작 잠금, 회수된 백그라운드 프로세스를 감지하는 시작 후 생존 확인, 유휴 시간 제한을 연장하지 않는 인증된 `/health` URL, 너무 큰 화면에 대한 더 명확한 로그.
- **시나리오 라우팅 수정**: 한국어 `렉`과 일본어 `ラグ`가 디렉토리, フラグ 같은 단어 안에서 더 이상 일치하지 않으며, `stuck` / `hang` / `freeze`는 UI·app·server가 주어일 때만 Performance Optimization으로 연결됩니다.
- **스킬 캐시**: 5초 재검증 간격은 모든 스킬 디렉터리를 감시할 때만 적용되며, 스킬이 64개를 넘으면 1초로 유지됩니다.

### v7.1.1

- **Node 20 이상 필요**(설치 환경에 대한 호환성 깨짐): Node 18이 지원 종료되어 `engines.node`를 `>=20`으로 올렸습니다. npm의 engine 검사는 Node 18을 거부하며, CI는 Node 20과 22로 실행됩니다.
- **upstream obra/superpowers v7.1.0 동기화**: 더 안전한 worktree 생성(`START_HEAD` 확인, zsh에서 `PATH`를 덮어쓰던 문제 수정), `main`/`master`의 브랜치 가드, 커밋된 적 없는 파일이 있으면 worktree 정리 차단, `diagnosing-superpowers` 초안의 사전 스크러빙, `review-package`/`task-done`이 BASE/HEAD를 커밋으로 확인할 수 있어야 하도록 요구.
- **`brainstorming` 재작성(upstream v7.1.0)**: 질문을 줄이고(결과물을 바꾸는 답일 때만 질문), 먼저 프로젝트를 살펴보며, 한 메시지로 보여 줄 수 있는 변경에는 설계 문서와 계획을 생략합니다. **동작 변경**: 이전의 Planning-Handoff Review와 3경로 분기는 제거되었습니다.
- **세션당 비용 절감**: `list_skills`/`read_skill` 설명을 줄이고, 큰 스킬을 전체 읽을 때 끝에 `section="outline"` 안내를 붙였으며, subagent-driven-development 프롬프트 템플릿을 약 15% 줄였습니다. 전체 기능 개발 파이프라인은 약 8.92만 자(약 2.23만 토큰)를 불러오며, 8.29만 자에서 늘어난 것은 upstream 동기화로 내용이 추가되었기 때문입니다.
- **더 빠른 테스트**: `npm test`가 스위트를 동시에 실행합니다(로컬에서 약 50초에서 약 31초로; `--serial`과 `--jobs N`으로 재정의 가능). README 배지나 `package-lock.json`이 `package.json` 버전과 어긋나면 실패하는 새 테스트도 추가했습니다.
- **버전 번호**: `major.minor`는 동기화한 upstream obra/superpowers 릴리스를 따르고, 마지막 숫자는 이 fork 자체의 릴리스 번호입니다(7.1.1 = upstream v7.1.0 기준 첫 릴리스). 6.7.0까지는 독립된 번호를 사용했습니다.
- 범위와 제한은 [SECURITY.md](SECURITY.md)를 참고하세요.

### v6.7.0

- **작업당 컨텍스트 감소**: 제공되는 스킬에서 Graphviz `dot` 순서도(약 13 KB)를 제거했습니다. 전체 기능 개발 파이프라인은 이제 약 8.29만 자(약 2.07만 토큰)를 로드하며, 새 토큰 예산 테스트로 확인합니다.
- **스킬의 일부만 로드**: `read_skill`에 `section` 매개변수가 추가되었습니다. `section: "outline"`으로 섹션 목록과 크기를 확인하고(brainstorming: 약 17 KB 대신 약 1 KB) 필요한 섹션만 요청하세요.
- **"1% 규칙" 대신 분류**: `using-superpowers`는 이제 3단계(직접 답변, 단일 스킬, 파이프라인)이므로 간단한 작업에서는 스킬을 로드하지 않습니다.
- **6개 언어 시나리오 라우팅**: `skill-composition` 프롬프트는 영어, 중국어, 일본어, 한국어, 스페인어, 포르투갈어 시나리오를 인식하며, 일치하는 항목이 없으면 추측하지 않고 그렇게 알려 줍니다.
- **파이프라인 목록 단일화**: 프롬프트는 라우팅된 파이프라인만 펼치고, `using-superpowers`는 더 이상 체인을 반복하지 않습니다.
- 범위와 한계는 [SECURITY.md](SECURITY.md)를 참조하세요.

### v6.6.0

- **신규 스킬 `security-review`**(총 16개 스킬): 직접 만든 앱, API, 프런트엔드, 개발 환경의 보안 문제를 점검합니다. 진입점 파악, 사용 가능한 의존성·시크릿·git 기록 스캔, 각 발견을 '확인됨' 또는 '의심'으로 구분하고, 점검한 범위와 하지 않은 범위를 밝힙니다. '안전하다'고 말하지 않으며 모의 침투 테스트가 아닌 코드 리뷰입니다. Security Review 시나리오 레시피도 추가.
- **Quick Fix 파이프라인과 시나리오 레시피 추가**: `docs/skill-compositions.md`에 Pipeline 5(Quick Fix), 작업 규모별 선택표, 실패 시 되돌아가는 루프, 12개 시나리오 레시피(hotfix, 성능, 리뷰 반영, 스파이크, 작업 재개, 업그레이드, 프런트엔드, 데이터, 인프라, 보안 수정, 문서/조사, 스킬 작성)가 추가되었습니다. `skill-composition` 프롬프트가 자동으로 안내합니다.
- **가이드 일부만 읽기**: `guide://superpowers/skill-compositions/index`가 32개 섹션을 나열하고, `guide://superpowers/skill-compositions/<section>`은 약 24 KB 전체 가이드 대신 하나의 파이프라인이나 레시피만 반환합니다.
- **더 빠른 시작**: 작은 launcher가 Node 컴파일 캐시를 켜고, setup runner는 `--setup`일 때만 로드됩니다. 측정한 환경에서 시작 시간은 약 58.7 ms → 52.1 ms, RSS는 약 68 MB → 64 MB였습니다.
- **Brainstorming 비주얼 서버**: 콘텐츠 디렉터리가 다시 만들어진 뒤에도 콘텐츠 감시기가 안정적으로 다시 연결됩니다.
- **보안**: 개발 의존성 `cross-spawn`을 7.0.6 → 7.1.2로 올렸습니다(GHSA-ghv9-86vm-4v8m). 새 컴파일 캐시는 OS 임시 디렉터리에 저장됩니다. 절충점과 끄는 방법은 [SECURITY.md](SECURITY.md)를 참고하세요.
- 검증: `npm run build` 통과, `npm test` 전부 통과 — **18/25** 스위트(`pwsh`가 없어 PowerShell **7**개 스위트 건너뜀). 범위와 알려진 제한 사항은 [SECURITY.md](SECURITY.md) 참조.

### v6.5.1

- **`setup`이 일반 파일이 아닌 설정 파일에서 멈추지 않습니다**: 클라이언트 설정 경로가 FIFO이면 동기 읽기가 무기한 차단되었습니다. 이제 논블로킹으로 열고, 일반 파일인지 확인하며, 5 MiB 한도로 읽습니다.
- **101번째 이후의 `read_skill` 참조 문서도 읽을 수 있습니다**: 100개 제한은 목록에만 적용되며, 읽기 시에는 파일 이름을 검증하고 스킬의 `references/` 디렉터리 안의 일반 파일인지 확인합니다.
- **더 견고한 스킬 스캔**: 일시적인 읽기 실패로 파일이 바뀔 때까지 스킬이 사라지던 문제를 해결했고(불완전한 스캔은 재시도), 20 MiB 콘텐츠 캐시 예산이 스캔 도중에도 적용됩니다.
- **브레인스토밍 지침**: 업스트림 v7.0.2 지침을 선택적으로 채택(중요한 질문만, 사소한 절차는 명시적으로 결정, 트레이드오프 설명). 세 가지 경로와 승인 게이트는 그대로입니다.
- 검증: `npm run build` 통과, `npm test` 전부 통과 — **18/25** 스위트(`pwsh`가 없어 PowerShell **7**개 스위트 건너뜀). 범위와 알려진 제한 사항은 [SECURITY.md](SECURITY.md) 참조.

### v6.5.0

- **`read_skill`이 스킬의 참조 문서를 불러올 수 있습니다**: 선택 인자 `reference`를 추가했습니다(예: `read_skill("subagent-driven-development", reference="fix-loop")`). `references/`가 있는 스킬은 본문 끝에 색인이 붙어, MCP로만 접근하는 클라이언트(파일 시스템 권한 없음)도 `SKILL.md`가 가리키는 세부 내용에 닿을 수 있습니다. 해당 스킬의 `references/`에 실제로 있는 `*.md`만 읽을 수 있으며, 클라이언트 입력으로 경로를 만들지 않고, 심볼릭 링크는 건너뛰고, 오류 메시지에 파일 시스템 경로를 포함하지 않습니다(`tests/mcp_coverage_test.js`).
- **업스트림 동기화(obra/superpowers v7.0.0 → v7.0.2)**: 모든 `SKILL.md`가 Claude Code의 압축 후 재첨부 한도(20,000자) 아래로 내려왔습니다. `subagent-driven-development`(42.8 KB → 19.9 KB), `executing-plans`(24 KB → 19.7 KB), `brainstorming`(23.8 KB → 19.7 KB)은 상황별 세부 내용을 `references/`로 옮겼고, 새 `tests/skill-size/test-skill-size.sh`가 한도를 검사합니다. `writing-skills`도 `references/` 아래로 재구성했습니다(`bulletproofing`, `discovery`, `flowcharts` 추가). 업스트림 7.0.x의 brainstorming 재작성은 의도적으로 가져오지 않았습니다.
- **YAML 설치 수정**: `args:` 목록이 PyYAML 방식(`- item`이 `args:`와 같은 들여쓰기)인 Hermes/Goose 설정에서 setup을 다시 실행하면 이전 항목이 남아 YAML이 깨졌습니다. 이제 키와 함께 제거됩니다(`tests/setup_test.js`).
- 검증: `npm run build` 통과, `npm test` 모두 통과 — **17/24** 스위트(**7**개 PowerShell 스위트는 `pwsh`가 없어 건너뜀).

### v6.4.10

- **설치 `--remove`가 완전해졌습니다** (CWE-459): TOML은 관리되는 모든 `[[mcp_servers.superpowers]]` 배열 테이블과 하위 테이블을, JSON은 동등한 모든 루트 항목을 제거하며, YAML은 값이 채워진 flow map 항목을 제거하고 다른 부모 아래의 중첩된 `mcp_servers:`는 건드리지 않습니다 (`tests/setup_test.js` **100/100**).
- **`SKILLS_PATH` 소유자 검사** (CWE-22 / CWE-668): POSIX에서는 루트가 존재하는 디렉터리이고 현재 사용자 소유이며 그룹/기타 쓰기 권한이 없어야 합니다. **동작 변경:** Linux의 `/tmp`(`SKILLS_PATH=$(mktemp -d)` 포함)는 거부되어 번들 스킬로 대체되므로 홈 디렉터리 아래 폴더를 사용하세요. macOS의 `/private/var/folders`는 계속 사용할 수 있습니다.
- **신뢰할 수 없는 입력 제한**: 256자를 넘는 `skill_name`과 `skill://` URI는 거부되며, 오류 메시지와 `stderr`에 되풀이되는 입력은 80자로 잘립니다. 매우 큰 이름으로 인한 응답 증폭을 방지합니다 (`tests/mcp_coverage_test.js`).
- **메모리 및 블로킹 감소**: brainstorm WebSocket은 분할된 프레임의 청크마다 버퍼를 다시 복사하지 않고, 콘텐츠 캐시 예산은 본문을 매번 다시 측정하는 대신 stat 스냅샷의 크기를 사용하며, `sdd-task-reviewer` / `sdd-re-review`의 리뷰 파일 비교도 이벤트 루프를 막지 않습니다.
- **저장소 자동화**: `.github/`에 Dependabot(npm + GitHub Actions)과 CI 워크플로를 추가했습니다.
- 검증: `npm run build` 통과, `npm test` 모두 성공 — **16/23** 스위트 (`pwsh`가 없어 PowerShell **7**개 스위트는 건너뜀).

### v6.4.9

- **CodeQL 수정 (`list_skills` + YAML setup)**: `escapeListMarkdown`이 ASCII 문장부호를 모두 이스케이프하고 줄바꿈을 접어 신뢰할 수 없는 skill 설명이 `list_skills` 출력에 Markdown·원시 HTML을 주입하지 못하게 함 (`tests/client_truncation_test.js`). YAML 중첩 키 판별은 선형 `isBareYamlMappingKey()`로 대체, 백트래킹 `/:\s*(?:#.*)?$/` 제거 (CodeQL alert #11; `tests/setup_test.js` 고정).
- **macOS setup allowed-root 검사**: `safeWriteConfig`가 가장 깊은 기존 부모를 통해 설정 경로를 해석해 `/var/folders/...`와 `/private/var/folders/...`를 동일 트리로 취급. macOS 사용자 temp 아래 원클릭 설정 시 잘못된 `Refusing to write configuration outside allowed roots` 거부를 수정 (`tests/setup_test.js` **97/97**).
- 검증: `npm run build` 통과; `npm test` 그린 — **16/23** 스위트 (`pwsh` 없음으로 PowerShell **7**개 스킵).

### v6.4.8

- **MCP 클라이언트 응답 한도**: `read_skill`, `list_skills`, 스킬 resource, compositions guide에 반환되는 인라인 스킬 본문을 **20 KB**로 제한해 하나의 큰 `SKILL.md`가 agent 컨텍스트를 고갈시키지 않도록 함 (`tests/client_truncation_test.js`).
- **스킬 루트 교체 감지** (`EROOTCHANGED`): 시작 시 스킬 디렉터리 inode를 추적. MCP 서버를 재시작하지 않고 `SKILLS_PATH`가 바뀌면 핫 경로 목록/읽기가 fail-closed로 재시작을 안내 (edge-cases Test 15).
- **클라이언트 오류 위생**: `read_skill`, 프롬프트 템플릿, compositions guide는 일반 MCP 오류만 반환하고 파일 시스템 경로는 `stderr`에만 기록 (mcp_coverage Test 3c).
- **신뢰 모델 및 공급망**: [SECURITY.md](SECURITY.md) threat model, README 설치 안내, 서버 시작 시 stderr 신뢰 알림, 파이프/registry 설치 경고.
- **스킬 캐시 수정**: `forceReload`가 재스캔 전 본문 캐시를 비우면서 디렉터리 지문은 유지. 캐시 예산은 UTF-8 바이트 길이 사용.
- **더 안전하고 이식성 높은 SDD 헬퍼**: Git worktree 밖에서는 fail closed하고, 실행 중인 worktree를 기준으로 경로를 해석하며, 지원되는 헬퍼에서는 `-C DIR`로 다른 checkout을 지정할 수 있습니다. 기준점을 기록하는 헬퍼는 해석 가능한 Git `HEAD`가 필요하므로 새 저장소에서는 먼저 초기 commit을 만들어야 합니다. PowerShell 버전도 계속 지원합니다.
- **더 신뢰할 수 있는 task brief**: task ID는 영숫자 세그먼트를 점으로 구분한 형식(숫자 최소 1개 포함)을 지원하며, 닫히지 않은 코드 펜스 때문에 brief가 잘릴 수 있으면 추출을 fail closed합니다.
- **깔끔한 skill 패키징**: systematic-debugging 압력 테스트 fixture와 생성 기록을 `tests/`로 옮겼고, 구조적 회귀 검사를 통해 설치된 skills에 포함되지 않도록 했습니다.
- **개선된 이슈 보고**: `diagnosing-superpowers`는 신고자 맥락과 사람이 작성한 요약을 요구하고 placeholder 요약을 거부하며, upstream의 최신 `bug_report.md` 템플릿을 사용합니다.
- 로컬 검증: `npm run build`는 통과했습니다. `npm test`는 전체 통과하지 못했습니다. 23개 스위트 중 15개 통과, `pwsh`가 없어 PowerShell 스위트 7개는 건너뛰었고, `tests/setup_test.js`에서 3개 실패했습니다(같은 파일의 테스트 69개는 통과). 실패 항목은 [CHANGELOG.md](CHANGELOG.md)를 참고하세요. 이번 실행에서는 전체 테스트 스위트가 통과하지 않았습니다.

### v6.4.7

- **전체 프로젝트 보안 스캔 (2026-10-09)**: `src/*.ts`, brainstorming 컴패니언 서버, `scripts/`, `esbuild.js`, npm 패키징 및 lockfile 무결성, 비밀/권한 위생, 그리고 모든 자동화 스위트. 기준 통제 재검증 결과 클린 — 출하 소스 내 `eval` / `new Function` / `innerHTML` / `document.write` / `shell: true` 0건, `child_process`는 argv 전용, 하드코딩된 비밀 0건, world-writable 추적 파일 0건 (자세한 내용은 [SECURITY.md](SECURITY.md)).
- **`--remove`가 성공을 보고했는데도 살아 있는 MCP 항목이 남을 수 있음** (CWE-459, 실행으로 재현): TOML은 마지막 `[[mcp_servers.superpowers]]` 배열 테이블을 제외한 모든 테이블을 유지하고 `[[mcp_servers.superpowers.env]]`를 고아 상태로 남김; JSON은 `superpowers` 항목을 담은 첫 번째 루트 키만 비움; YAML 제거는 채워진 flow map `superpowers: {…}`에 대해 무동작임. 따라서 호출자가 선택한 `command`는 성공을 보고한 제거 이후에도 계속 자동 실행될 수 있음.
- **YAML `--remove`가 다른 부모의 `superpowers` 블록을 삭제할 수 있음** (CWE-459): 새 root-level 가드는 빈 맵 재작성만 다루고 항목 삭제는 다루지 않아, 다른 최상위 키 아래에 중첩된 `mcp_servers:`가 `env` 같은 사용자 키를 포함해 `superpowers` 서브트리를 잃을 수 있음.
- **`SKILLS_PATH` 포함 범위 검사가 allowlist가 아니라 blocklist임** (CWE-22, 기존 문제): `~/.ssh`, `~/.config/gh`, `/Users/Shared`는 존재하기 때문에 허용되고, `~/.aws`는 오직 존재하지 않는다는 이유로만 거부됨. **Linux**에서 문서화된 `SKILLS_PATH=$(mktemp -d)` 절차는 world-writable `/tmp`로 해석되므로, 공유 호스트의 로컬 사용자가 에이전트가 신뢰할 지시문으로 취급하는 스킬 콘텐츠를 심을 수 있음.
- **`[MODEL]`가 `sdd-task-reviewer` / `sdd-re-review`에서 더 이상 누락되지 않음** (이 스캔에서 발견, 여기서 수정됨): 두 템플릿 모두 해당 슬롯을 `model: [MODEL — REQUIRED: …]`로 적어 리터럴 토큰이 없었고, 그 탓에 호출자의 `model` 값은 렌더링된 프롬프트에 **zero**회 도달했으며 새 진단도 이를 볼 수 없었음; 둘 다 이제 `implementer-prompt.md`와 동일하게 `model: [MODEL]`에 `#` 주석을 더해 사용하고, 토큰 없으면 실패 / 있으면 통과하는 두 개의 어서션으로 고정됨.
- **CodeQL `js/polynomial-redos` #9/#10 해결 — YAML 관리 항목 매처가 이차 복잡도였음** (실행으로 재현): `managedEntryPattern`은 선택적 `{…}` 그룹을 두 `\s*` 사이에 두어, 패턴이 완성하지 못하는 어떤 줄에서도 엔진이 그 공백 run의 모든 분할을 다시 시도하게 만들었다. 특수한 페이로드가 필요 없으며, `superpowers:` + 긴 공백 run + **딱 한 개의 낯선 문자**가 그저 평범한 잘못된 설정 줄이다. 200 KB짜리 한 줄이 단 한 번의 매칭에 **18.3 s**를 소모해 `setup`을 멈췄다. 단일 패스 스캐너인 `managedEntryIndent()`로 교체되어 **18.3 s → 0.08 ms**가 되었다. 받아들여지는 줄 집합은 변하지 않았음이 증명되었고(제거된 regex에 대한 **300 030**줄 차등 퍼징에서 **0**건 불일치), 형제 패턴 세 개는 같은 페이로드에서 선형으로 측정되어 그대로 두었으며, `tests/setup_test.js`에 시간과 정확한 수용 집합을 함께 고정하는 두 개의 새 케이스가 추가되었다(취약한 구현에서 실패하고 수정된 구현에서 통과함을 검증).
- **패키징 강화 대상**: `npm pack`는 재빌드하지 않음 (`prepublishOnly`는 publish 전용이고 `out/`는 gitignore 대상이므로, 패킹된 tarball은 검토되지 않은 디스크상의 `out/*.js`를 그대로 배포함 — 빌드는 `prepack`에 속함); 그리고 `files: ["scripts"]`는 설치 프로그램을 함께 배포하는데, 이 설치 프로그램은 같은 위치의 `setup.js`를 우선함.
- 검증: `npm test` 그린 **10/10 스위트**, PowerShell 스위트 **128/128**, `npx tsc --noEmit` 클린, `npm run build` 정상, `npm audit` 취약점 **0**건, `npm run drift` 0 (회귀 플로어 재측정 **398 어서션**: Node.js 238 + Bash 32 + PowerShell 128).

### v6.4.6

- **전체 보안 스캔 (2026-10-06)**: `src/*.ts`, brainstorming 컴패니언 서버, `scripts/`, 빌드 파이프라인에서 새로운 발견 없음 — 출하 코드 내 `eval` / `new Function` / `innerHTML` / `shell: true` 0건, 자식 프로세스는 argv 전용, `crypto.randomBytes` 임시 nonce, 하드코딩된 비밀 0건, world-writable 파일 0건 (자세한 내용은 [SECURITY.md](SECURITY.md)).
- **의존성 권고 해소 (`npm audit` 2 → 0)**: GHSA-6qxp-vccf-f47h (높음, MCP SDK OAuth 자격 증명 유출)는 `@modelcontextprotocol/sdk`를 `^1.32.1`로 올려 수정; GHSA-jqcg-44mw-7w3h (심각, `express` 경유의 `proxy-addr` IP 스푸핑)는 신규 `overrides.proxy-addr ^2.0.8` 하한으로 수정. 둘 다 빌드 시점 전용이며 stdio 전용 출하 번들에서는 도달 불가.
- **v6.4.5 이후 소스 수정 기록**: brainstorming 프레임 주입은 function replacer로 리터럴 `$` 토큰 보존; single-flight 스킬 스캔, 따옴표 있는 YAML 루트 키 처리 (빈 맵 출력·CRLF 보존 포함), 플레이스홀더 키 방식 프롬프트 추가 가드.
- 검증: `npm test` 그린 (기준 **409 어서션**: setup 78/78, edge-cases 12/12, brainstorming 35/35, prompts 18/18), `tsc` 클린, `npm audit` 0 취약점.

### v6.4.5

- **상류 `obra/superpowers@8ca22db` (상류 v6.4.2, 2026-09-25, PR #2384 "leaner plans") 동기화**: `writing-plans`가 코드를 옮겨 적는 대신 구현에 필요한 결정(시그니처, 테스트 단언, spec 값)을 기록합니다. 명시적 `Spec:` 경로를 가진 spec 우선 플랜 헤더, 새 `## What a Step Contains` 단계 템플릿, `## Bite-Sized Task Granularity` → `## Step Granularity` 개명, 7단계 `## Self-Review`.
- **포크 콘텐츠 보존**: 포크 전용 `## Two Plan Shapes` 섹션과 `skeleton-first-plans.md`는 병합 후에도 유지됩니다. `plan-document-reviewer-prompt.md`는 `src/server.ts`가 `plan-reviewer` MCP 프롬프트로 렌더링하므로 포크에 유지합니다.
- **drift baseline을 `8ca22db`로 재기록** (상류 스킬 파일 74/74, `npm run drift` 클린). `tests/upstream_sync_test.js`에 회귀 테스트 `Test 19 (v6.4.2)` 추가.
- **문서 및 스캔 위생**: 이 README의 스킬 표와 `docs/skill-compositions.*` 예제가 현재 `writing-plans` 템플릿과 일치(이미 제거된 "파일 계약" 대신 정확한 파일 참조); `npm run drift`는 OS 파일(`.DS_Store`)을 포크 전용으로 나열하지 않습니다.

### v6.4.4

- **CodeQL 수정 및 보안 패치 (2026-09-28)**:
  - 코드 스캔 **미해결 0건 / 수정 7건**: v6.4.3에서 보고된 `src/setup-runner.ts` 3건 알림 해소(자세한 내용은 [SECURITY.md](SECURITY.md)).
  - **TOML ReDoS 수정**: 인용 테이블 감지 정규식을 선형 스캐너로 교체. 악성 설정 줄에서도 다항식 백트래킹이 발생하지 않음. fail-closed 동작은 그대로 유지.
  - **프로토타입 오염 가드**: 중첩 JSON `serverPath`(`openclaw` 타겟 사용)는 쓰기 전에 `__proto__` / `constructor` / `prototype` 및 비식별자 키를 거부.
  - 정상 설정의 동작 변경 없음. 검증: `npm test` 그린(기준 **389/389**), `tsc` 클린, `npm audit` 0 취약점.

### v6.4.3

- **Codex 지원 및 문서 정리 (2026-09-28)**:
  - 신규 `codex` 원클릭 타겟: `setup --target codex`가 `~/.codex/config.toml`(`[mcp_servers.superpowers]`)에 기록. 무의존 TOML 병합, `--dry-run` / `--backup` / `--bun` / `--remove` 지원.
  - 신규 `openclaw` / `goose` 타겟: 전자는 `~/.openclaw/openclaw.json`(`mcp.servers`)에 기록; 후자는 goose `config.yaml`의 `extensions` 블록에 기록(사용자의 `enabled`/`timeout`/`envs` 유지).
  - 설정 장의 중복된 투명성 TIP 삭제(헤딩과 중복); 안전 사양은 Advanced Flags 및 SECURITY.md에 유지.
  - `docs/desktop-setup.md`는 ChatWise / Cherry Studio 전용 영어 가져오기 가이드로 전환(`setup --print-config`); LM Studio / Roo Code는 원클릭 표 유지. 오래된 "미출시" 문구 삭제(`lmstudio`, `roo`, `--print-config`는 v6.3.9에 출시됨).
  - 7개 언어 README 내비(ES / PT-BR / HI 신규), ES / PT-BR / HI skill-composition 가이드, CJK 굵은 글씨 구분자 수정 릴리스.
  - MiniMax Code Desktop은 (수동 설정)으로 표기(설정 경로 미검증).
  - 검증: `npm test` 그린, 기준 389/389(+17 setup-target 케이스), `npm audit` 0 취약점.

### v6.4.2

- **v6.4.2 보안 감사 및 코드 리뷰 (2026-09-24)**: MCP 서버, 설정 스크립트, 빌드 파이프라인, 테스트 하네스의 감사 지적 사항을 수정했습니다(자세한 내용은 [SECURITY.md](SECURITY.md)).
  - **경로 탐색 및 오류 위생**: 스킬 이름을 허용 목록 검증 *전*에 디코드하여 이중 인코딩된 `..%2f` / `%2e%2e` 페이로드를 `InvalidParams`로 거부합니다. 미지의 도구와 프롬프트도 `MethodNotFound` 대신 실행 가능한 `InvalidParams` 오류를 반환합니다.
  - **TOCTOU 및 파괴적 경로 방어**: 심볼릭 링크 검사 후 canonical path 재검증, 캐시 정리를 복사 매니페스트로 게이트(포크 전용 스킬은 절대 삭제되지 않음), drift/coverage 기록은 임시 파일 + rename으로 원자적으로 기록.
  - **경쟁 없는 빌드와 소프트 페일 동기화**: `out/setup.js` 빌드는 배타적 잠금 + mtime 신선도 재확인, watch 모드 출력에 chmod 적용, 업스트림 소스 누락 시 오탐 drift 없이 정상 종료.
  - **정직한 테스트 하네스**: watchdog에 ref와 서버 `exit`/`close` 핸들러로 조용한 종료 차단, drift 테스트는 네트워크 차단 하에 실행, 권한 제한 skip은 합격으로 집계되지 않음 — 회귀 기준선은 **365/365** 어서션 유지.

### v6.4.1

- **상류 obra/superpowers v6.4.1 동기화**:
  - **네이티브 인라인 실행**: 새로 작성된 `executing-plans`가 신규 `task-start` / `task-done`으로 전체 계획을 실행한 뒤 브랜치 전체를 한 번만 리뷰(중간 체크인 없음).
  - **신규 스킬 `diagnosing-superpowers`**: 디스크 기록에서 증거와 함께 세션을 감식하고 스크럽된 번들과 GitHub 이슈 초안 작성(총 15개 스킬).
  - **리뷰 동작**: 미정의 동작은 합리적 사용자 기대로 평가, `Declined to judge` 목록, `BASE_SHA`는 `git merge-base origin/main HEAD` 사용.
  - **계획 Review Focus**: 스펙이 시사하는 엣지 케이스를 담당 태스크에 연결하는 신규 템플릿 섹션과 셀프 리뷰 항목.
  - **신규 하네스 참조**: Muse 및 Claude Code 도구 매핑; Devin / OpenCode 참조 유지.
  - 스크립트는 인터프리터(`bash` / `node`) 경유 호출로 마켓플레이스 패키징의 실행 비트 손상에 내성 확보.
- **Windows 대응 및 회귀 플로어**:
  - 신규 `task-start.ps1` / `task-done.ps1`과 sh/ps1 대칭 테스트 스위트.
  - 채택된 PR 내구성 콘텐츠 전부 유지(Discoveries 원장, 리뷰 파일 계약, greenfield 스크립트, 원격 안전 경계); drift 베이스라인 재기록, 잔여 차이 없음.
- **포괄적인 보안 감사 및 자동화 회귀 테스트 기준선** ([`SECURITY.md`](SECURITY.md)):
  - 전체 스위트 **365개 자동 어서션**(Node.js: 170, Bash: 67, PowerShell: 128) 100% 통과, 취약점 0건, 기밀 유출 0건 확인.
  - 인라인 `task-done`은 운영자가 지정한 테스트를 argv로 실행(`"$@"` / `& $exe @rest`)하며 셸로 재해석하지 않음. 원장 기록은 표시 전용.
  - `diagnosing-superpowers`는 로컬 읽기만 수행하고 내보내기는 상대 승인 후. 스크럽은 최선을 다하는 수준이므로 공유 전 반드시 검토.
  - 지연 findings 내보내기는 `Final: minor (deferred):`를 포함하며 완료 줄의 parked 건수에는 일치하지 않음.
  - 로컬 Devin 설정(`.devin/`)은 gitignore됨.

### v6.3.10

- **유니버설 글로벌 설정 엔진 키 충돌 해소 및 사용자 설정 무손실 보존**:
  - 기존의 `servers`, `mcp`, `mcpServers`를 자동 감지하여 서로 다른 AI Client 환경에서 중복되거나 모순되는 설정 블록이 생성되는 것을 방지.
  - 재설치 시에도 사용자가 직접 구성한 `env`, `cwd`, `disabled`, `alwaysAllow` 등의 필드를 안전하게 병합하고 무손실 보존.
  - `disabled: true`와 `enabled: true`가 동시에 공존하는 모순 상태를 원천 차단.
  - 명령행 인수를 엄격하게 검증하여 예기치 않은 위치 인수를 거부(종료 코드 1). 프로세스 종료를 `process.exitCode`로 표준화하여 Unix 파이프라인에서 비동기 I/O 잘림 방지.
- **핵심 스킬 엔진 단일 Stat 스냅샷 검증 및 세대 격리**:
  - 단일 `fs.stat` 스냅샷 비교(`dev`, `ino`, `size`, `mtimeMs`)를 도입하여 심볼릭 링크나 파일이 교체된 경우 전체 디렉터리 재탐색 없이 즉시 캐시를 무효화.
  - `clearCache()`에서 단조 증가하는 `scanEpoch`를 전진시키고 `loadingEpoch`를 리셋하여 지연된 비동기 스캔이 캐시 리셋 후 최신 상태를 오염시키는 것을 방지.
  - 열려 있는 디스크립터의 Inode 검증(`readFileNoFollow`)을 통해 TOCTOU 디스크립터 교체 경쟁 조건 제거.
- **MCP Prompt 템플릿 견고성 및 중복 인수 추가 방어**:
  - 템플릿 파일이 비어 있거나 누락된 경우 구조화된 `stderr` 진단을 출력하고 표준 `McpError(ErrorCode.InternalError)`를 발생시킴.
  - `appliedInterpolations`를 통해 치환된 템플릿 플레이스홀더를 추적하여 불필요한 레거시 인수 중복 추가 방지.
- **포괄적인 보안 감사 및 자동화 회귀 테스트 기준선**:
  - 전체 스위트 **292개 자동 어서션**(Node.js: 163, Bash: 35, PowerShell: 94) 100% 통과, 취약점 0건, 기밀 유출 0건 확인.

### v6.3.9

- **영구적인 ReDoS 방어 (CodeQL Alert #4 해결)**:
  - YAML 파싱(`updateYamlConfig`)의 다항식 역추적 정규식을 모호하지 않은 접두사 일치와 네이티브 `String.prototype.trim()`으로 대체.
  - `extractInlineComment` 선형 스캐너($O(N)$)를 도입하여 긴 공백 입력 시의 역추적을 차단. GitHub CodeQL Alert #4(`js/polynomial-redos`) 공식 해결 확인.
  - `tests/setup_test.js`에 60,000자 공백 패딩 스트레스 테스트를 추가하여 선형 처리 시간(<1ms) 보장.
- **클라이언트 에코시스템 확장 (17개 AI Agent 클라이언트 지원)**:
  - **LM Studio**(`lmstudio`, `~/.lmstudio/mcp.json`) 및 VS Code Desktop용 **Roo Code**(`roo`, `rooveterinaryinc.roo-cline/settings/mcp_settings.json`) 설정 타깃 추가.
  - YAML 파서 강화로 `mcp_servers:` 및 `superpowers:` 선언의 인라인 주석 및 헤더 주석 보존.
- **데스크톱용 안전한 설정 내보내기 및 종료 코드 무결성**:
  - `setup --print-config`(`--bun` 지원) 옵션을 추가하여 ChatWise, Cherry Studio 등 데스크톱 클라이언트에서 부작용 없이 임포트할 수 있는 JSON 출력.
  - `src/server.ts`의 setup 위임 처리에서 `process.exitCode`를 보존하여 비정상 종료 코드가 0으로 덮어씌워지지 않도록 수정.
- **데스크톱 설정 가이드**:
  - LM Studio, Roo Code, ChatWise, Cherry Studio의 상세 설정 지침을 담은 [`docs/desktop-setup.md`](docs/desktop-setup.md) 추가.

👉 *이전 버전의 전체 릴리스 내역은 [CHANGELOG.md](CHANGELOG.md)를 참조하세요.*

---

## 🙏 감사의 말

이 프로젝트는 [obra](https://github.com/obra)의 원본 [Superpowers](https://github.com/obra/superpowers) 프로젝트의 포크 및 각색입니다. 이 MCP 서버의 기반이 되는 에이전틱 스킬 프레임워크와 소프트웨어 엔지니어링 워크플로우를 정의해 준 그들의 선구적인 작업에 감사드립니다.
