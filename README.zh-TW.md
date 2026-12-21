# Superpowers MCP Toolpack 使用指南

[English](README.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português (BR)](README.pt-BR.md) | [हिन्दी](README.hi.md)

[![版本](https://img.shields.io/badge/version-7.1.2-blue.svg)](https://github.com/Poseidoncode/superpowers-mcp)
[![授權](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

本文檔總結了將 Superpowers 技能庫與自主 Agent 工作流架構打包成獨立、高效能且安全加固的 **Model Context Protocol (MCP)** 伺服器之相關資訊與使用說明。

---

## 🚀 安裝與使用方式

### 支援的環境與 Agent 平台

- **AI 程式碼編輯器與 IDE**：**Antigravity (AGY)**、**Cursor**、**VSCode**（GitHub Copilot）、**VSCode Insiders**（GitHub Copilot）、**Devin Desktop**、**Trae**、**Cline**、**Kilo Code**、**Qoder**、**Kiro**、**MiniMax Code Desktop**（需手動配置）、**Codex**。
- **AI 桌面應用與 Agent 工具**：**Claude Desktop**、**Pi Desktop**、**QwenPaw**、**Hermes Desktop**、**Kimi Work**、**Goose**、**OpenClaw**。
- **開源與私有化 AI 平台**：**AnythingLLM**、**LibreChat**。

### 提供之 MCP 協議功能

| 協議功能 | 包含項目 / 數量 | 說明 |
| :--- | :--- | :--- |
| **Tools (工具)** | `list_skills`, `read_skill` | 依需求探索技能，並可只載入 outline、指定段落或完整操作規範。 |
| **Prompts (提示詞)** | 9 個原生 Prompts | `session-start`, `feature-pipeline`, `structured-debug`, `skill-composition`, `sdd-implementer`, `sdd-task-reviewer`, `sdd-re-review`, `builder-check`, `plan-reviewer` |
| **Resources (資源)** | 16 項技能 URI + 1 項指南 | `skill://superpowers/<skill-name>`，以及 `guide://superpowers/skill-compositions` |

### 與 AI Agent 對話（基礎操作）

安裝或配置完成後，MCP 客戶端即可發現 Superpowers 的 tools、prompts 與 resources。MCP prompt 必須由使用者選取；之後是否載入技能，取決於 Agent 是否遵循 prompt 並呼叫 `read_skill`。

**基礎互動範例：**
- **初始化工程規範**：「套用 `session-start` prompt」（注入 Superpowers 技能體系與工程紀律）
- **查詢所有可用技能**：「列出所有 superpowers 技能」
- **載入單一技能**：「先用 `read_skill` 的 `section=\"outline\"` 讀取 `brainstorming`，再只載入這次需要的段落」

---

## ⚡ 快速全域一鍵設定 (Targeted One-Click Setup)

為了讓您在最短時間內啟用 Superpowers，我們提供了**精確指定、尊重環境隱私、杜絕批量侵入**的跨平台一鍵安裝工具。

> [!NOTE]
> **可在系統任何目錄下直接執行**：您不需要預先切換到特定專案目錄，也無須 clone 本儲存庫。在終端機的**任意目錄**皆可直接執行以下指令！安裝程式會自動鎖定您系統中的全域設定檔（以使用者家目錄為基準），一次設定、全域與所有專案皆可自動生效。

ChatWise 與 Cherry Studio 需手動匯入，請見[桌面版匯入指南](docs/desktop-setup.md)。

### 1. 選擇您的 AI Agent / 編輯器（一鍵精準設定）

請依據您使用的客戶端，在終端機複製並執行對應指令：

| Harness / 客戶端 | 支援 OS | 專屬一鍵設定指令 | 全域設定檔路徑 |
| :--- | :--- | :--- | :--- |
| **LM Studio** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target lmstudio` | `~/.lmstudio/mcp.json` |
| **Roo Code (VS Code Desktop)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target roo` | `.../rooveterinaryinc.roo-cline/settings/mcp_settings.json` |
| **Antigravity (Google DeepMind)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target antigravity` | `~/.gemini/config/mcp_config.json` |
| **Pi Desktop / Pi Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target pi-desktop` | `~/.pi/agent/mcp.json` |
| **Cursor** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cursor` | `~/.cursor/mcp.json` |
| **GitHub Copilot (VS Code)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot` | `Code/User/mcp.json` *(VS Code `servers` 格式)* |
| **GitHub Copilot (VS Code Insiders)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot-insiders` | `Code - Insiders/User/mcp.json` *(VS Code `servers` 格式)* |
| **Hermes Desktop / Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target hermes` | `~/.hermes/config.yaml` *(Win: `%LOCALAPPDATA%\hermes`)* |
| **Kimi Work / Kimi Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kimi` | `~/.kimi-code/mcp.json` |
| **Claude Desktop** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target claude` | `Claude/claude_desktop_config.json` |
| **Devin Desktop (原 Windsurf)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target devin` | `~/.config/devin/mcp_config.json` *(或 `windsurf`)* |
| **QwenPaw (個人 AI 助理工作站)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qwenpaw` | `~/.qwenpaw/config.json` *(相容 `copaw`)* |
| **Cline (VS Code / CLI)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cline` | `.../saoudrizwan.claude-dev/settings/cline_mcp_settings.json` |
| **Kilo Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kilo` | `~/.config/kilo/kilo.jsonc` *(自適應 `mcp` 規格)* |
| **Qoder** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qoder` | `~/.qoder/settings.json` |
| **Kiro** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kiro` | `~/.kiro/settings/mcp.json` |
| **Trae** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target trae` | `.../Trae/User/mcp.json` *(支援 Trae CN)* |
| **Codex** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target codex` | `~/.codex/config.toml` *(TOML `[mcp_servers]`)* |
| **OpenClaw** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target openclaw` | `~/.openclaw/openclaw.json` *(JSON5 `mcp.servers`)* |
| **Goose** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target goose` | `~/.config/goose/config.yaml` *(Win: `%APPDATA%\Block\goose\config\config.yaml`)* |

*(若偏好使用 Bun，指令可加上 `--bun`，例如 `npx -y superpowers-mcp setup --target cursor --bun`)*

---

### 2. 透過 Curl / PowerShell 一鍵設定

- **macOS / Linux（透過 Curl 指定目標）：**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.sh | bash -s -- --target cursor
  ```

- **Windows（透過 PowerShell 指定目標）：**
  ```powershell
  & ([scriptblock]::Create((irm https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.ps1))) -Target cursor
  ```

> [!IMPORTANT]
> **安全性**：MCP 伺服器無應用層認證（本地 stdio 信任模型）。透過管道執行的 `curl`/`irm` 安裝腳本會追蹤可變的 `main` 分支；建議 clone 後執行 `./scripts/install.sh` / `.\scripts\install.ps1`，或固定 release tag。儲存庫已附帶可執行的 setup bundle，因此這條本地路徑不必先安裝開發依賴。自訂 `SKILLS_PATH` 目錄內的所有技能內容均視為可信的 agent 指令。詳見 [`SECURITY.md`](SECURITY.md)。

#### 常用進階參數：
- `--dry-run`：預覽即將修改的檔案與配置內容，不實際寫入磁碟。
- `--remove`：從指定目標 Harness 安全移除 Superpowers 配置。
- `--backup`：修改前建立時間戳記 `.bak` 備份檔（預設為關閉，維持系統純淨零殘留）。
- `--bun`：在產生的設定中改用 `bunx` 啟動，享受極速啟動效能。
- `--target <name>`：指定目標名稱（支援常用別名，如 `code`、`vscode`、`kimi-code` 等）。

產生的客戶端設定會固定 `superpowers-mcp@7.1.2`，並使用 `npx --prefer-offline`，避免每次啟動客戶端都查詢 latest。升級套件後可重新執行 setup 以更新固定版本；設定程式也會印出重啟、啟用與驗證步驟。

---

## 🛠️ 手動 MCP 配置 (Manual Configuration)

若您偏好手動設定，可將以下設定加入您的 IDE 或 MCP 客戶端（例如 Cursor、Antigravity、VSCode、AnythingLLM 等）。

### 方法：NPX / BUNX（推薦）

這是最簡單的方式，因為它會自動處理路徑解析。

#### 使用 Bun（較快）
```json
{
  "superpowers": {
    "command": "bunx",
    "args": ["superpowers-mcp@7.1.2"]
  }
}
```

#### 使用 Node/NPM（macOS / Linux）
```json
{
  "superpowers": {
    "command": "npx",
    "args": ["-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

#### Windows（Node/NPM）

Windows 上的套件執行器通常是 command shim；請使用 `setup --print-config` 產生的 `cmd.exe` 包裝：

```json
{
  "superpowers": {
    "command": "cmd.exe",
    "args": ["/d", "/s", "/c", "npx", "-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

若使用 Bun，請執行 `--print-config --bun`；輸出會保留 `cmd.exe` 包裝，並將內層命令改為 `bunx superpowers-mcp@7.1.2`。

---

## 🔄 技能編排與工作流流水線 (Skill Compositions & Pipelines)

當執行多步驟的複雜任務時，請使用以下**互動式工作流啟動器**。它會啟動 Agent 引導的流程，並在設計、計畫審閱與分支收尾時等待使用者決定；它不是伺服器端無人值守自動化。詳見 [`docs/skill-compositions.zh-TW.md`](docs/skill-compositions.zh-TW.md)。

### 1. 端到端新功能開發管線 (Feature Development Pipeline)
```
brainstorming ➔ writing-plans ➔ using-git-worktrees ➔ subagent-driven-development (TDD) ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **啟動方式**：從客戶端的 MCP Prompts 選單選取 `feature-pipeline`，提供必要的 `feature_name` 與選填的 `requirements`。
- **流程特色：** 需求確認 (Spec) ➔ 任務拆解 (Plan) ➔ Worktree 隔離 ➔ 獨立 Subagent + TDD 實作 ➔ 全套測試驗證 ➔ 專家代碼審查 ➔ 分支收尾。

### 2. 結構化多點除錯管線 (Structured Troubleshooting Pipeline)
```
systematic-debugging ➔ using-git-worktrees ➔ dispatching-parallel-agents ➔ test-driven-development ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **啟動方式**：從 MCP Prompts 選單選取 `structured-debug`，提供錯誤描述或失敗測試。
- **流程特色：** 根因分析拆解假說 ➔ Worktree 隔離平行排查 ➔ 多 Agent 驗證 ➔ 編寫失敗測試並修復 ➔ 全套迴歸驗證 ➔ 審查結果解決 ➔ 分支合併收尾。

### 3. 動態技能導引 (Dynamic Workflow Guide)
- **啟動方式**：選取 `skill-composition` 取得重構、遷移或舊系統的流程建議；這些情境目前沒有各自獨立的啟動 prompt。
- **流程特色：** 針對大型重構、舊代碼防護網建立或團隊新人上手，動態推薦最佳步驟：
  - **大型重構與遷移 (Pipeline 3)：** `brainstorming` ➔ `writing-plans (skeleton-first)` ➔ `using-git-worktrees` ➔ `subagent-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`
  - **舊專案工程防護網 (Pipeline 4)：** `brainstorming` ➔ `writing-plans` ➔ `test-driven-development (characterization)` ➔ `systematic-debugging` ➔ `verification-before-completion`
  - **Quick Fix（Pipeline 5）：** `systematic-debugging` ➔ `test-driven-development` ➔ `verification-before-completion`，適用於已知範圍內單一可重現的 Bug；僅在明確出現「小/快速」訊號時才推薦。
  - **情境配方：** 針對 hotfix、效能優化、審查回饋、spike、接續工作、升級、前端、資料、基礎設施、資安修補、文件與技能撰寫的輕量變體。可用 `guide://superpowers/skill-compositions/<section>` 只讀一段（索引：`guide://superpowers/skill-compositions/index`）。


---

## 📋 支援技能總覽 (16 項核心技能與適用情境)

為了讓您能快速選用合適的技能，我們將 16 個技能依照軟體開發生命週期 (SDLC) 進行分類，並整合其核心用途與社群推薦使用情境：

| # | 開發階段 (Phase) | 技能名稱 (Skill Name) | 它是幹嘛用的？ (Purpose & Core Value) | 推薦使用情境 (Recommended Scenario) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **🚀 規劃與設計** | **`brainstorming`** | **需求澄清與設計探索**：在寫代碼前探索架構方案、釐清邊界，產出 Spec。內建 Visual Companion 瀏覽器即時設計審查。 | 啟動任何新功能或大改版前，防止 AI 直接衝進去寫 code。 |
| 2 | **🚀 規劃與設計** | **`writing-plans`** | **實作計畫拆解**：將設計規格分解為獨立可測試的原子任務清單，標註精確檔案參照與 Recommended Skill。 | 進行多檔案重構、複雜遷移或大型開發前，建立清晰藍圖。 |
| 3 | **💻 開發與實作** | **`executing-plans`** | **會話內計畫執行**：在當前會話中依據計畫逐步執行全部任務，完成後再做一次全分支審查。 | 不需要開多個 Subagent 時的連續計畫執行。 |
| 4 | **💻 開發與實作** | **`subagent-driven-development`** | **子代理驅動開發 (SDD)**：為各任務派發乾淨上下文的獨立 Subagent 實作，並在任務間發起雙層對抗式代碼審查。 | 推薦的複雜計畫執行方式，防止上下文污染並提高精確度。 |
| 5 | **💻 開發與實作** | **`test-driven-development`** | **測試驅動開發 (TDD)**：嚴格執行「紅燈（寫失敗測試）➔ 綠燈（最小實作）➔ 重構」循環。 | 實作邏輯複雜功能時，確保代碼隨附測試且具備回歸防護。 |
| 6 | **🔍 除錯與排查** | **`systematic-debugging`** | **系統性除錯與根因分析**：將問題拆解為可測試的假說並設計驗證實驗，徹底杜絕盲猜式亂改。 | 遇到任何報錯、異常行為或難以重現的 Bug 時。 |
| 7 | **🛡️ 品質與驗證** | **`verification-before-completion`** | **完工前證據驗證**：強制執行全專案完整測試套件、型別檢查與 Linter，確認零迴歸。 | 聲稱「修好了」或「做完了」之前，提供完工鐵證。 |
| 8 | **🛡️ 品質與驗證** | **`requesting-code-review`** | **發起代碼審查**：產生 Review Package（差異與報告），主動從架構與代碼品質等多維度進行嚴格審查。 | 完成任務或提交 PR 前，主動尋求多維度架構與品質檢查。 |
| 9 | **🛡️ 品質與驗證** | **`receiving-code-review`** | **處理審查反饋**：系統性評估審查意見、修復問題並記錄裁決理由，確保每一條 Finding 均被妥善處理。 | 收到代碼審查反饋時，進行結構化修復與記錄。 |
| 10 | **🛡️ 品質與驗證** | **`finishing-a-development-branch`** | **分支整合與收尾**：驗證通過後進行分支合併/PR、清理 Git Worktree 與刪除暫存分支，完成乾淨交付。 | 功能開發完成後，乾淨整合至主分支並清理工作區。 |
| 11 | **🌿 版本控制** | **`using-git-worktrees`** | **Git Worktree 物理隔離**：為功能開發或平行調查建立獨立工作目錄，防止檔案衝突與環境污染。 | 同時進行多個任務或多 Agent 平行除錯時。 |
| 12 | **🤖 進階調度** | **`dispatching-parallel-agents`** | **並行代理調度**：在隔離環境中同時派發多個 Subagent 平行驗證獨立假說或處理多個子任務。 | 多個測試同時失敗，需要加速並行排查根因時。 |
| 13 | **🤖 進階調度** | **`using-superpowers`** | **Superpowers 基礎紀律**：MCP 入口技能，引導 Agent 在任何任務前主動搜尋並載入對應技能規範。 | 開啟對話時自動載入，規範 AI 的行為準則。 |
| 14 | **🤖 進階調度** | **`writing-skills`** | **技能撰寫與維護**：規範如何為團隊建立、測試與封裝新的 Superpowers 技能。 | 需要擴充專屬新技能或更新既有技能時。 |
| 15 | **🤖 進階調度** | **`diagnosing-superpowers`** | **會話鑑識與錯誤回報**：依據磁碟上的對話紀錄重建出錯原因並附引證；可產出脫敏 bundle 與 GitHub issue 草稿。 | 會話走偏需要證據釐清原因，或要向 Superpowers 維護者回報問題時。 |
| 16 | **🛡️ 品質與驗證** | **`security-review`** | **資安審查**：盤點入口點，執行依賴與機密掃描（含 git 歷史），逐項驗證發現，並以檢查範圍聲明收尾。屬於程式碼審查，不等同滲透測試。 | 出貨前處理認證、使用者輸入或機密的程式碼；或被要求檢查應用、API、前端是否有資安問題時。 |

## 🆕 最近更新

### v7.1.2（最新版）

- **全新 clone 即可 setup**：`scripts/install.sh` / `install.ps1` 內附已提交的 setup bundle，不需先安裝開發相依套件。產生的客戶端設定會固定 `superpowers-mcp@7.1.2`（npx 搭配 `--prefer-offline`，或以 `--bun` 使用 `bunx`）；升級後重新執行 setup 即可更新固定版本。
- **更可靠的 brainstorming companion**：預設每個專案只有一個伺服器、啟動鎖為原子操作、啟動器的存活檢查能發現被回收的背景程序、帶驗證的 `/health` 網址不會延長閒置逾時，並對過大的畫面輸出更清楚的記錄。
- **情境路由修正**：韓文 `렉`、日文 `ラグ` 不再誤中 디렉토리、フラグ 等詞；`stuck` / `hang` / `freeze` 只有在主詞是 UI、app 或 server 時才導向效能優化。
- **技能快取**：5 秒重驗證間隔只在所有技能目錄都被監視時生效；技能超過 64 個時維持 1 秒。

### v7.1.1

- **需要 Node 20 或更新版本**（對安裝環境是不相容變更）：`engines.node` 改為 `>=20`，因為 Node 18 已終止維護。npm 的 engine 檢查會拒絕 Node 18；CI 以 Node 20 與 22 執行。
- **同步 upstream obra/superpowers v7.1.0**：更安全的 worktree 建立（`START_HEAD` 檢查、修正 zsh 中覆蓋 `PATH` 的問題）、`main`/`master` 上的分支防護、含從未提交檔案時阻擋 worktree 清理、`diagnosing-superpowers` 草稿先經過清除，以及 `review-package`/`task-done` 現在要求 BASE/HEAD 必須能解析為 commit。
- **`brainstorming` 改寫（upstream v7.1.0）**：少問問題（只問會改變結果的）、先自己查專案，一則訊息講得完的改動不再寫設計文件和計畫。**行為變更**：先前的 Planning-Handoff Review 與三路徑分流已移除。
- **每個工作階段更省**：縮短 `list_skills`/`read_skill` 的說明；pipeline 現在先載入 outline，完整功能開發流水線的 outline 總量約 7.6K 字元。只有明確讀完整份時才會是約 8.92 萬字元（約 2.23 萬 token）；大型技能全文仍會提示改用 `section="outline"`，subagent-driven-development prompt 範本也縮小約 15%。
- **更快的測試**：`npm test` 並行執行各測試組（本機約從 50 秒降到約 31 秒；可用 `--serial` 與 `--jobs N` 覆寫），並新增測試，當 README 徽章或 `package-lock.json` 與 `package.json` 的版本不一致時會失敗。
- **版號規則**：`major.minor` 對應所同步的上游 obra/superpowers 版本，最後一個數字是本 fork 自己的發版序號（7.1.1 = 基於上游 v7.1.0 的第 1 版）。6.7.0 以前使用獨立版號。
- 範圍與限制請見 [SECURITY.md](SECURITY.md)。

### v6.7.0

- **每項任務使用更少上下文**：提供技能時會移除 Graphviz `dot` 流程圖（約 13 KB）。完整功能開發流水線現在約載入 8.29 萬字元（約 2.07 萬 token），並由新的 token 預算測試把關。
- **只載入技能的一部分**：`read_skill` 新增 `section` 參數。用 `section: "outline"` 列出技能的各段落與大小（brainstorming：約 1 KB，原本約 17 KB），再只要求需要的段落。
- **以分級取代「1% 規則」**：`using-superpowers` 改為三級（直接回答、單一技能、流水線），簡單任務不再載入技能。
- **六種語言的情境路由**：`skill-composition` prompt 可辨識英、中、日、韓、西、葡語情境；沒有符合時會明說，而不是亂猜。
- **流水線清單單一來源**：prompt 只展開被路由到的流水線；`using-superpowers` 不再重複各條技能鏈。
- 範圍與限制請見 [SECURITY.md](SECURITY.md)。

### v6.6.0

- **新技能 `security-review`**（共 16 個技能）：檢查自己的應用、API、前端或開發環境是否有資安問題。盤點入口點、執行現有的依賴、機密與 git 歷史掃描，把每項發現標為已確認或疑似，並說明哪些有檢查、哪些沒有。它不會說「安全」，屬於程式碼審查而非滲透測試。並新增 Security Review 情境配方。
- **新增 Quick Fix 流程與情境配方**：`docs/skill-compositions.md` 新增 Pipeline 5（Quick Fix）、依任務規模選流程的對照表、失敗回圈，以及 12 個情境配方（hotfix、效能、審查回饋、spike、接續工作、升級、前端、資料、基礎設施、資安修補、文件/研究、技能撰寫）。`skill-composition` prompt 會自動導向它們。
- **只讀指南的一部分**：`guide://superpowers/skill-compositions/index` 列出 32 個段落，`guide://superpowers/skill-compositions/<section>` 只回傳單一流程或配方，不必讀完約 24 KB 的整份指南。
- **啟動更快**：新增小型 launcher 啟用 Node 編譯快取，setup runner 只在 `--setup` 時才載入；在測量的機器上，啟動時間約 58.7 ms → 52.1 ms，RSS 約 68 MB → 64 MB。
- **Brainstorming 視覺伺服器**：內容目錄被重建後，內容監看器現在能可靠地重新掛上。
- **安全性**：開發依賴 `cross-spawn` 7.0.6 → 7.1.2（GHSA-ghv9-86vm-4v8m）。新的編譯快取位於作業系統暫存目錄，取捨與停用方式見 [SECURITY.md](SECURITY.md)。
- 驗證：`npm run build` 通過；`npm test` 全綠——**18/25** 套件（**7** 個 PowerShell 因無 `pwsh` 跳過）。範圍與已知限制見 [SECURITY.md](SECURITY.md)。

### v6.5.1

- **`setup` 不再因非一般檔案的設定檔而卡住**：客戶端設定路徑若是 FIFO，過去會讓同步讀取無限等待；現在以非阻塞方式開檔、確認為一般檔案，並以 5 MiB 上限讀取。
- **第 101 個以後的 `read_skill` 參考文件現在可讀取**：100 筆上限只限制列舉；讀取時改為驗證檔名，並確認它是該技能 `references/` 目錄內的一般檔案。
- **技能掃描更穩健**：暫時性讀取失敗不再讓技能一直消失到檔案變動為止（不完整的掃描會重試），且 20 MiB 內容快取預算改為掃描期間即生效。
- **Brainstorming 指引**：選擇性採納上游 v7.0.2 指引（只問關鍵問題、明確決定次要流程、說明取捨）；三條路徑與核准關卡不變。
- 驗證：`npm run build` 通過；`npm test` 全綠——**18/25** 套件（**7** 個 PowerShell 因無 `pwsh` 跳過）。範圍與已知限制見 [SECURITY.md](SECURITY.md)。

### v6.5.0

- **`read_skill` 可載入技能的參考文件**：新增選用參數 `reference`（例如 `read_skill("subagent-driven-development", reference="fix-loop")`），附有 `references/` 的技能內容結尾會列出索引，讓只能透過 MCP 存取的用戶端（沒有檔案系統權限）也能取得 `SKILL.md` 所指向的細節。只有該技能自己 `references/` 目錄中列出的 `*.md` 檔可讀取——不會用用戶端輸入組路徑、略過符號連結，錯誤訊息也不含檔案系統路徑（`tests/mcp_coverage_test.js`）。
- **上游同步（obra/superpowers v7.0.0 → v7.0.2）**：所有 `SKILL.md` 現都低於 Claude Code 壓縮後重新載入的 20,000 字元上限——`subagent-driven-development`（42.8 KB → 19.9 KB）、`executing-plans`（24 KB → 19.7 KB）、`brainstorming`（23.8 KB → 19.7 KB）把情境性細節搬進 `references/`，並新增 `tests/skill-size/test-skill-size.sh` 強制檢查。`writing-skills` 也重整到 `references/`（新增 `bulletproofing`、`discovery`、`flowcharts`）。上游 7.0.x 的 brainstorming 重寫刻意未採用。
- **YAML 安裝修正**：對 `args:` 清單採 PyYAML 風格（`- item` 與 `args:` 同縮排）的 Hermes/Goose 設定重跑 setup，過去會留下舊項目（YAML 無效）；現在會連同該 key 一併移除（`tests/setup_test.js`）。
- 驗證：`npm run build` 通過；`npm test` 全綠——**17/24** 套件（**7** 個 PowerShell 因無 `pwsh` 跳過）。

### v6.4.10

- **安裝程式 `--remove` 現已完整**（CWE-459）：TOML 會移除所有受管的 `[[mcp_servers.superpowers]]` 陣列表及其子表，JSON 會移除所有等價的根層項目，YAML 會移除已填入的 flow map 項目，並保留其他父層底下的巢狀 `mcp_servers:`（`tests/setup_test.js` 現為 **100/100**）。
- **`SKILLS_PATH` 擁有者檢查**（CWE-22 / CWE-668）：在 POSIX 上，根目錄必須是現存、由目前使用者擁有且群組／其他人皆無寫入權限的目錄。**行為變更：** Linux 的 `/tmp`（包含 `SKILLS_PATH=$(mktemp -d)`）會被拒絕並退回內建技能，請改用家目錄底下的資料夾。macOS 的 `/private/var/folders` 仍可使用。
- **限制不受信任的輸入**：超過 256 字元的 `skill_name` 與 `skill://` URI 會被拒絕，錯誤訊息與 `stderr` 回顯的輸入最多截為 80 字元，避免超大名稱造成回應放大（`tests/mcp_coverage_test.js`）。
- **降低記憶體與阻塞**：brainstorm WebSocket 不再於分段訊框的每個區塊重複複製緩衝區；內容快取預算改用 stat 快照的檔案大小，不再逐一重新計算內容位元組；`sdd-task-reviewer` / `sdd-re-review` 的 review 檔案比對也不再阻塞事件迴圈。
- **儲存庫自動化**：`.github/` 新增 Dependabot（npm + GitHub Actions）與 CI 工作流程。
- 驗證：`npm run build` 通過；`npm test` 全綠——**16/23** 套件（**7** 個 PowerShell 因無 `pwsh` 跳過）。

### v6.4.9

- **CodeQL 修復（`list_skills` + YAML setup）**：`escapeListMarkdown` 會跳脫所有 ASCII 標點並折疊換行，避免不受信任的技能描述在 `list_skills` 輸出中注入 Markdown 或原始 HTML（`tests/client_truncation_test.js`）。YAML 巢狀鍵偵測改為線性 `isBareYamlMappingKey()`，取代會回溯的 `/:\s*(?:#.*)?$/` 正則（CodeQL alert #11；`tests/setup_test.js` 釘住）。
- **macOS 安裝 allowed-root 檢查**：`safeWriteConfig` 會沿最深一層已存在的父目錄解析設定檔路徑，使 `/var/folders/...` 與 `/private/var/folders/...` 在允許根目錄比對中視為同一路徑，修正 macOS 使用者暫存目錄下一鍵安裝誤報「超出 allowed roots」的問題（`tests/setup_test.js` 現為 **97/97**）。
- 驗證：`npm run build` 通過；`npm test` 全綠——**16/23** 套件（**7** 個 PowerShell 因無 `pwsh` 跳過）。

### v6.4.8

- **MCP 客戶端回應上限**：`read_skill`、`list_skills`、技能資源與 compositions guide 的內嵌技能正文上限為 **20 KB**，避免單一巨大 `SKILL.md` 撐爆 agent 上下文（`tests/client_truncation_test.js`）。
- **技能根目錄替換偵測**（`EROOTCHANGED`）：啟動時記錄技能目錄 inode；若未重啟 MCP 即替換 `SKILLS_PATH`，熱路徑清單與讀取會 fail-closed 並提示重啟（edge-cases Test 15）。
- **客戶端錯誤訊息去敏感化**：`read_skill`、prompt 模板與 compositions guide 僅回傳泛化 MCP 錯誤；檔案系統路徑僅寫入 `stderr`（mcp_coverage Test 3c）。
- **信任與供應鏈文件**：[SECURITY.md](SECURITY.md) 威脅模型、README 安裝提示、伺服器啟動時的 stderr 信任說明，以及管道／registry 安裝警告。
- **技能快取修復**：`forceReload` 在重掃前清除正文快取且保留目錄指紋；快取預算改以 UTF-8 位元組計算。
- **更安全的 SDD 輔助腳本**：本機輔助腳本在 Git worktree 外會 fail closed、以實際執行中的 worktree 為路徑基準，並於支援的腳本使用 `-C DIR` 選擇其他 checkout。需要記錄基準版本的輔助腳本要求 `HEAD` 可解析（請先在 Repository 建立初始 commit）。PowerShell 版本仍持續支援。
- **更可靠的 task brief**：Task ID 支援含數字的英數字串與點分段格式；若未閉合的 code fence 可能導致 brief 被截斷，擷取程序會 fail closed。
- **更乾淨的技能打包內容**：systematic-debugging 壓力測試 fixtures 與建立紀錄已移至 `tests/`，並新增結構性回歸檢查，避免它們被打包進已安裝的 skills。
- **更完整的錯誤回報**：`diagnosing-superpowers` 要求填寫回報者背景與人工撰寫的摘要、拒絕 placeholder 摘要，並使用上游目前的 `bug_report.md` 範本。
- 本機驗證：`npm run build` 通過。`npm test` 尚未全綠：23 個測試套件中 15 個通過，7 個 PowerShell 套件因環境未安裝 `pwsh` 而跳過，`tests/setup_test.js` 有 3 個失敗（另有 69 個測試通過）。失敗項目詳見 [CHANGELOG.md](CHANGELOG.md)；此次執行的完整測試套件尚未全數通過。

### v6.4.7

- **完整專案安全性掃描（2026-10-09）**：`src/*.ts`、brainstorming companion server、`scripts/`、`esbuild.js`、npm 打包與 lockfile 完整性、密鑰／權限衛生，以及所有自動化測試套件。基準控管重新驗證為乾淨——發佈程式碼中 `eval` / `new Function` / `innerHTML` / `document.write` / `shell: true` 為 0、`child_process` 僅用 argv、0 硬編碼密鑰、0 全域可寫的受追蹤檔案（詳見 [SECURITY.md](SECURITY.md)）。
- **`--remove` 可能在仍有存活的 MCP 項目時回報成功**（CWE-459，已以實際執行重現）：TOML 會保留除最後一個 `[[mcp_servers.superpowers]]` 陣列表之外的所有項目，並使 `[[mcp_servers.superpowers.env]]` 淪為孤兒；JSON 只清除第一個含有 `superpowers` 項目的根層 key；YAML 移除對已填滿的 flow map `superpowers: {…}` 是無動作。因此呼叫端自選的 `command` 在回報成功的解除安裝之後，仍會持續自動啟動。
- **YAML `--remove` 可能刪除另一個父層的 `superpowers` 區塊**（CWE-459）：新的根層守衛涵蓋了空映射重寫，但未涵蓋項目刪除，因此位於其他頂層 key 底下的巢狀 `mcp_servers:` 會失去其 `superpowers` 子樹——包含 `env` 等使用者 key。
- **`SKILLS_PATH` 的範圍限制是封鎖清單，而非允許清單**（CWE-22，既有問題）：`~/.ssh`、`~/.config/gh` 與 `/Users/Shared` 之所以被接受，是因為它們存在；而 `~/.aws` 被拒絕也只是因為不存在。在 **Linux** 上，文件中記載的 `SKILLS_PATH=$(mktemp -d)` 流程會解析到全域可寫的 `/tmp`，因此共用主機上的本機使用者可以植入技能內容，而 Agent 隨後會把它當作受信任的指令。
- **`[MODEL]` 對 `sdd-task-reviewer` / `sdd-re-review` 不再被丟棄**（由本次掃描發現，並已於此修正）：這兩個範本原本都把該欄位寫成 `model: [MODEL — REQUIRED: …]`，其中不含任何字面 token，因此呼叫端的 `model` 值先前抵達渲染後 prompt 的次數為 **zero**，新的診斷訊息也無法看見它。兩者現皆改用 `model: [MODEL]` 加上一行 `#` 註解，與 `implementer-prompt.md` 一致，並由兩個「未帶入則失敗／帶入則通過」的斷言加以釘住。
- **CodeQL `js/polynomial-redos` #9/#10 已關閉——YAML 的受管理項目匹配器是二次複雜度**（已以實際執行重現）：`managedEntryPattern` 把一個可選的 `{…}` 群組放在兩個 `\s*` 之間，因此任何它無法完成的行，都會讓引擎重試該空白 run 的每一種切分方式。不需要任何特殊的攻擊載 payload——`superpowers:` + 一段長空白 run + **一個多餘字元**就是一般的格式錯誤設定行，而 200 KB 的一行在單次比對中耗時 **18.3 s**，足以卡住 `setup`。現已改用 `managedEntryIndent()` 這個單趟掃描器：**18.3 s → 0.08 ms**。可被接受的行集合可證明未變（針對被移除的 regex 做了 **300 030** 行的差異模糊測試，**0** 處不符），那三個同類 pattern 經量測為線性故保持原樣，並新增兩個 `tests/setup_test.js` 用例同時釘住時間表現與可接受的行集合（已驗證在舊實作上失敗、在新實作上通過）。
- **打包強化目標**：`npm pack` 不會重新建置（`prepublishOnly` 只在發佈時執行，且 `out/` 已被 gitignore，因此打包出的 tarball 會出貨未經審查的磁碟上 `out/*.js`——建置應該放在 `prepack`）；而 `files: ["scripts"]` 會連安裝程式一起出貨，它偏好同目錄的 `setup.js`。
- 驗證：`npm test` 全綠（**10/10 套件**）、PowerShell 套件 **128/128**、`npx tsc --noEmit` 乾淨、`npm run build` 正常、`npm audit` **0** 漏洞、`npm run drift` 0（迴歸基準重新量測為 **398 斷言**：Node.js 238 + Bash 32 + PowerShell 128）。

### v6.4.6

- **完整安全性掃描（2026-10-06）**：`src/*.ts`、brainstorming companion server、`scripts/` 與建置流程皆無新增發現——發佈程式碼中 `eval` / `new Function` / `innerHTML` / `shell: true` 為 0、子程序僅用 argv、`crypto.randomBytes` 暫存檔隨機值、0 硬編碼密鑰、0 全域可寫檔案（詳見 [SECURITY.md](SECURITY.md)）。
- **依賴安全諮詢已修復（`npm audit` 2 → 0）**：GHSA-6qxp-vccf-f47h（高危，MCP SDK OAuth 憑證外洩）透過升級 `@modelcontextprotocol/sdk` 至 `^1.32.1` 修復；GHSA-jqcg-44mw-7w3h（嚴重，經由 `express` 的 `proxy-addr` IP 偽造）以新增 `overrides.proxy-addr ^2.0.8` 下限修復。兩者皆僅存在於建置期，stdio-only 的發佈包無法觸及。
- **v6.4.5 之後的原始碼修復正式記錄**：brainstorming frame 注入改用 function replacer 保留字面 `$` token；單飛技能掃描、引號 YAML 根鍵處理（含空映射輸出與 CRLF 保留）、以及 placeholder-key 提示附加守衛。
- 驗證：`npm test` 全綠（基準 **409 斷言**：setup 78/78、edge-cases 12/12、brainstorming 35/35、prompts 18/18），`tsc` 乾淨，`npm audit` 0 漏洞。

### v6.4.5

- **上游同步至 `obra/superpowers@8ca22db`（上游 v6.4.2，2026-09-25，PR #2384「leaner plans」）**：`writing-plans` 改為記錄實作時需要的決策（函式簽章、測試斷言、spec 數值），而非抄寫程式碼——新增明確 `Spec:` 路徑的 spec 優先計畫標頭、新增 `## What a Step Contains` 步驟範本、`## Bite-Sized Task Granularity` 更名為 `## Step Granularity`，以及含七項檢查的 `## Self-Review`。
- **三方合併保留 fork 內容**：fork 獨有的 `## Two Plan Shapes` 段落與 `skeleton-first-plans.md` 完整保留；`plan-document-reviewer-prompt.md` 留在 fork，因為 `src/server.ts` 用它產生 `plan-reviewer` MCP prompt。
- **Drift baseline 重錄於 `8ca22db`**（74/74 上游 skill 檔案，`npm run drift` 已歸零）；`tests/upstream_sync_test.js` 新增回歸測試 `Test 19 (v6.4.2)`。
- **文件與掃描衛生**：README 技能矩陣與 `docs/skill-compositions.*` 範例已對齊目前的 `writing-plans` 範本（改用精確檔案參照，不再提到早已移除的「檔案契約」）；`npm run drift` 不再把系統雜項（`.DS_Store`）列為 fork 獨有檔案。

### v6.4.4

- **CodeQL 修復與安全更新（2026-09-28）**：
  - Code scanning 已 **0 未修復 / 7 已修復**：補上 v6.4.3 通報的 3 個 `src/setup-runner.ts` 警報（詳見 [SECURITY.md](SECURITY.md)）。
  - **TOML ReDoS 修復**：引號表格偵測 regex 改為線性掃描，惡意設定行不再造成多項式回溯；fail-closed 行為不變。
  - **原型污染防護**：巢狀 JSON `serverPath`（`openclaw` 目標使用）寫入前拒絕 `__proto__` / `constructor` / `prototype` 與非識別字 key。
  - 合法設定行為不變；驗證：`npm test` 全綠（基準 **389/389**），`tsc` 乾淨，`npm audit` 0 漏洞。

### v6.4.3

- **Codex 支援與文件清理（2026-09-28）**：
  - 新增 `codex` 一鍵目標：`setup --target codex` 寫入 `~/.codex/config.toml`（`[mcp_servers.superpowers]`），零依賴 TOML 合併，支援 `--dry-run` / `--backup` / `--bun` / `--remove`。
  - 新增 `openclaw` / `goose` 目標：前者寫入 `~/.openclaw/openclaw.json`（`mcp.servers`）；後者寫入 goose `config.yaml` 的 `extensions` 區塊（保留使用者的 `enabled`/`timeout`/`envs`）。
  - 刪除設定章節多餘的「透明與零污染」TIP（與一鍵設定標題重複）；安全細節保留於進階參數與 SECURITY.md。
  - `docs/desktop-setup.md` 改為純英文的 ChatWise / Cherry Studio 匯入指南（`setup --print-config`）；LM Studio / Roo Code 維持表格一鍵指令。刪除過時的「尚未發布」說明（`lmstudio`、`roo`、`--print-config` 已於 v6.3.9 發布）。
  - 補上 7 語系 README 導覽（新增西 / 葡 / 印版本）、西 / 葡 / 印 skill-composition 指南，以及 CJK 粗體符號修正。
  - MiniMax Code Desktop 標註（需手動配置）（設定檔路徑未驗證）。
  - 驗證：`npm test` 全綠，基準 389/389（新增 17 個 setup-target 案例），`npm audit` 0 漏洞。

### v6.4.2

- **v6.4.2 安全審計與程式碼審計（2026-09-24）**：補上 MCP 伺服器、安裝腳本、建置管線與測試工具的審計缺口（詳見 [SECURITY.md](SECURITY.md)）。
  - **路徑穿越與錯誤訊息修正**：技能名稱先解碼再通過白名單驗證，double-encoding 的 `..%2f` / `%2e%2e` 載荷會以 `InvalidParams` 拒絕；未知工具與 Prompt 改回傳具體可操作的 `InvalidParams`，不再誤報 `MethodNotFound`。
  - **TOCTOU 與破壞性路徑防護**：符號連結檢查後重新驗證 canonical path、快取清理須通過 copy manifest 閘門（fork 自有技能絕不會被誤刪）、drift/coverage 記錄改以暫存檔 + rename 原子寫入。
  - **無競態建置與軟失敗同步**：`out/setup.js` 建置加上獨佔鎖與 mtime 新鮮度重查、watch 模式輸出補上 chmod 執行權限、上游來源缺漏時優雅結束而不是誤報 drift。
  - **誠實的測試工具**：watchdog 加 ref、server `exit`/`close` 處理器杜絕靜默掛死、drift 測試加上網路封鎖、特權降級的 skip 不再計為通過 — 回歸基準維持 **365/365** 斷言。

### v6.4.1

- **上游同步至 obra/superpowers v6.4.1**：
  - **原生會話內執行**：重寫的 `executing-plans` 以新版 `task-start` / `task-done` 跑完全部計畫，最後再做一次全分支審查，不再中途停下來確認。
  - **新技能 `diagnosing-superpowers`**：依據磁碟紀錄做會話鑑識並附引證，可產出脫敏 bundle 與 GitHub issue 草稿（共 15 個技能）。
  - **審查行為**：以合理使用者期望評斷未載明行為、`Declined to judge` 清單、`BASE_SHA` 改用 `git merge-base origin/main HEAD`。
  - **計畫 Review Focus**：新增模板章節與自查項，將規格隱含的邊界案例釘到負責的任務。
  - **新平台參照**：Muse 與 Claude Code 工具對照；Devin / OpenCode 參照保留。
  - 腳本一律透過直譯器（`bash` / `node`）呼叫，避免市集打包剝除執行位元導致失效。
- **Windows 對等與迴歸防線**：
  - 新增 `task-start.ps1` / `task-done.ps1` 與 sh/ps1 對稱測試。
  - 既有 PR 採用內容全數保留（Discoveries 帳本、審查檔契約、greenfield 腳本、遠端安全邊界）；drift 基準重錄，零殘留差異。
- **全方位安全審計與回歸測試底線**（[`SECURITY.md`](SECURITY.md)）：
  - 全套件 **365 項自動化測試斷言**（Node.js: 170、Bash: 67、PowerShell: 128）100% 通過，0 漏洞、0 敏感資訊外洩。
  - 會話內 `task-done` 以 argv 執行操作者指定的測試（`"$@"` / `& $exe @rest`），不是 shell；帳本內容僅供顯示。
  - `diagnosing-superpowers` 僅讀本機紀錄、匯出需對方同意；脫敏為盡力而為，分享前仍須人工檢查。
  - 延後發現匯出已涵蓋 `Final: minor (deferred):`，且不會誤抓完成列的 parked 計數。
  - 本機 Devin 設定（`.devin/`）已列入 gitignore。

### v6.3.10

- **全域安裝引擎鍵名衝突化解與使用者設定無損保留**：
  - 自動探索既有的 `servers`、`mcp`、`mcpServers`，防止在不同 AI Client 環境中重複建立互相矛盾的設定區塊。
  - 重新執行安裝時自動合併並無損保留使用者自訂的 `env`、`cwd`、`disabled`、`alwaysAllow` 等欄位。
  - 徹底消除 `disabled: true` 與 `enabled: true` 同時並存的矛盾無效狀態。
  - 嚴格校驗命令列引數，拒絕未預期的位置參數（結束碼 1）；全面以 `process.exitCode` 取代突兀退出，確保非同步串流完整沖刷。
- **核心技能引擎單次 Stat 快照校驗與世代隔離**：
  - 引入單次 `fs.stat` 快照校驗 (`dev`, `ino`, `size`, `mtimeMs`)，若符號連結或實體檔案遭置換立即失效快取，無需重新遍歷整個目錄。
  - `clearCache()` 採用單調遞增的 `scanEpoch` 並重設 `loadingEpoch`，杜絕慢速異步掃描在快取重設後的髒覆寫。
  - 權威描述元 Inode 校驗 (`readFileNoFollow`) 消除 TOCTOU 描述元置換競態。
- **MCP Prompt 模板健壯性與去重機制**：
  - 遇到空白或遺失模板時主動輸出結構化 `stderr` 並拋出標準 `McpError(ErrorCode.InternalError)`。
  - 以 `appliedInterpolations` 追蹤已替換標記，防止多餘參數重複追加。
- **全方位安全審計與回歸測試底線**：
  - 全套件 **292 項自動化測試斷言**（Node.js: 163 項、Bash: 35 項、PowerShell: 94 項）100% 通過，0 漏洞、0 敏感資訊外洩。

### v6.3.9

- **永久 ReDoS 防禦（CodeQL Alert #4 關閉）**：
  - 將 YAML 解析（`updateYamlConfig`）中的多項式回溯正則改為單一無歧義前綴匹配與原生 `String.prototype.trim()`。
  - 引入 `extractInlineComment` 線性掃描器（$O(N)$），徹底杜絕長空白填充下的多項式回溯；GitHub CodeQL Alert #4 (`js/polynomial-redos`) 經遠端靜態分析確認正式關閉。
  - 於 `tests/setup_test.js` 增加 60,000 字元極限空白填充壓力測試，確保線性執行耗時（<1ms）。
- **目標客戶端生態系擴充（支援 17 款 AI Agent 客戶端）**：
  - 新增 **LM Studio**（`lmstudio`，指向 `~/.lmstudio/mcp.json`）與 VS Code 桌面版 **Roo Code**（`roo`，指向 `rooveterinaryinc.roo-cline/settings/mcp_settings.json`）跨平台安裝目標。
  - 增強 YAML 解析器，在更新與移除流程中完美保留 `mcp_servers:` 與 `superpowers:` 宣告的行內註解與檔案標頭註解。
- **桌面端安全匯入工具與退出碼完整性**：
  - 提供 `setup --print-config`（支援 `--bun`）輸出純淨 MCP JSON 設定，方便 ChatWise、Cherry Studio 等桌面客戶端無副作用匯入。
  - 修正 `src/server.ts` setup 命令轉發機制，完整繼承 CLI 返回之 `process.exitCode`。
- **桌面整合指南**：
  - 新增完整文件 [`docs/desktop-setup.md`](docs/desktop-setup.md)，涵蓋 LM Studio、Roo Code、ChatWise 與 Cherry Studio 步驟指引。

👉 *更多歷史版本更新紀錄，請參閱完整的 [CHANGELOG.md](CHANGELOG.md)。*

---

## 🙏 致謝

本專案是透過 fork 與改編自 [obra](https://github.com/obra) 的原始 [Superpowers](https://github.com/obra/superpowers) 專案。我們非常感謝他們在定義 Agentic 技能框架與軟體工程工作流上的開創性貢獻，這些構成了本 MCP Server 的基石。
