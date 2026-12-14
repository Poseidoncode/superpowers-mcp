# Superpowers MCP: 스킬 구성 및 워크플로 파이프라인 (Skill Compositions & Workflow Pipelines)

[English](skill-compositions.md) | [繁體中文](skill-compositions.zh-TW.md) | [日本語](skill-compositions.ja.md) | [한국어](skill-compositions.ko.md) | [Español](skill-compositions.es.md) | [Português (BR)](skill-compositions.pt-BR.md) | [हिन्दी](skill-compositions.hi.md)

> **기준 문서(Source of Truth):** 이 문서의 원본은 영어판입니다. 스킬 동작이 바뀌면 영어판을 먼저 수정한 뒤 번역본을 동기화하세요.


## 1. 워크플로 선택하기 (Choose a Workflow)

이 prompts는 **대화형 워크플로 런처**이며 서버 측 자동화가 아닙니다. 선택하면 구조화된 지침이 대화에 추가됩니다. 호스트 에이전트는 파일, 터미널, Git에 접근할 수 있어야 하며 각 단계에서 `read_skill`을 호출합니다. 설계 승인, 계획 검토, 브랜치 마무리 선택 지점에서는 워크플로가 멈추고 사용자의 결정을 기다립니다.

| 목표 | MCP Prompt | 동작 |
| :--- | :--- | :--- |
| 새 기능 만들기 | `feature-pipeline` | 대화형 기능 개발 워크플로 전체를 시작합니다. |
| 복잡한 버그 조사 및 수정 | `structured-debug` | 구조화된 디버깅 워크플로를 시작합니다. |
| 대규모 리팩터링 또는 마이그레이션 계획 | 리팩터링 시나리오를 지정한 `skill-composition` | Pipeline 3을 추천합니다. 전용 런처 prompt는 아직 없습니다. |
| 레거시 코드베이스 안정화 | 레거시 시나리오를 지정한 `skill-composition` | Pipeline 4를 추천합니다. 전용 런처 prompt는 아직 없습니다. |
| 최적화, hotfix, 스파이크, 작업 재개, 리뷰 대응, 백엔드 외 작업 | 4절의 "시나리오 레시피(Scenario Recipes)" 참고 | 시나리오에 해당 표현(예: "hotfix", "optimize", "prototype")이 있으면 `skill-composition`이 맞는 레시피를 알려 줍니다. |
| 작고 원인이 분명한 버그 수정 | "quick fix: ..." 같은 시나리오를 지정한 `skill-composition` | "작다/빠르다"는 명확한 신호가 있을 때 Pipeline 5(Quick Fix)를 추천합니다. 단순한 "버그 수정" 시나리오는 여전히 Pipeline 2입니다. 전용 런처 prompt는 없습니다. |

클라이언트에 상관없이 쓸 수 있는 호출 방법은 클라이언트의 **MCP Prompts 메뉴**입니다. slash command 이름은 클라이언트마다 다르며, 채팅에서 prompt 이름만 언급한다고 클라이언트가 가져온다는 보장은 없습니다.

같은 가이드는 MCP 클라이언트에 `guide://superpowers/skill-compositions`로 노출됩니다. 컨텍스트를 아끼려면 일부만 읽으세요. `guide://superpowers/skill-compositions/index`는 섹션 목록을, `guide://superpowers/skill-compositions/<section>`은 하나의 파이프라인이나 레시피를 반환합니다.

### 작업 규모로 고르기 (Pick by Task Size)

위험을 감당할 수 있는 가장 가벼운 파이프라인으로 시작하고, 상황이 요구할 때만 단계를 올리세요.

| 상황 | 사용할 것 |
| :--- | :--- |
| 오타, 주석, 동작이 바뀌지 않는 문서 수정 | 파이프라인 불필요: 수정하고, 검사가 있다면 `verification-before-completion`을 실행합니다. |
| 재현 가능한 버그 하나, 원인 영역을 알고 있음 | Pipeline 5 (Quick Fix) |
| 여러 개의 실패, 불안정한 테스트, 원인 불명, 또는 운영 장애 | Pipeline 2 |
| 새 기능 또는 새 모듈 | Pipeline 1 |
| 동작은 유지하면서 구조를 바꾸기 | Pipeline 3 (해당 영역에 테스트가 없으면 먼저 Pipeline 4) |
| 테스트가 없거나 일관되지 않은 레거시 코드 | Pipeline 4 |

**단계 상향 규칙:**
- 첫 가설이 틀렸는데도 근본 원인을 모르거나, `systematic-debugging`이 수정 3회 실패 후 "아키텍처를 의심하라"고 할 때 Pipeline 5는 Pipeline 2로 바뀝니다.
- 수정에 새로운 동작이나 인터페이스 변경이 필요하다고 드러나면 Pipeline 5는 Pipeline 1로 바뀝니다.
- Pipeline 4는 Pipeline 3으로 이어집니다. 특성화 테스트로 현재 동작을 고정하면, 진짜 안전망 위에서 리팩터링할 수 있습니다.

### 사전 요구 사항 (Prerequisites)

- 대상 저장소, 파일, 터미널, Git에 접근할 수 있는 에이전트 세션에서 실행해야 합니다.
- worktree를 만들려면 Git 저장소와 브랜치 및 디렉터리를 만들 권한이 필요합니다.
- `subagent-driven-development`에는 호스트가 제공하는 멀티 에이전트 도구가 필요합니다. 없으면 `feature-pipeline`은 inline 대안으로 `executing-plans`를 사용합니다.
- push, pull request, 병합, 파괴적인 정리는 여전히 사용자의 명시적인 결정입니다.

## 2. 스킬 구성이 중요한 이유 (Why Skill Compositions Matter)

`superpowers-mcp`의 15개 핵심 스킬은 요구 사항 탐색과 계획부터 TDD, 디버깅, 검증, 코드 리뷰, 브랜치 통합까지 소프트웨어 개발 수명 주기 전체를 다룹니다. 각 스킬은 정밀한 도구이고, 실무에 필요한 것은 **워크플로 오케스트레이션**입니다. 스킬 구성은 즉흥적인 AI 상호작용을 규율 있고 반복 가능하며 안전장치를 갖춘 파이프라인으로 바꿔 줍니다.

---

## 3. 핵심 아키텍처 원칙 (Core Architectural Principles)

스킬을 조합할 때는 다음 다섯 가지 안전 메커니즘을 반드시 지킵니다.

1. **격리 우선 (Git Worktree):** 서브에이전트를 조율하거나 가설을 병렬로 디버깅할 때는 파일 시스템 충돌과 작업 공간 오염을 막기 위해 항상 `superpowers:using-git-worktrees`를 사용합니다.
2. **기본은 테스트 주도 (TDD):** 실패하는 테스트 없이 코드를 바꾸지 않습니다(Red-Green-Refactor). 회귀 안전성을 보장합니다.
3. **2단계 리뷰 게이트:** 작업 단위의 명세 준수 검사와 기능 단위의 브랜치 리뷰(`requesting-code-review` / `receiving-code-review`)를 건너뛰지 않습니다.
4. **완료 전 전체 검증:** 완료를 선언하거나 브랜치를 병합하기 전에 프로젝트 전체의 테스트 스위트, 타입 검사기, 린터(`verification-before-completion`)를 실행합니다.
5. **원격 안전 경계(로컬 커밋만):** 커밋은 로컬에 두고, 계획이나 사람 파트너가 지시하지 않는 한 push/pull/fetch 하지 않습니다. 공유 ref에서 브랜치를 만들 때는 `--no-track`(또는 첫 커밋 전에 `--unset-upstream`)을 써서 기능 브랜치가 공유 브랜치를 추적하지 않게 합니다. 공유 브랜치를 다시 쓰면 안 되며, 스스로 해도 되는 복구는 `git revert`뿐입니다.

---

## 4. 다섯 가지 표준 워크플로 파이프라인 (Five Standard Workflow Pipelines)

**진입점:** 모든 파이프라인은 `using-superpowers` 아래에서 동작하며, `session-start` prompt가 이를 주입합니다. 먼저 작업을 분류합니다(직접 답변, 스킬 하나 로드, 파이프라인 실행. 애매하면 상위 단계). 즉 파이프라인은 기억이 아니라 이 규칙으로 선택됩니다. 아래 다이어그램은 순조로울 때의 흐름입니다. 게이트가 실패하면 이 절 끝의 "실패 루프(Failure Loops)"를 따르세요.

### Pipeline 1: 엔드투엔드 기능 개발 (Feature Development Pipeline)
**적합한 경우:** 새 기능, 큰 모듈, 핵심 서브시스템 강화.

```mermaid
flowchart LR
    F1[brainstorming] --> F2[writing-plans]
    F2 --> F3[using-git-worktrees]
    F3 --> F4["subagent-driven-development / executing-plans (with TDD)"]
    F4 --> F5[verification-before-completion]
    F5 --> F6[requesting-code-review]
    F6 --> F7[finishing-a-development-branch]
```

| 단계 | 스킬 | 역할과 산출물 |
| :--- | :--- | :--- |
| **1. 요구 사항과 설계** | `brainstorming` | 의도, 제약, 엣지 케이스를 명확히 하고 작업 크기에 맞춰 진행하고(한 메시지로 보여 줄 수 있는 변경에는 설계 문서가 필요 없음) 설계 명세(Design Spec)를 만듭니다. |
| **2. 계획 작성** | `writing-plans` | 명세를 Recommended Skill이 붙은 작고 테스트 가능한 작업으로 나눕니다. |
| **3. 작업 공간 격리** | `using-git-worktrees` | 격리된 Git worktree를 만들어 메인 브랜치와 진행 중인 작업을 보호합니다. |
| **4. 작업 실행** | `subagent-driven-development` 또는 `executing-plans` | 호스트가 지원하면 새 서브에이전트로, 아니면 inline으로 실행합니다. 구현 작업에서는 `test-driven-development`를 불러옵니다(Red ➔ Green ➔ Refactor). |
| **5. 전체 스위트 검증** | `verification-before-completion` | 전체 테스트 스위트, 린터, 타입 검사를 실행합니다. 테스트 명령이 없으면 산출물을 다시 열어 요청의 모든 부분을 확인합니다. |
| **6. 적대적 리뷰** | `requesting-code-review` | 리뷰 패키지를 만들고 코드와 아키텍처를 포괄적으로 검토합니다. |
| **7. 브랜치 마무리** | `finishing-a-development-branch` | 미룬 지적 사항을 기록하고(PR 체크리스트 또는 커밋된 follow-ups 파일), 병합/PR/유지 선택지를 제시한 뒤 사용자가 고른 것만 실행합니다. |

---

### Pipeline 2: 구조적 문제 해결 및 다중 실패 디버깅 (Structured Troubleshooting Pipeline)
**적합한 경우:** 복잡한 버그, 불안정한 테스트, 여러 테스트 실패, 운영 장애.

```mermaid
flowchart LR
    D1[systematic-debugging] --> D2[using-git-worktrees]
    D2 --> D3[dispatching-parallel-agents]
    D3 --> D4[test-driven-development]
    D4 --> D5[verification-before-completion]
    D5 --> D6[requesting-code-review]
    D6 --> D7[finishing-a-development-branch]
```

1. **`systematic-debugging`**: 근본 원인을 조사하고 실패를 독립적으로 검증 가능한 가설로 나눕니다.
2. **`using-git-worktrees`**: 병렬 조사를 위해 격리된 worktree를 준비해 테스트끼리 간섭하지 않게 합니다.
3. **`dispatching-parallel-agents`**: 서브에이전트를 병렬로 보내 각 가설을 검증하거나 기각합니다.
4. **`test-driven-development`**: 대상을 좁힌 수정 전에 가장 작은 실패 재현 테스트를 작성합니다.
5. **`verification-before-completion`**: 저장소의 전체 테스트가 깨끗한 출력으로 통과하는지 확인합니다.
6. **`requesting-code-review`**(그리고 `receiving-code-review`): 수정 diff를 검토하고, 방어적 회귀 테스트가 충분한지 확인하며, 모든 지적 사항을 해결합니다.
7. **`finishing-a-development-branch`**: 버그 수정 브랜치를 병합하고 임시 worktree를 삭제해 작업 공간을 정리합니다.

---

### Pipeline 3: 대규모 리팩터링 및 시스템 마이그레이션 (Large Refactoring & Migration Pipeline)
**적합한 경우:** 아키텍처 리팩터링, 프레임워크 마이그레이션, 서비스 분리.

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

1. **`brainstorming`**: 인터페이스 계약, 마이그레이션 전략, 동작 동등성을 확인하는 기준을 정의합니다.
2. **`writing-plans`(Skeleton-First 모드)**: 먼저 모든 서브시스템을 가로지르는 가장 얇은 엔드투엔드 슬라이스를 설계합니다.
3. **`using-git-worktrees`**: 오래 쓸 전용 마이그레이션 worktree를 준비합니다.
4. **`test-driven-development`(특성화 가드)**: 리팩터링 대상 코드를 건드리기 전에, 수정하지 않은 코드에서 통과하는 특성화 테스트로 현재 동작을 고정합니다. 이 테스트를 계획의 첫 작업으로 두어 이후 모든 리팩터링 작업이 이를 기준으로 확인되게 합니다. 해당 영역에 이미 신뢰할 만한 커버리지가 있다면 새 테스트를 쓰지 말고 통과한 테스트 스위트를 기준선으로 기록합니다. 해당 영역에 테스트가 거의 없다면 먼저 Pipeline 4를 실행합니다.
5. **`subagent-driven-development`**: 점진적인 리팩터링 작업을 작업별 필수 리뷰 게이트와 함께 실행합니다. 특성화 테스트가 빨간색이 되면 동작이 바뀐 것입니다. 테스트를 고치기 전에 멈추고 그 변화가 의도한 것인지 판단합니다.
6. **`verification-before-completion`** + **`requesting-code-review`**: 전체 회귀 검증과 아키텍처 리뷰.
7. **`finishing-a-development-branch`**: 마이그레이션 브랜치를 병합하고 worktree를 정리해 전달을 마무리합니다.

---

### Pipeline 4: 레거시 코드 안전망 (Legacy Codebase Safety Net)
**적합한 경우:** 자동화 테스트가 없거나 패턴이 일관되지 않은 레거시 코드베이스.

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

1. **`brainstorming`**: 핵심 업무 경로와 위험이 큰 모듈을 식별합니다.
2. **`writing-plans`**: 특성화 테스트와 경계 테스트를 추가하기 위한 로드맵을 만듭니다.
3. **`using-git-worktrees`**: 격리된 worktree에서 작업해 새 테스트와 결함 수정이 리뷰 전까지 메인 브랜치에 들어가지 않게 합니다.
4. **`test-driven-development`**: TDD의 특성화 가드(변이 → 실패 확인 → VCS로 복원 → 그린 유지)를 사용해 기존 동작에 대한 golden-master 테스트와 회귀 테스트를 작성합니다.
5. **`systematic-debugging`**: 테스트 기준선을 세우는 중에 드러난 숨은 결함의 근본 원인을 조사합니다.
6. **`verification-before-completion`**: 자동화된 CI 테스트 방어선을 굳힙니다.
7. **`requesting-code-review`**: 추가한 테스트를 산출물로서 리뷰합니다. 구현 세부 사항이 아니라 실제 동작을 고정하는가, 수정한 결함마다 "수정이 없으면 실패하는" 테스트가 있는가.
8. **`finishing-a-development-branch`**: 병합/PR/유지 선택지를 제시하고 worktree를 정리합니다. 다음이 리팩터링이라면 완료된 기준선에서 Pipeline 3으로 이어 갑니다.

---

### Pipeline 5: Quick Fix
**적합한 경우:** 범위를 아는 재현 가능한 버그 하나. 전체 worktree, 멀티 에이전트 파견, 브랜치 의식의 비용이 수정 자체보다 큰 경우.

```mermaid
flowchart LR
    Q1[systematic-debugging] --> Q2[test-driven-development]
    Q2 --> Q3[verification-before-completion]
    Q3 -. "regression or new failure" .-> Q1
```

1. **`systematic-debugging`**: 무엇이든 바꾸기 전에 실패를 재현하고 근본 원인을 확인합니다. 수정이 뻔해 보여도 이 단계를 건너뛰지 마세요.
2. **`test-driven-development`**: 버그를 재현하는 실패 테스트 하나를 쓰고, 그것을 통과시키는 최소 변경을 한 뒤, 필요할 때만 리팩터링합니다.
3. **`verification-before-completion`**: 새 테스트만이 아니라 전체 테스트 스위트, 타입 검사, 린터를 실행합니다.

**이 파이프라인에 머무는 것은 다음이 모두 참인 동안뿐입니다:** 의심되는 근본 원인이 하나이고, 버그 외의 인터페이스나 동작 변경이 없으며, 병렬 조사가 필요 없을 때. 그렇지 않으면 "작업 규모로 고르기"에 설명된 대로 단계를 올립니다. 커밋은 로컬에 두며, push, PR, 병합은 다른 파이프라인과 마찬가지로 사용자의 명시적인 결정입니다.

---

### 시나리오 레시피 (Scenario Recipes)

레시피는 같은 스킬로 만든 가벼운 체인으로, 다섯 파이프라인이 명시하지 않는 상황을 다룹니다. 모두 3절의 안전 원칙을 지킵니다. 괄호 안의 스킬은 선택 사항입니다.

**일상적인 엔지니어링**

| 레시피 | 체인 | 핵심 규칙 |
| :--- | :--- | :--- |
| **성능 최적화 (Performance Optimization)** | `systematic-debugging`(측정과 프로파일링) ➔ `using-git-worktrees` ➔ `test-driven-development`(동작 고정, 예산 검사 추가) ➔ `verification-before-completion` ➔ `requesting-code-review` | 기준선 수치 없이 바꾸지 않습니다. 나중에 같은 명령을 다시 실행해 전후 수치를 보고합니다. 동작은 동일해야 합니다. |
| **리뷰 피드백 대응 (Review Feedback Response)** | `receiving-code-review` ➔ 지적마다 `test-driven-development` 또는 `systematic-debugging` ➔ `verification-before-completion` ➔ 수정 diff에 `requesting-code-review` | 각 지적을 먼저 코드로 검증합니다. 제안이 틀렸다면 이유와 함께 반박합니다. 지적은 하나씩 구현합니다. |
| **의존성 또는 런타임 업그레이드 (Dependency or Runtime Upgrade)** | `using-git-worktrees` ➔ `verification-before-completion`(그린 기준선) ➔ 업그레이드 ➔ 깨진 부분마다 `systematic-debugging`(깨짐이 독립적이면 `dispatching-parallel-agents`) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | 한 번에 하나만 올립니다. "upgrade"가 들어간 시나리오에는 Pipeline 3이 추천됩니다. 의존성만 움직이고 동작은 바뀌지 않아야 할 때 이 레시피를 씁니다. |
| **운영 긴급 수정 (Production Hotfix)** | `systematic-debugging` ➔ `test-driven-development`(최소 실패 재현) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | Pipeline 5에 필수 리뷰와 브랜치 마무리를 더한 것. 최소 변경을 먼저 배포하고 더 깊은 수정은 Pipeline 2로 이어 갑니다. |
| **스파이크 / 프로토타입 (Spike / Prototype)** | `brainstorming`(스파이크가 답할 질문) ➔ `using-git-worktrees`(일회용) ➔ 탐색 ➔ 답을 기록 | 일회용 코드에서 TDD를 생략하려면 사람 파트너의 동의가 필요합니다. 스파이크 코드는 절대 병합하지 않습니다. 그 답에서 Pipeline 1을 시작합니다. 폐기는 사람 파트너가 요청할 때만 합니다. |
| **중단된 작업 재개 (Resume Interrupted Work)** | `using-superpowers` ➔ 계획, 명세, ledger 읽기 ➔ `using-git-worktrees`(올바른 작업 공간인지 확인) ➔ 첫 미완료 작업부터 `executing-plans` 또는 `subagent-driven-development` ➔ `verification-before-completion` | ledger가 기억입니다: 이어 가기 전에 기준선 테스트를 다시 실행하고, ledger에 기록된 작업은 다시 하지 않습니다. |

**백엔드 코드 외**

| 레시피 | 체인 | 핵심 규칙 |
| :--- | :--- | :--- |
| **프런트엔드 / UI 변경 (Frontend / UI Change)** | `brainstorming`(상태, 접근성, 반응형) ➔ `using-git-worktrees` ➔ `test-driven-development`(로직과 컴포넌트 동작) ➔ `verification-before-completion` ➔ `requesting-code-review` | 검증에는 테스트 스위트뿐 아니라 앱을 실행해 변경한 흐름을 직접 써 보는 것이 포함됩니다. |
| **데이터 / ML / 분석 (Data / ML / Analytics)** | `brainstorming`(가설, 지표, 데이터셋) ➔ `test-driven-development`(작은 픽스처에서의 변환) ➔ `verification-before-completion` ➔ `requesting-code-review` | 고정된 시드로 처음부터 끝까지 다시 실행하고 수치를 기록합니다. 결과에 대한 주장에는 재실행 출력이 필요합니다. |
| **인프라 / 설정 (Infrastructure / Config)** | `brainstorming`(영향 범위, 롤백) ➔ `using-git-worktrees` ➔ `verification-before-completion`(dry-run 또는 plan 출력) ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | 실제 환경에 적용하는 것은 push나 병합처럼 사용자의 명시적인 결정입니다. |
| **보안 리뷰 (Security Review)** | `security-review` (진입점 파악, 스캔, 검증, 점검 범위 명시) ➔ `systematic-debugging` + `test-driven-development` (확인된 발견마다) ➔ `verification-before-completion` | 코드 리뷰이며 모의 침투 테스트가 아닙니다. 점검한 범위와 하지 않은 범위로 끝내고 "안전하다"고 말하지 않습니다. 유출된 시크릿은 먼저 교체합니다. |
| **보안 수정 (Security Fix)** | `systematic-debugging`(재현) ➔ `test-driven-development`(결함에서 실패하는 회귀 테스트) ➔ `verification-before-completion` ➔ `requesting-code-review` | 공개 커밋이나 PR 문구에 세부 사항을 쓰기 전에 자체 공개 절차를 따릅니다. |
| **문서, 조사, 글쓰기 (Docs, Research, Writing)** | `brainstorming`(독자, 범위) ➔ `writing-plans`(긴 작업) ➔ `verification-before-completion` ➔ `requesting-code-review` | 테스트 명령이 없습니다: 산출물을 다시 열어 요청의 모든 부분을 확인합니다. |
| **스킬 작성 (Skill Authoring)** | `writing-skills` ➔ 현실적인 시나리오로 스킬 테스트 ➔ `requesting-code-review` | 스킬도 코드처럼 다룹니다: 먼저 실패하는 시나리오가 없으면 스킬을 쓰지 않습니다. |

---

### 실패 루프 (Failure Loops)

다이어그램은 순조로운 흐름입니다. 게이트가 실패하면 억지로 진행하지 말고 그것을 고칠 수 있는 단계로 돌아가세요.

| 실패한 게이트 | 돌아갈 곳 | 규칙 |
| :--- | :--- | :--- |
| 설계 리뷰 또는 `builder-check`가 빈틈을 발견 | `brainstorming` | 설계 명세를 고치고 검사를 다시 실행합니다. |
| `plan-reviewer`가 계획을 반려 | `writing-plans` | 계획을 고치고 다시 리뷰합니다. |
| 코드를 바꾸기 전에 새 테스트가 통과 | `test-driven-development` | 테스트를 고칩니다. 먼저 올바른 이유로 실패해야 합니다. |
| 작업별 리뷰에서 문제 발견(`subagent-driven-development`) | 같은 작업 | 수정 라운드 후 범위를 좁힌 `sdd-re-review`. 상한은 5라운드이며, 상한에 도달하면 미해결 지적을 하나씩 판정해 ledger에 기록합니다. |
| 검증 실패 | 그 변경을 만든 단계 | 원인이 불분명하면 `systematic-debugging`으로. 완료를 선언해서는 안 됩니다. |
| 코드 리뷰에 차단 지적이 있음 | `receiving-code-review` 후 수정 | 검증을 다시 실행하고 수정 diff로 리뷰를 다시 요청합니다. |
| `systematic-debugging`에서 수정이 3번 실패 | `brainstorming` | 네 번째 수정을 시도하지 말고 아키텍처를 의심합니다. |

---

### 메타 스킬: 세션 포렌식 (Session Forensics)

다섯 파이프라인 밖에 있는 **`diagnosing-superpowers`**는 디스크에 있는 트랜스크립트로 과거 세션에서 무엇이 잘못됐는지 재구성합니다. 인터뷰, 세션 식별, 증거를 인용한 병렬 분석가 보고서를 거쳐, 선택적으로 익명화한 번들이나 GitHub issue 초안을 만듭니다. 세션이 계획을 무시했거나, 작업을 반복했거나, 설명되지 않는 결과를 낼 때 사용합니다. MCP 서버는 스킬 내용만 제공하고 트랜스크립트는 에이전트가 자기 도구로 읽으므로, 서버 경계를 넘지 않습니다.

---

## 5. 계획 주도 스킬 메타데이터 (Plan-Driven Skill Metadata Schema)

`writing-plans`가 만든 계획은 작업마다 권장 스킬을 지정합니다.

```markdown
### Task 1: 토큰 인증 미들웨어 구현 (Token Authentication Middleware)

**Files:**
- Create: `src/auth/jwt.ts`
- Test: `tests/auth/jwt.test.ts`

**Recommended Skill:** `superpowers:test-driven-development` (or relevant skill)

**Checklist:**
- [ ] 1. 만료 및 잘못된 서명에 대한 실패 테스트 작성 (FAIL) — verify with: `npm test`
- [ ] 2. 최소한의 서명 검증 구현 (PASS) — verify with: `npm test`
- [ ] 3. 엄격한 타입 안전성으로 리팩터링 — verify with: `npx tsc --noEmit`
```

### 컨트롤러에서 서브에이전트로의 파견 프로토콜
컨트롤러 에이전트가 작업을 위한 서브에이전트를 파견할 때:
1. 컨트롤러는 계획의 작업에 지정된 `Recommended Skill`을 읽습니다.
2. 컨트롤러는 서브에이전트에게 `read_skill(skill_name)`으로 그 스킬을 불러오라고 지시합니다(필요한 섹션만 불러오려면 먼저 `section: "outline"`을 지정합니다).
3. 서브에이전트는 그 스킬의 엄격한 방법론(예: Red-Green-Refactor)에 따라 작업을 수행합니다.

---

## 6. 네이티브 MCP Prompts 레퍼런스

`superpowers-mcp`는 각 IDE(Cursor, Antigravity, VS Code, Devin Desktop)에서 바로 쓸 수 있는 네이티브 MCP prompts를 제공합니다.

| MCP Prompt | 인수 | 목적 |
| :--- | :--- | :--- |
| **`feature-pipeline`** | 필수 `feature_name`, 선택 `requirements` | 엔드투엔드 기능 개발을 시작하는 대화형 런처. |
| **`structured-debug`** | `issue_description`, `failing_tests` | 체계적 디버깅과 선택적 멀티 에이전트 조사를 시작하는 대화형 런처. |
| **`skill-composition`** | `scenario` | 기능, 디버깅, 리팩터링, 레거시 작업에 맞는 스킬 구성을 동적으로 추천합니다. 시나리오 문장은 영어, 중국어, 일본어, 한국어, 스페인어, 포르투갈어로 쓸 수 있습니다. 일치하는 항목이 없으면 prompt가 그렇게 알리고 모든 파이프라인을 나열합니다. |
| **`session-start`** | - | Superpowers 기본 컨텍스트와 스킬 호출 규칙을 주입합니다. |
| **`sdd-implementer`** | `brief_file`, `task_name`, ... | SDD 작업 구현 서브에이전트 prompt 템플릿. |
| **`sdd-task-reviewer`** | `brief_file`, `report_file`, `review_file`, ... | SDD 작업별 명세·품질 리뷰어 prompt 템플릿. |
| **`sdd-re-review`** | `brief_file`, `review_file`, `previous_findings`, ... | SDD 수정 라운드를 위한 범위를 좁힌 재리뷰어 prompt 템플릿. |
| **`builder-check`** | `design_file, domain` | 새로운 시각의 빌더 체크 prompt: 빌더가 승인된 설계를 읽고 아직 필요한 질문을 나열합니다. |
| **`plan-reviewer`** | `plan_file`, `spec_file` | 적대적 구현 계획 리뷰어 prompt 템플릿. |

---

## 7. 실전 사용 가이드 (Practical Usage Guide)

`superpowers-mcp`를 설치했다면 네이티브 MCP prompt로 시작하고, 그 지침이 필요한 스킬을 불러오게 하세요.

### 방법 A: MCP Prompts 메뉴 (권장)
MCP prompts를 지원하는 클라이언트에서:
1. 설정한 `superpowers` MCP 서버가 연결되어 있는지 확인합니다.
2. **새 기능 개발**: `feature-pipeline`을 선택하고 `feature_name`과 선택 사항인 `requirements`를 입력합니다.
3. **문제 해결 및 버그 수정**: `structured-debug`를 선택하고 오류 로그나 실패한 테스트 이름을 붙여 넣습니다.
4. **맞춤 / 아키텍처 작업**: `skill-composition`을 선택해 상황에 가장 알맞은 파이프라인을 AI가 추천하게 합니다.

일부 클라이언트는 네임스페이스가 붙은 slash command도 제공합니다. 정확한 문법은 prompt 선택기에서 확인하세요.

### 방법 B: 자연어 폴백
에이전트에게 이름 있는 워크플로를 따르라고 요청할 수도 있지만, 클라이언트가 네이티브 MCP prompt를 가져온다는 보장은 없습니다. 확실하게 쓰려면 MCP Prompts 메뉴에서 선택하세요.
- *"`feature-pipeline`을 따라 [기능 이름]을 만들어 주세요."*
- *"이 오류에 `structured-debug` 워크플로를 실행해 주세요: [오류 / 트레이스 붙여넣기]"*
- *"`docs/skill-compositions.ko.md`의 Refactoring Pipeline으로 [모듈]을 리팩터링해 주세요."*

### 💬 대화 흐름 예시(단계별):
```text
[사용자]: (`feature-pipeline`을 선택하고 "쿠폰 코드 결제 시스템"을 입력)
[AI]: (`read_skill`로 brainstorming을 불러옴) "쿠폰에 유효 기간이 있나요? 사이트 전체 세일과 함께 쓸 수 있나요?"
[사용자]: "기간이 있고, 함께 쓸 수는 없습니다."
[AI]: (설계 승인 후 `writing-plans`를 불러옴) "docs/superpowers/plans/...에 계획을 만들었습니다. 검토해 주세요."
[사용자]: "좋아 보입니다. 진행하세요."
[AI]: (Worktree ➔ SDD 또는 inline 대안 ➔ TDD ➔ 검증 ➔ 리뷰 ➔ 브랜치 마무리 선택지)
[AI]: "모든 작업과 전체 테스트 스위트가 통과했고 리뷰도 깨끗합니다. 브랜치를 병합할 수 있습니다!"
```
