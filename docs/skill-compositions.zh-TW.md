# Superpowers MCP：技能編排與工作流流水線指南 (Skill Compositions & Workflow Pipelines)

[English](skill-compositions.md) | [繁體中文](skill-compositions.zh-TW.md) | [日本語](skill-compositions.ja.md) | [한국어](skill-compositions.ko.md) | [Español](skill-compositions.es.md) | [Português (BR)](skill-compositions.pt-BR.md) | [हिन्दी](skill-compositions.hi.md)

> **單一來源（Source of Truth）：** 本英文文件為正式版本。技能行為變更時請先更新英文版，再同步翻譯。


## 1. 選擇工作流 (Choose a Workflow)

這些 prompts 是**互動式工作流啟動器**，而非伺服器端自動化。選取其一會將結構化指令加入對話；host agent 必須具備檔案、終端機與 Git 存取權，並在每個階段呼叫 `read_skill`。流程會在設計核准、計畫審閱與分支收尾決策時暫停，等待使用者決定。

| 目標 | MCP Prompt | 功能 |
| :--- | :--- | :--- |
| 開發新功能 | `feature-pipeline` | 啟動完整的互動式功能開發流程。 |
| 調查並修復複雜 Bug | `structured-debug` | 啟動結構化除錯流程。 |
| 規劃大型重構或遷移 | 搭配重構情境的 `skill-composition` | 推薦 Pipeline 3；目前尚無專屬啟動 prompt。 |
| 穩定舊程式碼庫 | 搭配舊系統情境的 `skill-composition` | 推薦 Pipeline 4；目前尚無專屬啟動 prompt。 |
| 效能優化、hotfix、spike、接續工作、處理審查回饋，或非後端工作 | 見第 4 節的「情境配方 (Scenario Recipes)」 | 情境中出現相關字眼（例如 "hotfix"、"optimize"、"prototype"）時，`skill-composition` 會指名對應配方。 |
| 修復一個小而明確的 Bug | 搭配 "quick fix: ..." 這類情境的 `skill-composition` | 出現明確的「小/快速」訊號時推薦 Pipeline 5（Quick Fix）；單純的「修一個 bug」情境仍推薦 Pipeline 2。沒有專屬啟動 prompt。 |

跨客戶端通用的呼叫方式是客戶端的 **MCP Prompts 選單**。Slash-command 名稱依客戶端而異；僅在對話中提及 prompt 名稱，並不保證客戶端會取回它。

同一份指南也以 `guide://superpowers/skill-compositions` 暴露給 MCP 客戶端。為節省上下文，可只讀其中一段：`guide://superpowers/skill-compositions/index` 列出所有段落，`guide://superpowers/skill-compositions/<section>` 只回傳單一流程或配方。

### 依任務規模選擇 (Pick by Task Size)

從能涵蓋風險的最輕量流程開始，證據顯示不夠時再升級。

| 情況 | 使用 |
| :--- | :--- |
| 錯字、註解或僅文件的修改，行為不變 | 不需要流程：直接修改；若有檢查指令，再執行 `verification-before-completion`。 |
| 單一可重現的 Bug，且已知可疑範圍 | Pipeline 5（Quick Fix） |
| 多個失敗、不穩定測試、原因不明或生產環境事故 | Pipeline 2 |
| 新功能或新模組 | Pipeline 1 |
| 必須保持行為不變的重構 | Pipeline 3（若該區域沒有測試，先跑 Pipeline 4） |
| 缺乏測試或風格混亂的舊程式碼 | Pipeline 4 |

**升級規則：**
- 第一個假說失敗後根因仍不明，或 `systematic-debugging` 已經三次修復失敗並要求質疑架構時，Pipeline 5 升級為 Pipeline 2。
- 修復需要新增行為或變更介面時，Pipeline 5 升級為 Pipeline 1。
- Pipeline 4 銜接 Pipeline 3：特徵化測試鎖定現有行為後，重構才有真正的安全網。

### 前置需求 (Prerequisites)

- 在可存取目標儲存庫、檔案、終端機與 Git 的 agent 會話中執行。
- 建立 worktree 需要 Git 儲存庫，以及建立分支與目錄的權限。
- `subagent-driven-development` 需要 host 提供的多 agent 工具。若無可用，`feature-pipeline` 會以 `executing-plans` 作為 inline 替代。
- Push、pull request、merge 與破壞性清理仍屬使用者明確決策。

## 2. 為什麼需要技能組合 (Why Skill Compositions Matter)

`superpowers-mcp` 的 15 個核心技能涵蓋軟體開發生命週期，從需求釐清、規劃，到 TDD、除錯、驗證、程式碼審查與分支整合。每個技能是一把精準的工具；真實開發需要的是**工作流編排**。技能組合把鬆散的 AI 互動轉成嚴謹、可重複、有防護的流水線。

---

## 3. 核心架構守則 (Core Architectural Principles)

編排技能時，必須恪守以下五大防護機制：

1. **物理隔離優先 (Isolation First via Git Worktrees)**：凡涉及多 Agent 協作或平行除錯，必須使用 `superpowers:using-git-worktrees` 建立獨立目錄，避免檔案衝突與環境污染。
2. **測試驅動開發 (TDD by Default)**：程式碼變更前必須先有失敗測試（Red-Green-Refactor），確保迴歸安全。
3. **雙層審查閘門 (Dual-layer Review)**：Task 級別的規格合規檢查與 Feature 級別的分支審查（`requesting-code-review` / `receiving-code-review`）不可省略。
4. **全套驗證後方可完結 (Verification Before Completion)**：宣告完成或合併分支前，必須執行全專案測試套件、型別檢查與 Linter（`verification-before-completion`）。
5. **遠端安全邊界（Local Commits Only）**：Commit 一律保持本地，未經計畫或人類夥伴指示不得 push/pull/fetch；從共享 ref 開分支時必須 `--no-track`（或於首次 commit 前 `--unset-upstream`），確保功能分支不追蹤共享分支；且嚴禁改寫共享分支（只能以 `git revert` 前向修正）。

---

## 4. 五大標準工作流流水線 (Five Standard Workflow Pipelines)

**入口：** 每條流水線都置於 `using-superpowers` 之下，該技能由 `session-start` prompt 注入。它會先為每項任務分級（直接回答、載入單一技能，或執行流水線；拿不準時取較高一級），所以流水線是依這條規則選出，而不是靠記憶。下列流程圖是順利的情況；當某個閘門失敗時，請使用本節結尾的「失敗回圈 (Failure Loops)」。

### Pipeline 1: 端到端新功能開發 (Feature Development Pipeline)
**適用於：** 開發新功能、重大模組或核心子系統的強化。

```mermaid
flowchart LR
    F1[brainstorming] --> F2[writing-plans]
    F2 --> F3[using-git-worktrees]
    F3 --> F4["subagent-driven-development / executing-plans (with TDD)"]
    F4 --> F5[verification-before-completion]
    F5 --> F6[requesting-code-review]
    F6 --> F7[finishing-a-development-branch]
```

| 步驟 | 技能 (Skill) | 職責與產出 |
| :--- | :--- | :--- |
| **1. 需求與設計** | `brainstorming` | 釐清意圖、約束與邊界條件；依工作大小決定（一則訊息講得完的改動不需要設計文件）；輸出設計規格（Design Spec）。 |
| **2. 計畫制定** | `writing-plans` | 將 Spec 拆成可獨立驗證的小任務，並標註 Recommended Skill。 |
| **3. 環境隔離** | `using-git-worktrees` | 建立獨立的 Git Worktree，保護主分支與進行中的工作。 |
| **4. 任務執行** | `subagent-driven-development` 或 `executing-plans` | host 支援時使用全新 Subagent，否則採 inline 執行；實作任務載入 `test-driven-development`（Red ➔ Green ➔ Refactor）。 |
| **5. 全套驗證** | `verification-before-completion` | 執行完整測試套件、Linter 與型別檢查；若無測試指令，則須重新開啟成品並逐項核對需求。 |
| **6. 對抗式審查** | `requesting-code-review` | 組裝 Review Package，進行完整的程式碼與架構審查。 |
| **7. 分支收尾** | `finishing-a-development-branch` | 先匯出延後發現（PR 清單或提交 follow-ups 檔），再列出可用的 merge/PR/保留選項，只執行使用者選定的那一項。 |

---

### Pipeline 2: 結構化多點除錯 (Structured Troubleshooting Pipeline)
**適用於：** 複雜 Bug、不穩定測試、多個測試失敗或生產環境事故。

```mermaid
flowchart LR
    D1[systematic-debugging] --> D2[using-git-worktrees]
    D2 --> D3[dispatching-parallel-agents]
    D3 --> D4[test-driven-development]
    D4 --> D5[verification-before-completion]
    D5 --> D6[requesting-code-review]
    D6 --> D7[finishing-a-development-branch]
```

1. **`systematic-debugging`**：分析根因，將失敗拆解為獨立、可驗證的假說。
2. **`using-git-worktrees`**：為平行調查建立隔離 Worktree，避免測試互相干擾。
3. **`dispatching-parallel-agents`**：平行分派 Subagent，分別驗證或推翻各假說。
4. **`test-driven-development`**：先寫最小的失敗重現測試，再進行針對性修復。
5. **`verification-before-completion`**：確認全部測試通過且輸出乾淨。
6. **`requesting-code-review`**（與 `receiving-code-review`）：審查修復差異，確保有防護性迴歸測試，並解決所有審查發現。
7. **`finishing-a-development-branch`**：合併 Bugfix 分支，移除暫存 Worktree，清理工作區。

---

### Pipeline 3: 大型重構與系統遷移 (Large Refactoring & Migration Pipeline)
**適用於：** 核心架構重構、框架遷移或服務拆分。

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

1. **`brainstorming`**：定義介面契約、過渡策略與行為一致性的驗證標準。
2. **`writing-plans`（Skeleton-First 模式）**：先設計跨所有子系統、最薄的端到端切片。
3. **`using-git-worktrees`**：建立專用的長效遷移 Worktree。
4. **`test-driven-development`（特徵化守門）**：動到要重構的程式碼之前，先用特徵化測試鎖定其目前行為，這些測試必須在未修改的程式碼上通過。把它們放在計畫最前面的任務，讓之後每個重構任務都有它們把關。若該區域已有可信的覆蓋率，就不必新寫測試，改為記錄通過的測試套件作為基準。該區域幾乎沒有覆蓋時，先跑 Pipeline 4。
5. **`subagent-driven-development`**：分階段執行重構任務，每個任務都有強制的審查閘門。特徵化測試轉紅代表行為變了：先停下來判斷這個變更是否有意為之，再決定要不要改測試。
6. **`verification-before-completion`** + **`requesting-code-review`**：完整迴歸驗證與架構審查。
7. **`finishing-a-development-branch`**：合併遷移分支，清理 Worktree，完成交付。

---

### Pipeline 4: 舊專案工程防護網建立 (Legacy Codebase Safety Net)
**適用於：** 缺乏自動化測試覆蓋或風格不一致的遺留程式碼庫。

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

1. **`brainstorming`**：辨識關鍵業務路徑與高風險模組。
2. **`writing-plans`**：制定補充特徵化與邊界測試的路線圖。
3. **`using-git-worktrees`**：在隔離的 Worktree 中作業，讓新測試與缺陷修復在審查通過前不進入主分支。
4. **`test-driven-development`**：以 TDD 特徵化守門（變異→確認失敗→VCS 還原→維持綠燈），針對既有行為編寫 golden-master 與迴歸測試。
5. **`systematic-debugging`**：針對建立測試基準時浮現的隱藏缺陷做根因排查。
6. **`verification-before-completion`**：鞏固自動化 CI 測試防線。
7. **`requesting-code-review`**：把新增的測試當成交付物來審查：它們鎖定的是真實行為而非實作細節嗎？每個修掉的缺陷，是否都有一個「沒有修復就會失敗」的測試？
8. **`finishing-a-development-branch`**：列出 merge/PR/保留選項並清理 Worktree。若下一步是重構，從完成的基準接續進入 Pipeline 3。

---

### Pipeline 5: 快速修復 (Quick Fix)
**適用於：** 已知範圍內單一可重現的 Bug，完整的 Worktree、多 Agent 調度與分支儀式的成本會超過修復本身。

```mermaid
flowchart LR
    Q1[systematic-debugging] --> Q2[test-driven-development]
    Q2 --> Q3[verification-before-completion]
    Q3 -. "regression or new failure" .-> Q1
```

1. **`systematic-debugging`**：改動任何東西之前，先重現失敗並確認根因。不要因為修法看起來顯而易見就跳過。
2. **`test-driven-development`**：寫一個能重現 Bug 的失敗測試，做出讓它變綠的最小改動，必要時才重構。
3. **`verification-before-completion`**：執行完整測試套件、型別檢查與 Linter，而不只是新測試。

**只有同時滿足下列條件，才留在這條流水線：** 只有一個可疑的根因、除了該 Bug 之外沒有介面或行為變更、沒有平行調查。否則依「依任務規模選擇」的說明升級。Commit 保持本地，任何 push、PR 或 merge 仍和其他流水線一樣，屬於使用者的明確決策。

---

### 情境配方 (Scenario Recipes)

配方是以相同技能組成的輕量變體，涵蓋五條流水線沒有點名的情境。每個配方都保有第 3 節的安全原則。括號內的技能為選用。

**日常工程**

| 配方 | 鏈 | 關鍵規則 |
| :--- | :--- | :--- |
| **效能優化 (Performance Optimization)** | `systematic-debugging`（量測與 profile）➔ `using-git-worktrees` ➔ `test-driven-development`（鎖定行為、加入效能預算檢查）➔ `verification-before-completion` ➔ `requesting-code-review` | 沒有基準數字就不改；事後重跑同一個指令並回報前後數字。行為必須保持一致。 |
| **處理審查回饋 (Review Feedback Response)** | `receiving-code-review` ➔ 每一項用 `test-driven-development` 或 `systematic-debugging` ➔ `verification-before-completion` ➔ 對修復差異執行 `requesting-code-review` | 先對照程式碼驗證每一項；建議有誤時附理由反駁；一次只處理一項。 |
| **相依套件或執行環境升級 (Dependency or Runtime Upgrade)** | `using-git-worktrees` ➔ `verification-before-completion`（綠燈基準）➔ 升級 ➔ 每個壞掉的地方用 `systematic-debugging`（互相獨立時用 `dispatching-parallel-agents`）➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | 一次只升一件事。含 "upgrade" 的情境會被推薦 Pipeline 3；只有相依套件變動且行為不應改變時才用這個配方。 |
| **正式環境緊急修復 (Production Hotfix)** | `systematic-debugging` ➔ `test-driven-development`（最小的失敗重現）➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | Pipeline 5 加上強制審查與分支收尾。先上線最小的改動，更深入的修復再走 Pipeline 2。 |
| **Spike / 原型 (Spike / Prototype)** | `brainstorming`（這次 spike 要回答的問題）➔ `using-git-worktrees`（用完即丟）➔ 探索 ➔ 寫下答案 | 拋棄式程式碼要跳過 TDD，需要人類夥伴同意。Spike 程式碼永遠不合併，從答案出發啟動 Pipeline 1。只有人類夥伴要求時才丟棄。 |
| **接續中斷的工作 (Resume Interrupted Work)** | `using-superpowers` ➔ 讀計畫、規格與 ledger ➔ `using-git-worktrees`（確認工作區正確）➔ 從第一個未完成的任務起用 `executing-plans` 或 `subagent-driven-development` ➔ `verification-before-completion` | Ledger 就是記憶：繼續前先重跑基準測試，不要重做 ledger 已記錄的任務。 |

**後端程式碼之外**

| 配方 | 鏈 | 關鍵規則 |
| :--- | :--- | :--- |
| **前端 / UI 變更 (Frontend / UI Change)** | `brainstorming`（狀態、無障礙、響應式）➔ `using-git-worktrees` ➔ `test-driven-development`（邏輯與元件行為）➔ `verification-before-completion` ➔ `requesting-code-review` | 驗證包含實際執行應用程式並操作被改動的流程，而不只是跑測試套件。 |
| **資料 / ML / 分析 (Data / ML / Analytics)** | `brainstorming`（假說、指標、資料集）➔ `test-driven-development`（在小型 fixture 上驗證轉換）➔ `verification-before-completion` ➔ `requesting-code-review` | 以固定的 seed 端到端重跑並記錄數字；關於結果的主張必須有重跑的輸出為憑。 |
| **基礎設施 / 設定 (Infrastructure / Config)** | `brainstorming`（影響範圍、回復方式）➔ `using-git-worktrees` ➔ `verification-before-completion`（dry-run 或 plan 輸出）➔ `requesting-code-review` ➔ `finishing-a-development-branch` | 套用到真實環境，和任何 push 或 merge 一樣，屬於使用者的明確決策。 |
| **資安審查 (Security Review)** | `security-review` （盤點、掃描、驗證、檢查範圍聲明） ➔ `systematic-debugging` + `test-driven-development` (每項已確認的發現) ➔ `verification-before-completion` | 屬於程式碼審查，不是滲透測試：結尾必須交代哪些有查、哪些沒查，絕不說「安全」。外洩的機密先輪替。 |
| **資安修補 (Security Fix)** | `systematic-debugging`（重現）➔ `test-driven-development`（在缺陷上會失敗的迴歸測試）➔ `verification-before-completion` ➔ `requesting-code-review` | 把細節寫進公開的 commit 或 PR 文字之前，先遵循你的揭露流程。 |
| **文件、研究、寫作 (Docs, Research, Writing)** | `brainstorming`（讀者、範圍）➔ `writing-plans`（較長的內容）➔ `verification-before-completion` ➔ `requesting-code-review` | 沒有測試指令：重新開啟成品，逐項核對需求。 |
| **技能撰寫 (Skill Authoring)** | `writing-skills` ➔ 以貼近實際的情境測試該技能 ➔ `requesting-code-review` | 把技能當程式碼對待：沒有先失敗的情境，就不寫技能。 |

---

### 失敗回圈 (Failure Loops)

流程圖只畫順利的情況。閘門失敗時，回到能解決問題的那一步，而不是硬往前推。

| 失敗的閘門 | 回到 | 規則 |
| :--- | :--- | :--- |
| 設計審查或 `builder-check` 發現缺口 | `brainstorming` | 修訂設計規格並重跑檢查。 |
| `plan-reviewer` 退回計畫 | `writing-plans` | 修訂計畫並重新審查。 |
| 新測試在任何程式碼變更之前就通過 | `test-driven-development` | 修正測試；它必須先因為正確的原因失敗。 |
| 單一任務審查發現問題（`subagent-driven-development`） | 同一個任務 | 修復一輪，再做範圍限定的 `sdd-re-review`，上限 5 輪；到達上限時，把每個未解決的發現裁決後寫入 ledger。 |
| 驗證失敗 | 造成該變更的那一步 | 原因不明時，改用 `systematic-debugging`；絕不宣稱完成。 |
| 程式碼審查有阻擋性發現 | `receiving-code-review`，接著修復 | 重跑驗證，並對修復差異重新發起審查。 |
| `systematic-debugging` 中三次修復都失敗 | `brainstorming` | 質疑架構，而不是嘗試第四次修復。 |

---

### Meta 技能：會話鑑識 (Session Forensics)

五條流水線之外，**`diagnosing-superpowers`** 可依據磁碟上的對話紀錄重建過去某次會話的出錯經過：需求訪談、會話定位、多路分析師並行產出附引證的報告，之後可選擇性產出脫敏 bundle 或 GitHub issue 草稿。當某次會話無視計畫、重複勞動，或產出無人能解釋的結果時就用它。MCP server 只負責提供技能內容，Agent 以自身工具讀取紀錄檔，因此對話紀錄不會經過 server。

---

## 5. 計畫驅動的技能編排規格 (Plan-Driven Skill Metadata Schema)

在 `writing-plans` 產生的計畫中，可針對各任務指定建議使用的技能：

```markdown
### Task 1: 實作 Token 驗證中介軟體 (Token Middleware)

**Files:**
- Create: `src/auth/jwt.ts`
- Test: `tests/auth/jwt.test.ts`

**Recommended Skill:** `superpowers:test-driven-development` (or relevant skill)

**Checklist:**
- [ ] 1. 編寫過期與無效簽名的失敗測試 (FAIL) — verify with: `npm test`
- [ ] 2. 實作最小簽名驗證 (PASS) — verify with: `npm test`
- [ ] 3. 重構並確保型別安全 — verify with: `npx tsc --noEmit`
```

### 主 Agent 與 Subagent 調度協議
當主 Agent 派發任務 Subagent 時：
1. 主 Agent 讀取計畫任務中指定的 `Recommended Skill`。
2. 主 Agent 在指示中要求 Subagent 透過 `read_skill(skill_name)` 載入該技能（需要時先傳入 `section: "outline"`，只載入任務所需的段落）。
3. Subagent 嚴格按照該技能的方法（例如 Red-Green-Refactor）執行任務。

---

## 6. MCP Prompts 跨平台支援

`superpowers-mcp` 在各 IDE（Cursor、Antigravity、VS Code、Devin Desktop）提供可直接使用的原生 MCP prompts：

| MCP Prompt | 參數 | 用途 |
| :--- | :--- | :--- |
| **`feature-pipeline`** | 必填 `feature_name`、選填 `requirements` | 啟動互動式端到端新功能開發流程。 |
| **`structured-debug`** | `issue_description`, `failing_tests` | 啟動互動式結構化除錯流程；主機支援時可平行驗證假說。 |
| **`skill-composition`** | `scenario` | 針對功能、除錯、重構或舊系統任務動態推薦技能組合。情境文字可以用英文、中文、日文、韓文、西班牙文或葡萄牙文撰寫；若沒有任何規則符合，prompt 會明說並列出所有流水線。 |
| **`session-start`** | - | 注入 Superpowers 基礎環境與技能使用守則。 |
| **`sdd-implementer`** | `brief_file`, `task_name`, ... | SDD 任務實作子代理 Prompt 範本。 |
| **`sdd-task-reviewer`** | `brief_file`, `report_file`, `review_file`, ... | SDD 單一任務規格與品質審查子代理 Prompt 範本。 |
| **`sdd-re-review`** | `brief_file`, `review_file`, `previous_findings`, ... | SDD 修復輪次範圍限定覆審子代理 Prompt 範本。 |
| **`builder-check`** | `design_file, domain` | 新鮮視角的建造者檢查 Prompt：由建造者閱讀已核准的設計，列出仍需釐清的問題。 |
| **`plan-reviewer`** | `plan_file`, `spec_file` | 對抗式實作計畫審查子代理 Prompt 範本。 |

---

## 7. 如何在 IDE 中實際操作與觸發 (How to Use in Practice)

安裝 `superpowers-mcp` 後，從原生 MCP prompt 出發，讓它的指令載入所需的技能。

### 方式 A：使用客戶端的 MCP Prompts 選單（最推薦）
在支援 MCP prompts 的客戶端：
1. 確認已設定的 `superpowers` MCP server 處於連線狀態。
2. **開發新功能**：選擇 `feature-pipeline`，輸入 `feature_name` 與選填的 `requirements`。
3. **排查 Bug / 失敗測試**：選擇 `structured-debug`，貼上錯誤紀錄或失敗的測試名稱。
4. **自訂 / 架構任務**：選擇 `skill-composition`，讓 AI 針對您的情境推薦最合適的流水線。

您的客戶端也可能提供含命名空間的 slash command；請查看它的 prompt 選單確認實際語法。

### 方式 B：直接用自然語言告訴 AI
您可以要求 agent 依照某個命名的工作流，但這不保證客戶端會取回原生 MCP prompt。需要確定行為時，請從 MCP Prompts 選單選取。
- *「請按照 `feature-pipeline` 的流程，幫我開發 [功能名稱]」*
- *「請用 `structured-debug` 流程幫我分析並修復這個報錯：[貼上報錯訊息]」*
- *「請按照 `docs/skill-compositions.zh-TW.md` 的 Refactoring Pipeline 幫我重構 [模組名稱]」*

### 💬 實戰互動節奏示範（以開發新功能為例）：
```text
[您]: （選取 `feature-pipeline`，輸入「折扣券結帳系統」）
[AI]: （以 `read_skill` 載入 brainstorming）「折扣券是否會過期？能和全館折扣疊加嗎？」
[您]: 「會過期，不能疊加。」
[AI]: （設計核准後載入 `writing-plans`）「計畫已建立於 docs/superpowers/plans/...，請審閱。」
[您]: 「看起來沒問題，開始執行。」
[AI]: （Worktree ➔ SDD 或 inline 替代 ➔ TDD ➔ 驗證 ➔ 審查 ➔ 分支收尾選項）
[AI]: 「所有任務與全套測試皆已通過，審查完成，分支已就緒可合併！」
```
