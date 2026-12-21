# Superpowers MCP Toolpack 使用ガイド

[English](README.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português (BR)](README.pt-BR.md) | [हिन्दी](README.hi.md)

[![バージョン](https://img.shields.io/badge/version-7.1.2-blue.svg)](https://github.com/Poseidoncode/superpowers-mcp)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

このドキュメントは、Superpowers スキルライブラリと自律型ワークフローを、独立した高パフォーマンスかつ安全な **Model Context Protocol (MCP)** サーバーにパッケージ化した使用説明書です。

---

## 🚀 インストールと使用方法

### サポート環境とエージェントプラットフォーム

- **AI コードエディター & IDE**: **Antigravity (AGY)**、**Cursor**、**VSCode** (GitHub Copilot)、**VSCode Insiders** (GitHub Copilot)、**Devin Desktop**、**Trae**、**Cline**、**Kilo Code**、**Qoder**、**Kiro**、**MiniMax Code Desktop**（手動設定）、**Codex**。
- **AI デスクトップアプリ & ハーネス**: **Claude Desktop**、**Pi Desktop**、**QwenPaw**、**Hermes Desktop**、**Kimi Work**、**Goose**、**OpenClaw**。
- **セルフホスト & ローカル AI プラットフォーム**: **AnythingLLM**、**LibreChat**。

### 提供される MCP 機能

| プロトコル機能 | 項目 / 数量 | 説明 |
| :--- | :--- | :--- |
| **Tools** | `list_skills`, `read_skill` | 全スキルの指示書とチェックリストをオンデマンドで探索・検索・読み込み。 |
| **Prompts** | 9 個のネイティブ Prompts | `session-start`, `feature-pipeline`, `structured-debug`, `skill-composition`, `sdd-implementer`, `sdd-task-reviewer`, `sdd-re-review`, `builder-check`, `plan-reviewer` |
| **Resources** | 16 個の Skill URI + 1 ガイド | `skill://superpowers/<skill-name>` と `guide://superpowers/skill-compositions` |

### AI エージェントとの対話（基本操作）

インストールまたは設定後、MCP クライアントは Superpowers の tools、prompts、resources を検出できます。MCP prompt はユーザーが選択して起動し、その後エージェントが指示に従って `read_skill` を呼び出します。

**基本的な対話例：**
- **エンジニアリング規律の初期化**：「`session-start` プロンプトを適用して」（Superpowers のルールとコンテキストを注入）
- **利用可能なスキルの確認**：「すべての superpowers スキルを一覧表示して」
- **単一スキルの読み込み**：「`read_skill` で `brainstorming` スキルを読み込んで要件を分析して」

---

## ⚡ ターゲット指定型・ワンクリック設定 (Targeted One-Click Setup)

環境への不要な変更を避け、必要な環境だけに導入できるよう、**明示的なターゲット指定とプライバシーを尊重**したワンクリック設定を提供しています。

> [!NOTE]
> **任意のディレクトリから実行可能**: 本リポジトリを事前にクローンしたり、特定のフォルダに移動したりする必要はありません。ターミナルの**任意の場所**から以下のコマンドを直接実行できます。インストーラーがユーザーホームディレクトリ（`~`）を基準にグローバル設定ファイルを自動検出し、すべてのワークスペースで即座に有効化します。

ChatWise、Cherry Studio は手動インポートが必要です。[デスクトップ版インポートガイド](docs/desktop-setup.md) を参照してください。

### 1. お使いの AI Agent / エディタを選択（一発設定）

ご利用の環境に合わせて、以下のコマンドをターミナルで実行してください：

| Harness / クライアント | 対応 OS | ワンクリック設定コマンド | 設定ファイルの場所 |
| :--- | :--- | :--- | :--- |
| **LM Studio** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target lmstudio` | `~/.lmstudio/mcp.json` |
| **Roo Code (VS Code Desktop)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target roo` | `.../rooveterinaryinc.roo-cline/settings/mcp_settings.json` |
| **Antigravity (Google DeepMind)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target antigravity` | `~/.gemini/config/mcp_config.json` |
| **Pi Desktop / Pi Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target pi-desktop` | `~/.pi/agent/mcp.json` |
| **Cursor** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cursor` | `~/.cursor/mcp.json` |
| **GitHub Copilot (VS Code)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot` | `Code/User/mcp.json` *(VS Code `servers` 形式)* |
| **GitHub Copilot (VS Code Insiders)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot-insiders` | `Code - Insiders/User/mcp.json` *(VS Code `servers` 形式)* |
| **Hermes Desktop / Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target hermes` | `~/.hermes/config.yaml` *(Win: `%LOCALAPPDATA%\hermes`)* |
| **Kimi Work / Kimi Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kimi` | `~/.kimi-code/mcp.json` |
| **Claude Desktop** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target claude` | `Claude/claude_desktop_config.json` |
| **Devin Desktop (旧 Windsurf)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target devin` | `~/.config/devin/mcp_config.json` *(または `windsurf`)* |
| **QwenPaw (パーソナル AI ワークステーション)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qwenpaw` | `~/.qwenpaw/config.json` *(別名: `copaw`)* |
| **Cline (VS Code / CLI)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cline` | `.../saoudrizwan.claude-dev/settings/cline_mcp_settings.json` |
| **Kilo Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kilo` | `~/.config/kilo/kilo.jsonc` *(自適応 `mcp` 規格)* |
| **Qoder** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qoder` | `~/.qoder/settings.json` |
| **Kiro** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kiro` | `~/.kiro/settings/mcp.json` |
| **Trae** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target trae` | `.../Trae/User/mcp.json` *(Trae CN 対応)* |
| **Codex** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target codex` | `~/.codex/config.toml` *(TOML `[mcp_servers]`)* |
| **OpenClaw** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target openclaw` | `~/.openclaw/openclaw.json` *(JSON5 `mcp.servers`)* |
| **Goose** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target goose` | `~/.config/goose/config.yaml` *(Win: `%APPDATA%\Block\goose\config\config.yaml`)* |

*(Bun を使用する場合は `--bun` を追加可能、例: `npx -y superpowers-mcp setup --target cursor --bun`)*

---

### 2. Curl または PowerShell 経由での設定

- **macOS / Linux（Curl 経由でターゲット指定）：**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.sh | bash -s -- --target cursor
  ```

- **Windows（PowerShell 経由でターゲット指定）：**
  ```powershell
  & ([scriptblock]::Create((irm https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.ps1))) -Target cursor
  ```

> [!IMPORTANT]
> **セキュリティ**: MCP サーバーにはアプリケーションレベルの認証はありません（ローカル stdio の信頼モデル）。パイプ経由の `curl`/`irm` インストーラは可変の `main` を追跡します。リポジトリを clone して `./scripts/install.sh` / `.\scripts\install.ps1` を実行するか、release タグを固定してください。カスタム `SKILLS_PATH` 内のスキルはすべて信頼された agent 指示として扱われます。詳細は [`SECURITY.md`](SECURITY.md)。

#### 主な高度なオプション：
- `--dry-run`：ディスクに書き込まず、変更内容をプレビューします。
- `--remove`：指定ターゲットから Superpowers 設定を安全に削除します。
- `--backup`：変更前にタイムスタンプ付き `.bak` バックアップを作成（デフォルトはオフ、クリーン環境を維持）。
- `--bun`：生成されるコマンドで `bunx` を使用します。
- `--target <name>`：対象クライアントの指定（エイリアス対応、例: `code`, `vscode`, `kimi-code`）。

---

## 🛠️ 手動 MCP 設定 (Manual Configuration)

手動で設定を行う場合は、以下の設定を IDE や MCP クライアント（Cursor、Antigravity、VSCode、AnythingLLM など）の設定に追加してください。

### 方法：NPX / BUNX（推奨）

パス解決を自動的に処理するため、最も簡単な方法です。

#### Bun を使用（高速）
```json
{
  "superpowers": {
    "command": "bunx",
    "args": ["superpowers-mcp@7.1.2"]
  }
}
```

#### Node/NPM を使用
```json
{
  "superpowers": {
    "command": "npx",
    "args": ["-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

#### Windows（Node/NPM）

Windows のパッケージランチャーは command shim のため、`setup --print-config` が生成する `cmd.exe` ラッパーを使用してください。

```json
{
  "superpowers": {
    "command": "cmd.exe",
    "args": ["/d", "/s", "/c", "npx", "-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

Bun を使用する場合は `--print-config --bun` を実行してください。

---

## 🔄 スキル構成 & ワークフローパイプライン (Skill Compositions & Pipelines)

複数ステップの複雑なタスクには、以下の**対話型ワークフローランチャー**を使用してください。設計、計画レビュー、ブランチ完了時にはユーザーの判断を待つため、サーバー側の無人自動化ではありません（詳細：[`docs/skill-compositions.ja.md`](docs/skill-compositions.ja.md)）。

### 1. エンドツーエンド新機能開発パイプライン (Feature Development Pipeline)
```
brainstorming ➔ writing-plans ➔ using-git-worktrees ➔ subagent-driven-development (TDD) ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **起動方法**：MCP Prompts メニューから `feature-pipeline` を選択し、必須の `feature_name` と任意の `requirements` を入力します。
- **特徴：** 要件明確化 (Spec) ➔ 計画分解 (Plan) ➔ Worktree 分離 ➔ 独立サブエージェント＋TDD 実装 ➔ フルテスト検証 ➔ 敵対的コードレビュー ➔ ブランチ完了。

### 2. 構造化トラブルシューティングパイプライン (Structured Troubleshooting Pipeline)
```
systematic-debugging ➔ using-git-worktrees ➔ dispatching-parallel-agents ➔ test-driven-development ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **起動方法**：MCP Prompts メニューから `structured-debug` を選択し、問題または失敗テストを入力します。
- **特徴：** 根本原因の仮説分解 ➔ Worktree 隔離並行調査 ➔ 複数エージェント検証 ➔ 失敗テスト作成・修正 ➔ 完全な回帰検証 ➔ レビュー指摘解決 ➔ ブランチ完了。

### 3. 動的ワークフローガイド (Dynamic Workflow Guide)
- **起動方法**：`skill-composition` を選択してリファクタリング、移行、レガシーコード向けの推奨手順を取得します。これらには現在、専用ランチャー prompt はありません。
- **特徴：** 大規模リファクタリング、レガシーシステムの安全網構築、オンボーディングに最適なパイプラインを動的に提案：
  - **大規模リファクタリング＆移行 (Pipeline 3)：** `brainstorming` ➔ `writing-plans (skeleton-first)` ➔ `using-git-worktrees` ➔ `subagent-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`
  - **レガシーコード安全網 (Pipeline 4)：** `brainstorming` ➔ `writing-plans` ➔ `test-driven-development (characterization)` ➔ `systematic-debugging` ➔ `verification-before-completion`
  - **Quick Fix（Pipeline 5）：** `systematic-debugging` ➔ `test-driven-development` ➔ `verification-before-completion`。範囲が分かっている単一の再現可能なバグ向けで、明確に「小さい/素早く」というシグナルがあるときだけ推奨されます。
  - **シナリオレシピ：** hotfix、パフォーマンス、レビュー対応、スパイク、作業再開、アップグレード、フロントエンド、データ、インフラ、セキュリティ修正、ドキュメント、スキル作成向けの軽量バリアント。`guide://superpowers/skill-compositions/<section>` で一部だけ読めます（インデックス：`guide://superpowers/skill-compositions/index`）。


---

## 📋 サポートされているスキル総覧 (15 のコアスキルと推奨シナリオ)

適切なスキルを迅速に選択できるように、15 のスキルをソフトウェア開発ライフサイクル (SDLC) に沿って分類し、主要な役割と推奨シナリオを統合しました：

| # | 開発フェーズ (Phase) | スキル名 (Skill Name) | 役割とコアバリュー (Purpose & Core Value) | 推奨利用シナリオ (Recommended Scenario) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **🚀 計画と設計** | **`brainstorming`** | **要件定義と設計探索**：コードを書く前に設計案や制約を明確化し仕様書を作成。Visual Companion による画面レビューも提供。 | 新機能や大幅な改修の開始前。AI がいきなりコードを書き始めるのを防止。 |
| 2 | **🚀 計画と設計** | **`writing-plans`** | **実装計画の作成**：仕様書を独立検証可能なタスク一覧に分解し、Recommended Skill と変更対象ファイルの参照を明記。 | 複数ファイルのリファクタリングや複雑な移行作業の前に実行計画を確立。 |
| 3 | **💻 実装と開発** | **`executing-plans`** | **計画の順次実行**：現在のセッションで全タスクをステップバイステップで実行し、最後にブランチ全体を一度レビュー。 | サブエージェントを起動せず、同一セッション内で計画を順次実行したい時。 |
| 4 | **💻 実装と開発** | **`subagent-driven-development`** | **サブエージェント駆動開発 (SDD)**：タスクごとにクリーンなコンテキストのサブエージェントを起動し、2 段階の対抗的レビューを実施。 | 複雑な計画を実行する際の推奨方式。コンテキスト汚染を防ぎ精度を向上。 |
| 5 | **💻 実装と開発** | **`test-driven-development`** | **テスト駆動開発 (TDD)**：Red ➔ Green ➔ Refactor サイクルを厳格に適用し、テストを伴う高品質なコードを実装。 | ロジックの複雑な機能やコアアルゴリズムの実装時。 |
| 6 | **🔍 デバッグと調査** | **`systematic-debugging`** | **体系的根本原因デバッグ**：エラーを検証可能な仮説に分解し、推測を排して体系的にバグを特定・修正。 | エラー、予期しない動作、再現困難なバグが発生した時。 |
| 7 | **🛡️ 品質とレビュー** | **`verification-before-completion`** | **完了前の証拠検証**：リポジトリ全体のテストスイート、Linter、型チェックを実行して回帰ゼロを確認。 | 「直した」「完了した」と主張する前に、客観的な証拠を提示。 |
| 8 | **🛡️ 品質とレビュー** | **`requesting-code-review`** | **コードレビューの要求**：差分とレポートをパッケージ化し、アーキテクチャと品質の多角的なレビューを依頼。 | ブランチのマージやタスク完了前に、多面的なコード品質検査を実施。 |
| 9 | **🛡️ 品質とレビュー** | **`receiving-code-review`** | **レビュー指摘の処理**：レビューの指摘事項を体系的に評価・修正し、すべての Finding を確実に解決。 | コードレビューのフィードバックを受け、構造的に修正と記録を行う時。 |
| 10 | **🛡️ 品質とレビュー** | **`finishing-a-development-branch`** | **ブランチ完了と整理**：PR/マージ、Worktree の整理、一時ブランチの安全な削除を行いクリーンに完了。 | 機能開発完了後、メインブランチへ安全に統合し作業環境をクリーンアップ。 |
| 11 | **🌿 バージョン管理** | **`using-git-worktrees`** | **Git Worktree の物理的分離**：開発や並行調査用に分離ディレクトリを作成し、ファイル競合や環境汚染を防止。 | 複数タスクを同時に進める場合や、マルチエージェントでの並行デバッグ時。 |
| 12 | **🤖 高度なエージェント制御** | **`dispatching-parallel-agents`** | **並行エージェントディスパッチ**：隔離環境で複数のサブエージェントを並行稼働させ、複数の仮説を同時に検証。 | 複数のテストが同時に失敗し、並行調査で原因特定を加速したい時。 |
| 13 | **🤖 高度なエージェント制御** | **`using-superpowers`** | **基本規律とスキル導入**：適切なスキルを必ず検索・適用するための Superpowers の基本規律を確立。 | セッション開始時に自動読み込みされ、AI の行動規範を規定。 |
| 14 | **🤖 高度なエージェント制御** | **`writing-skills`** | **スキルの作成と管理**：新しい Superpowers スキルの作成、テスト、パッケージ化の標準手順。 | チーム独自の新しいスキルを作成または拡張したい時。 |
| 15 | **🤖 高度なエージェント制御** | **`diagnosing-superpowers`** | **セッションのフォレンジックとバグ報告**：ディスク上のトランスクリプトから問題の経緯を証拠付きで再構成し、スクラブ済みバンドルや GitHub issue 草案を作成。 | セッションが迷走した原因を証拠で解明したい時や、Superpowers メンテナへバグ報告する時。 |
| 16 | **🛡️ 品質とレビュー** | **`security-review`** | **セキュリティレビュー**：入口を洗い出し、依存関係とシークレットのスキャン（git 履歴を含む）を実行し、各指摘を検証して、確認範囲の明示で締めくくる。コードレビューであり、ペネトレーションテストではない。 | 認証・ユーザー入力・シークレットを扱うコードを出荷する前、またはアプリ・API・フロントエンドのセキュリティ確認を求められたとき。 |

---

## 🆕 最近の更新

### v7.1.2（最新）

- **新規 clone からそのまま setup 可能**：`scripts/install.sh` / `install.ps1` はコミット済みの setup バンドルを同梱しており、開発依存関係は不要です。生成されるクライアント設定は `superpowers-mcp@7.1.2` に固定されます（npx は `--prefer-offline`、`--bun` なら `bunx`）。更新後は setup を再実行すると固定バージョンが進みます。
- **より堅牢な brainstorming companion**：プロジェクトごとに 1 サーバー（既定）、原子的な起動ロック、回収されたバックグラウンドプロセスを検出する起動後の生存確認、アイドルタイムアウトを延長しない認証付き `/health` URL、大きすぎる画面のログ改善。
- **シナリオルーティング修正**：韓国語の `렉` と日本語の `ラグ` が 디렉토리 や フラグ の内部に誤一致しなくなり、`stuck` / `hang` / `freeze` は UI・app・server が主語のときだけ Performance Optimization に振り分けられます。
- **スキルキャッシュ**：5 秒の再検証間隔はすべてのスキルディレクトリを監視できている場合のみ。スキルが 64 を超えると 1 秒のままです。

### v7.1.1

- **Node 20 以上が必須**（インストール環境への破壊的変更）：Node 18 がサポート終了のため、`engines.node` を `>=20` にしました。npm の engine チェックは Node 18 を拒否します。CI は Node 20 と 22 で実行されます。
- **upstream obra/superpowers v7.1.0 を同期**：より安全な worktree 作成（`START_HEAD` の確認、zsh で `PATH` を上書きしてしまう問題の修正）、`main`/`master` でのブランチガード、未コミットのファイルがある場合の worktree クリーンアップ停止、`diagnosing-superpowers` の下書きの事前スクラブ、`review-package`/`task-done` が BASE/HEAD をコミットとして解決できることを要求。
- **`brainstorming` を書き換え（upstream v7.1.0）**：質問を減らし（成果物を変える答えのときだけ尋ねる）、まずプロジェクトを調べ、1 つのメッセージで示せる変更では設計文書と計画を省略します。**挙動の変更**：従来の Planning-Handoff Review と 3 経路の振り分けは削除されました。
- **セッションあたりのコストを削減**：`list_skills`/`read_skill` の説明を短縮し、大きなスキルの全文読み込みの末尾に `section="outline"` への案内を追加、subagent-driven-development のプロンプトテンプレートを約 15% 削減しました。完全な機能開発パイプラインの読み込みは約 8.92 万文字（約 2.23 万トークン）で、8.29 万文字から増えたのは upstream 同期で内容が加わったためです。
- **テストの高速化**：`npm test` がスイートを並行実行します（ローカルで約 50 秒から約 31 秒。`--serial` と `--jobs N` で上書き可能）。README のバッジや `package-lock.json` が `package.json` のバージョンとずれると失敗する新しいテストも追加しました。
- **バージョン番号**：`major.minor` は同期している upstream obra/superpowers のリリースに対応し、最後の数字はこの fork 独自のリリース番号です（7.1.1 = upstream v7.1.0 に対する最初のリリース）。6.7.0 までは独立した番号でした。
- 範囲と制限は [SECURITY.md](SECURITY.md) を参照してください。

### v6.7.0

- **タスクあたりのコンテキストを削減**: 提供するスキルから Graphviz の `dot` フローチャート（約 13 KB）を除去しました。フル機能開発パイプラインの読み込みは約 8.29 万文字（約 2.07 万トークン）になり、新しいトークン予算テストで監視しています。
- **スキルの一部だけを読み込み**: `read_skill` に `section` パラメータを追加しました。`section: "outline"` でセクション一覧とサイズを確認し（brainstorming は約 17 KB が約 1 KB）、必要なものだけを取得できます。
- **「1% ルール」をトリアージに置き換え**: `using-superpowers` は 3 段階（直接回答、単一スキル、パイプライン）になり、簡単なタスクではスキルを読み込みません。
- **6 言語のシナリオルーティング**: `skill-composition` プロンプトは英語・中国語・日本語・韓国語・スペイン語・ポルトガル語のシナリオを認識し、該当なしの場合は推測せずその旨を伝えます。
- **パイプライン一覧を一本化**: プロンプトはルーティングされたパイプラインだけを展開し、`using-superpowers` はチェーンを繰り返しません。
- 範囲と制限は [SECURITY.md](SECURITY.md) を参照してください。

### v6.6.0

- **新スキル `security-review`**（全 16 スキル）：自分のアプリ・API・フロントエンド・開発環境のセキュリティ問題を確認します。入口の洗い出し、利用可能な依存関係・シークレット・git 履歴のスキャン、各指摘を「確認済み」か「疑い」で区別し、確認した範囲としていない範囲を明記します。「安全」とは言わず、ペネトレーションテストではなくコードレビューです。Security Review のシナリオレシピも追加。
- **Quick Fix パイプラインとシナリオレシピを追加**：`docs/skill-compositions.md` に Pipeline 5（Quick Fix）、タスク規模別の選択表、失敗時のループ、13 個のシナリオレシピ（hotfix、パフォーマンス、レビュー対応、スパイク、作業再開、アップグレード、フロントエンド、データ、インフラ、セキュリティ修正、ドキュメント/調査、スキル作成）を追加しました。`skill-composition` プロンプトが自動で案内します。
- **ガイドを一部だけ読む**：`guide://superpowers/skill-compositions/index` が 32 セクションを一覧し、`guide://superpowers/skill-compositions/<section>` は約 24 KB のガイド全体ではなく単一のパイプラインまたはレシピだけを返します。
- **起動の高速化**：小さな launcher が Node のコンパイルキャッシュを有効にし、setup runner は `--setup` のときだけ読み込みます。計測環境で起動は約 58.7 ms → 52.1 ms、RSS は約 68 MB → 64 MB でした。
- **Brainstorming ビジュアルサーバー**：コンテンツディレクトリが再作成された後も、コンテンツ監視が確実に再設定されるようになりました。
- **セキュリティ**：開発依存の `cross-spawn` を 7.0.6 → 7.1.2 に更新（GHSA-ghv9-86vm-4v8m）。新しいコンパイルキャッシュは OS の一時ディレクトリに置かれます。トレードオフと無効化方法は [SECURITY.md](SECURITY.md) を参照してください。
- 検証：`npm run build` 成功、`npm test` 全て成功 — **18/25** スイート（`pwsh` なしのため PowerShell **7** スイートはスキップ）。範囲と既知の制限は [SECURITY.md](SECURITY.md) を参照。

### v6.5.1

- **`setup` が通常ファイルでない設定ファイルでハングしなくなりました**：クライアント設定パスが FIFO の場合、同期読み取りが無期限にブロックされていました。現在は非ブロッキングで開き、通常ファイルであることを確認し、5 MiB 上限で読み取ります。
- **101 番目以降の `read_skill` 参照ドキュメントも読めるようになりました**：100 件の上限は一覧表示のみに適用され、読み取り時はファイル名を検証し、スキルの `references/` 内の通常ファイルであることを確認します。
- **スキルスキャンの堅牢化**：一時的な読み取り失敗でファイルが変更されるまでスキルが消え続ける問題を解消（不完全なスキャンは再試行）。20 MiB のコンテンツキャッシュ予算もスキャン中に適用されます。
- **ブレインストーミングのガイダンス**：上流 v7.0.2 のガイダンスを選択的に採用（重要な質問のみ、軽微な進め方は明示的に決定、トレードオフを説明）。3 つのパスと承認ゲートは変更なし。
- 検証：`npm run build` 成功、`npm test` 全て成功 — **18/25** スイート（`pwsh` なしのため PowerShell **7** スイートはスキップ）。範囲と既知の制限は [SECURITY.md](SECURITY.md) を参照。

### v6.5.0

- **`read_skill` がスキルの参照ドキュメントを読み込めるように**：任意の `reference` 引数を追加（例：`read_skill("subagent-driven-development", reference="fix-loop")`）。`references/` を持つスキルの本文末尾には索引が付くため、MCP 経由でしかアクセスできないクライアント（ファイルシステム権限なし）でも `SKILL.md` が指す詳細に到達できます。読めるのはそのスキル自身の `references/` に一覧された `*.md` のみで、クライアント入力からパスを組み立てず、シンボリックリンクは無視し、エラーにファイルシステムのパスを含めません（`tests/mcp_coverage_test.js`）。
- **アップストリーム同期（obra/superpowers v7.0.0 → v7.0.2）**：すべての `SKILL.md` が Claude Code の圧縮後再読込上限（20,000 文字）未満になりました。`subagent-driven-development`（42.8 KB → 19.9 KB）、`executing-plans`（24 KB → 19.7 KB）、`brainstorming`（23.8 KB → 19.7 KB）は状況依存の詳細を `references/` へ移し、新しい `tests/skill-size/test-skill-size.sh` が上限を検証します。`writing-skills` も `references/` 配下に再編しました（`bulletproofing`・`discovery`・`flowcharts` を追加）。アップストリーム 7.0.x の brainstorming 書き直しは意図的に取り込んでいません。
- **YAML セットアップ修正**：`args:` のリストが PyYAML 形式（`- item` が `args:` と同じインデント）の Hermes/Goose 設定で setup を再実行すると、古い項目が残って YAML が不正になっていました。キーと一緒に削除されるようになりました（`tests/setup_test.js`）。
- 検証：`npm run build` 成功、`npm test` 全て成功——**17/24** スイート（**7** 件の PowerShell スイートは `pwsh` が無いためスキップ）。

### v6.4.10

- **セットアップの `--remove` が完全に**（CWE-459）：TOML は管理対象の `[[mcp_servers.superpowers]]` 配列テーブルとサブテーブルをすべて削除し、JSON は同等のルートエントリをすべて削除、YAML は値入りの flow map エントリを削除しつつ、別の親の下にあるネストした `mcp_servers:` には触れません（`tests/setup_test.js` は **100/100**）。
- **`SKILLS_PATH` の所有者チェック**（CWE-22 / CWE-668）：POSIX ではルートが既存のディレクトリで、現在のユーザーが所有し、グループ／その他に書き込み権限がないことが必須です。**動作変更：** Linux の `/tmp`（`SKILLS_PATH=$(mktemp -d)` を含む）は拒否され、同梱スキルにフォールバックします。ホーム配下のディレクトリを使用してください。macOS の `/private/var/folders` は引き続き利用できます。
- **信頼できない入力の制限**：256 文字を超える `skill_name` と `skill://` URI は拒否され、エラーメッセージと `stderr` に出力される入力は 80 文字に切り詰められます。巨大な名前によるレスポンス増幅を防ぎます（`tests/mcp_coverage_test.js`）。
- **メモリ使用量とブロッキングの低減**：brainstorm WebSocket は分割フレームのチャンクごとにバッファを再コピーしなくなり、コンテンツキャッシュの予算は各本文を再計測せず stat スナップショットのサイズを使用し、`sdd-task-reviewer` / `sdd-re-review` のレビューファイル比較もイベントループをブロックしません。
- **リポジトリの自動化**：`.github/` に Dependabot（npm + GitHub Actions）と CI ワークフローを追加しました。
- 検証：`npm run build` 成功、`npm test` 全て成功 — **16/23** スイート（`pwsh` がないため PowerShell **7** スイートはスキップ）。

### v6.4.9

- **CodeQL 対応（`list_skills` + YAML setup）**：`escapeListMarkdown` が ASCII 句読点をすべてエスケープし改行を折りたたむため、信頼できない skill 説明が `list_skills` 出力に Markdown や生 HTML を注入できない（`tests/client_truncation_test.js`）。YAML のネストキー判定は線形の `isBareYamlMappingKey()` に置き換え、バックトラックする `/:\s*(?:#.*)?$/` を廃止（CodeQL alert #11；`tests/setup_test.js` で固定）。
- **macOS セットアップの allowed-root チェック**：`safeWriteConfig` が最深の既存親ディレクトリ経由で設定パスを解決し、`/var/folders/...` と `/private/var/folders/...` を同一ツリーとして扱うようにした。macOS のユーザー temp 配下でのワンクリックセットアップ時に誤って `Refusing to write configuration outside allowed roots` となる問題を修正（`tests/setup_test.js` は **97/97**）。
- 検証：`npm run build` 成功；`npm test` グリーン——**16/23** スイート（`pwsh` なしで PowerShell **7** 件スキップ）。

### v6.4.8

- **MCP クライアント向けレスポンス上限**：`read_skill`、`list_skills`、スキル resource、compositions guide のインライン本文を **20 KB** に制限し、巨大な 1 つの `SKILL.md` がエージェントのコンテキストを枯渇させないようにした（`tests/client_truncation_test.js`）。
- **スキルルート差し替え検知**（`EROOTCHANGED`）：起動時にスキルディレクトリの inode を記録。MCP サーバーを再起動せず `SKILLS_PATH` が置き換わった場合、ホットパスの一覧・読み取りは fail-closed で再起動を促す（edge-cases Test 15）。
- **クライアント向けエラーの衛生**：`read_skill`、プロンプトテンプレート、compositions guide は汎用 MCP エラーのみ返し、ファイルシステムのパスは `stderr` のみ（mcp_coverage Test 3c）。
- **信頼モデルとサプライチェーン**：[SECURITY.md](SECURITY.md) の threat model、README のインストール注意、起動時の stderr 信頼通知、パイプ／registry 経由インストールの警告。
- **スキルキャッシュ修正**：`forceReload` は再スキャン前に本文キャッシュを破棄しつきディレクトリ指紋は保持。キャッシュ予算は UTF-8 バイト長で計算。
- **より安全で移植性の高い SDD ヘルパー**：Git worktree の外では安全側に停止し、実行中の worktree を基準にパスを解決します。対応するヘルパーでは `-C DIR` で別の checkout を指定できます。ベースを記録するヘルパーには解決可能な Git `HEAD` が必要なため、新しいリポジトリでは先に初回コミットを作成してください。PowerShell 版も引き続きサポートします。
- **より信頼できるタスクブリーフ**：タスク ID は英数字のセグメントをドットで連結した形式（少なくとも 1 桁の数字を含む）に対応し、未閉じのコードフェンスによりブリーフが切り詰められる場合は抽出を安全側に停止します。
- **スキルパッケージの整理**：systematic-debugging の負荷テスト用 fixture と作成記録を `tests/` に移し、インストール対象の skills に混入しないことを構造テストで確認します。
- **より適切な問題報告**：`diagnosing-superpowers` は報告者の状況と人が記述した要約を必須とし、placeholder の要約を拒否して、upstream の最新 `bug_report.md` テンプレートを使用します。
- 検証（ローカル実行）：`npm run build` は成功しました。`npm test` は全件成功していません。23 スイート中 15 スイートが成功し、`pwsh` がないため PowerShell スイート 7 件はスキップ、`tests/setup_test.js` では 3 件失敗しました（同ファイル内の 69 件は成功）。失敗ケースは [CHANGELOG.md](CHANGELOG.md) を参照してください。この実行ではテストスイート全体の成功を確認できていません。

### v6.4.7

- **プロジェクト全体のセキュリティスキャン（2026-10-09）**：`src/*.ts`、brainstorming コンパニオンサーバー、`scripts/`、`esbuild.js`、npm パッケージングとロックファイルの完全性、秘密情報／パーミッションの衛生、およびすべての自動テストスイートを対象。ベースラインの統制を再検証しクリーン——出荷ソース中の `eval` / `new Function` / `innerHTML` / `document.write` / `shell: true` は 0、`child_process` は argv のみ、ハードコードされた秘密情報 0、追跡対象のワールドライタブルファイル 0（詳細は [SECURITY.md](SECURITY.md)）。
- **`--remove` は有効な MCP エントリが残ったまま成功を報告し得た**（CWE-459、実行による再現）：TOML は最後の `[[mcp_servers.superpowers]]` 配列テーブル以外のすべてを残し、`[[mcp_servers.superpowers.env]]` を孤立させる；JSON は `superpowers` エントリを保持する最初のルートキーだけを消去する；YAML の削除は、内容のあるフローマップ `superpowers: {…}` では no-op に留まる。呼び出し側が指定した `command` はしたがって、成功を報告したアンインストールの後も自動起動し続ける。
- **YAML の `--remove` は別親の `superpowers` ブロックを削除し得た**（CWE-459）：新しいルートレベルガードは空マップ書き換えはカバーするがエントリ削除はカバーしないため、別の最上位キーの下にネストした `mcp_servers:` が `superpowers` サブツリーを失った——`env` などのユーザーキーが含まれていた。
- **`SKILLS_PATH` の封じ込めは許可リストではなくブロックリストである**（CWE-22、既存の設計）：`~/.ssh`、`~/.config/gh`、`/Users/Shared` は存在するという理由で受理され、`~/.aws` は存在しないという理由でのみ拒否される。**Linux** では、文書化された `SKILLS_PATH=$(mktemp -d)` フローはワールドライタブルな `/tmp` に解決されるため、共有ホスト上のローカルユーザーがスキルの内容を仕込め、エージェントがそれを信頼された指示として扱ってしまう。
- **`[MODEL]` は `sdd-task-reviewer` / `sdd-re-review` で破棄されなくなった**（このスキャンで発見、ここでは修正済み）：両テンプレートはそのスロットを `model: [MODEL — REQUIRED: …]` と綴っていたためリテラルのトークンがなく、呼び出し側の `model` 値はレンダリング済みプロンプトに **zero** 回しか到達せず、新しい診断もそれを把握できなかった。両方とも `model: [MODEL]` と `#` コメントを使うようになり、`implementer-prompt.md` と一致したうえで、トークンがなければ失敗・あれば成功となる 2 つのアサーションで固定されている。
- **CodeQL `js/polynomial-redos` #9/#10 を解消——YAML の管理エントリ判定は二次複雑度だった**（実行による再現）：`managedEntryPattern` はオプショナルな `{…}` グループを 2 つの `\s*` の間に置いていたため、パターンが完了できない行ではエンジンがその空白ランの分割をすべて再試行していた。特殊なペイロードは不要で、`superpowers:` + 長い空白ラン + **余分な 1 文字**は通常の不正な設定行であり、200 KB の 1 行が 1 回の照合に **18.3 s** を要し、`setup` を停止させた。単一パスのスキャナ `managedEntryIndent()` に置き換え、**18.3 s → 0.08 ms** になった。受理される行の集合が変わっていないことは証明されている（削除した regex に対する **300 030** 行の differential fuzz で **0** 件の不一致）。姉妹となる 3 つのパターンは同じペイロードで測定して線形であり、そのままとした。新たな `tests/setup_test.js` の 2 つのケースが時間と受理される行の集合の両方を固定している（脆弱な実装では失敗し、修正済みの実装では成功することを確認済み）。
- **パッケージング強化の対象**：`npm pack` は再ビルドしない（`prepublishOnly` は公開専用で、`out/` は gitignore 対象のため、パックされた tarball はレビューされていないディスク上の `out/*.js` を同梱する——ビルドは `prepack` に属する）；また `files: ["scripts"]` はインストーラーを同梱するが、そのインストーラーは同じ場所に置かれた `setup.js` を優先する。
- 検証：`npm test` グリーン **10/10 スイート**、PowerShell スイート **128/128**、`npx tsc --noEmit` クリーン、`npm run build` ok、`npm audit` **0** 脆弱性、`npm run drift` 0（回帰下限を再測定：**398 アサーション**：Node.js 238 + Bash 32 + PowerShell 128）。

### v6.4.6

- **フルセキュリティスキャン（2026-10-06）**：`src/*.ts`、brainstorming コンパニオンサーバー、`scripts/`、ビルドパイプラインに新たな所見なし——出荷コード中の `eval` / `new Function` / `innerHTML` / `shell: true` は 0、子プロセスは argv のみ、`crypto.randomBytes` による一時ファイル nonce、ハードコードされた秘密情報 0、ワールドライタブルファイル 0（詳細は [SECURITY.md](SECURITY.md)）。
- **依存関係アドバイザリを解消（`npm audit` 2 → 0）**：GHSA-6qxp-vccf-f47h（高、MCP SDK の OAuth 認証情報漏洩）は `@modelcontextprotocol/sdk` を `^1.32.1` に引き上げて修正；GHSA-jqcg-44mw-7w3h（重大、`express` 経由の `proxy-addr` IP 偽装）は新規 `overrides.proxy-addr ^2.0.8` 下限で修正。いずれもビルド時のみで、stdio 専用の出荷バンドルからは到達不能。
- **v6.4.5 以降のソース修正を記録**：brainstorming フレーム注入は function replacer でリテラル `$` トークンを保持；シングルフライトのスキルスキャン、クォート付き YAML ルートキー処理（空マップ出力・CRLF 保持付き）、プレースホルダーキー方式のプロンプト追記ガード。
- 検証：`npm test` グリーン（基準 **409 アサーション**：setup 78/78、edge-cases 12/12、brainstorming 35/35、prompts 18/18）、`tsc` クリーン、`npm audit` 0 脆弱性。

### v6.4.5

- **上流 `obra/superpowers@8ca22db`（上流 v6.4.2、2026-09-25、PR #2384「leaner plans」）へ同期**: `writing-plans` はコードの書き写しではなく、実装者が必要とする判断（シグネチャ、テストのアサーション、spec の値）を記録します。明示的な `Spec:` 路を持つ spec 優先の新プランヘッダ、新セクション `## What a Step Contains`、`## Bite-Sized Task Granularity` から `## Step Granularity` への改名、7 項目チェックの `## Self-Review`。
- **フォーク固有の内容を保持**: フォーク独自の `## Two Plan Shapes` と `skeleton-first-plans.md` はマージ後も維持されます。`plan-document-reviewer-prompt.md` は `src/server.ts` が `plan-reviewer` MCP プロンプトとして使うため、フォークに残します。
- **drift baseline を `8ca22db` で再記録**（上流スキルファイル 74/74、`npm run drift` クリーン）。`tests/upstream_sync_test.js` に回帰テスト `Test 19 (v6.4.2)` を追加。
- **ドキュメントとスキャンの衛生**: この README のスキル一覧と `docs/skill-compositions.*` の例が現在の `writing-plans` テンプレートに一致（削除済みの「ファイル契約」ではなく正確なファイル参照）；`npm run drift` は OS ファイル（`.DS_Store`）を fork 専用ファイルとして列挙しなくなった。

### v6.4.4

- **CodeQL 是正とセキュリティパッチ（2026-09-28）**：
  - コードスキャンは **未対応 0 件／修正済み 7 件** に：v6.4.3 で報告された `src/setup-runner.ts` の 3 件のアラートを解消（詳細は [SECURITY.md](SECURITY.md)）。
  - **TOML ReDoS 修正**：引用符付きテーブル検出の正規表現を線形スキャナに置換。攻撃的な設定行でも多項式バックトラックが発生しない。fail-closed の動作は不変。
  - **プロトタイプ汚染ガード**：ネスト JSON の `serverPath`（`openclaw` ターゲットが使用）は書込前に `__proto__`／`constructor`／`prototype` と非識別子キーを拒否。
  - 正規の設定の動作に変更なし。検証：`npm test` グリーン（基準 **389/389**）、`tsc` クリーン、`npm audit` 0 脆弱性。

### v6.4.3

- **Codex 対応とドキュメント整理（2026-09-28）**：
  - 新規 `codex` 一発ターゲット：`setup --target codex` が `~/.codex/config.toml`（`[mcp_servers.superpowers]`）に書込。依存ゼロの TOML マージ、`--dry-run` / `--backup` / `--bun` / `--remove` 対応。
  - 新規 `openclaw` / `goose` ターゲット：前者は `~/.openclaw/openclaw.json`（`mcp.servers`）に書込；後者は goose `config.yaml` の `extensions` ブロックに書込（ユーザーの `enabled`/`timeout`/`envs` は保持）。
  - セットアップ章の冗長な透明性 TIP を削除（見出しと重複）；安全仕様は Advanced Flags と SECURITY.md に記載。
  - `docs/desktop-setup.md` は ChatWise / Cherry Studio 専用の英語インポートガイドに（`setup --print-config`）；LM Studio / Roo Code は一覧の一発コマンドのまま。「未公開」表記を削除（`lmstudio`・`roo`・`--print-config` は v6.3.9 で公開済み）。
  - 7 言語 README ナビ（ES / PT-BR / HI 新規）、ES / PT-BR / HI skill-composition ガイド、CJK 太字区切り修正をリリース。
  - MiniMax Code Desktop は（手動設定）と表記（設定パス未検証）。
  - 検証：`npm test` グリーン、基準は 389/389（+17 setup-target ケース）、`npm audit` 0 脆弱性。

### v6.4.2

- **v6.4.2 セキュリティ監査とコードレビュー（2026-09-24）**:MCP サーバー、セットアップスクリプト、ビルドパイプライン、テストハーネスの監査指摘を是正しました（詳細は [SECURITY.md](SECURITY.md)）。
  - **トラバーサルとエラー処理の修正**: スキル名を許可リスト検証の**前**にデコードし、二重エンコードされた `..%2f` / `%2e%2e` ペイロードは `InvalidParams` で拒否。未知のツール／プロンプトは `MethodNotFound` ではなく具体的な `InvalidParams` を返します。
  - **TOCTOU と破壊的操作の防御**: シンボリックリンク検査後に canonical path を再検証、キャッシュ掃除はコピーマニフェストでゲート（フォーク固有スキルは絶対に削除されない）、drift/coverage レコードは一時ファイル + rename でアトミックに書き込み。
  - **競合しないビルドとソフトフェイル同期**: `out/setup.js` のビルドは排他ロック + mtime 新鮮度の再確認、watch モード出力にも chmod を適用、上流ソース欠損時は偽の drift を出さずに正常終了。
  - **正直なテストハーネス**: watchdog を ref 化し `exit`/`close` ハンドラでハングを検出、drift テストはネットワーク遮断下で実行、権限限定の skip は合格に数えない — 回帰フロアは **365/365** アサーションを維持。

### v6.4.1

- **上流 obra/superpowers v6.4.1 への同期**：
  - **ネイティブなインライン実行**：書き直された `executing-plans` は新しい `task-start` / `task-done` で計画全体を実行し、最後にブランチ全体を一度レビュー（途中チェックインなし）。
  - **新スキル `diagnosing-superpowers`**：ディスク上の記録から証拠付きでセッションを鑑識し、スクラブ済みバンドルや GitHub issue 草案を作成（全 15 スキル）。
  - **レビュー動作**：未定義動作は合理的な利用者の期待で評価、`Declined to judge` リスト、`BASE_SHA` は `git merge-base origin/main HEAD`。
  - **計画の Review Focus**：仕様が示唆するエッジケースを担当タスクに紐付ける新規テンプレート節とセルフレビュー項目。
  - **新規ハーネス参照**：Muse と Claude Code のツール対応表；Devin / OpenCode 参照は維持。
  - スクリプトはインタプリタ（`bash` / `node`）経由で呼び出し、マーケットプレイス packaging による実行ビット剥落に耐性化。
- **Windows 対応と回帰フロア**：
  - 新規 `task-start.ps1` / `task-done.ps1` と sh/ps1 対称テストスイート。
  - 採用済み PR の耐久コンテンツを全て維持（Discoveries 台帳、レビューファイル契約、greenfield スクリプト、リモート安全境界）；drift ベースラインを再記録し差分ゼロ。
- **包括的セキュリティ監査と回帰テスト基盤**（[`SECURITY.md`](SECURITY.md)）：
  - 全テストスイート **365 件の自動化アサーション**（Node.js: 170、Bash: 67、PowerShell: 128）が 100% 合格、脆弱性ゼロ・機密漏洩ゼロを確認。
  - インライン `task-done` は操作者が指定したテストを argv として実行（`"$@"` / `& $exe @rest`）。シェル解釈はしない。台帳の記録は表示専用。
  - `diagnosing-superpowers` はローカル読み取り・エクスポートは相手承認後。スクラブはベストエフォートのため、共有前に必ず目視確認。
  - 延期 findings のエクスポートは `Final: minor (deferred):` を含み、完了行の parked 件数には一致しない。
  - ローカル Devin 設定（`.devin/`）は gitignore 済み。

### v6.3.10

- **ユニバーサルセットアップエンジンのキー名衝突解消とユーザー設定の無損失保持**：
  - 既存の `servers`、`mcp`、`mcpServers` を自動探索し、異なる AI Client 間で競合する重複設定ブロックが作成されるのを防止。
  - 再インストール時にもユーザー独自の `env`、`cwd`、`disabled`、`alwaysAllow` 等のフィールドを安全にマージし無損失で保持。
  - `disabled: true` と `enabled: true` が矛盾して併存する不正状態を確実に排除。
  - コマンドライン引数を厳格に検証し、未定義の位置引数を拒絶（終了コード 1）。唐突なプロセス終了を `process.exitCode` に統一し、パイプラインでの非同期 I/O 切り捨てを防止。
- **コアスキルエンジンの単一 Stat スナップショット検証と世代シールド**：
  - キャッシュ検証に単一 `fs.stat` スナップショット比較（`dev`, `ino`, `size`, `mtimeMs`）を採用。シンボリックリンクやファイルが差し替えられた場合は即座にキャッシュを無効化（全ディレクトリ走査不要）。
  - `clearCache()` で単調増加の `scanEpoch` を進め `loadingEpoch` をリセットすることで、非同期遅延スキャンによるキャッシュリセット後の上書き汚染を防止。
  - オープン済み記述子の Inode 検証（`readFileNoFollow`）により TOCTOU 記述子差し替えを排除。
- **MCP Prompt テンプレートの堅牢性と重複展開排除**：
  - テンプレートファイルが空または存在しない場合、構造化 `stderr` 診断を出力し標準 `McpError(ErrorCode.InternalError)` をスロー。
  - `appliedInterpolations` により置換済みプレースホルダーを追跡し、多重の引数末尾追加を防止。
- **包括的セキュリティ監査と回帰テスト基盤**：
  - 全テストスイート **292 件の自動化アサーション**（Node.js: 163、Bash: 35、PowerShell: 94）が 100% 合格、脆弱性ゼロ・機密漏洩ゼロを確認。

### v6.3.9

- **完全な ReDoS 防御（CodeQL Alert #4 の解決）**：
  - YAML 解析（`updateYamlConfig`）の多項式バックトラック正規表現を明確なプレフィックス一致とネイティブ `String.prototype.trim()` に置換。
  - `extractInlineComment` 線形スキャナー（$O(N)$）を導入し、長大な空白入力時のバックトラックを防止。GitHub CodeQL Alert #4（`js/polynomial-redos`）の解決を遠隔解析で確認。
  - `tests/setup_test.js` に 60,000 文字の空白パディングストレステストを追加し、線形時間（<1ms）での処理を保証。
- **クライアント対応の拡張（17 種類の AI Agent クライアントをサポート）**：
  - **LM Studio**（`lmstudio`、`~/.lmstudio/mcp.json`）および VS Code Desktop 版 **Roo Code**（`roo`、`rooveterinaryinc.roo-cline/settings/mcp_settings.json`）のターゲットを追加。
  - YAML パーサーを強化し、`mcp_servers:` および `superpowers:` 宣言のインラインコメントやファイルヘッダーコメントを保持。
- **デスクトップ向け設定エクスポートと終了コードの整合性**：
  - `setup --print-config`（`--bun` 対応）を追加し、ChatWise や Cherry Studio などのデスクトップクライアントへ無変更でインポート可能な JSON を出力。
  - `src/server.ts` の setup 委任において `process.exitCode` を保持し、非ゼロ終了コードの握りつぶしを防止。
- **デスクトップセットアップガイド**：
  - LM Studio、Roo Code、ChatWise、Cherry Studio の設定手順を解説した [`docs/desktop-setup.md`](docs/desktop-setup.md) を追加。

👉 *これまでの詳細なリリース履歴については、完全な [CHANGELOG.md](CHANGELOG.md) を参照してください。*

---

## 🙏 謝辞

このプロジェクトは、[obra](https://github.com/obra) によるオリジナルの [Superpowers](https://github.com/obra/superpowers) プロジェクトのフォークおよび適応です。この MCP サーバーの基盤となるエージェンティックスキルフレームワークとソフトウェアエンジニアリングワークフローを定義してくれた彼らの先駆的な仕事に感謝します。
