# Superpowers MCP: スキル構成 & ワークフローパイプライン (Skill Compositions & Workflow Pipelines)

[English](skill-compositions.md) | [繁體中文](skill-compositions.zh-TW.md) | [日本語](skill-compositions.ja.md) | [한국어](skill-compositions.ko.md) | [Español](skill-compositions.es.md) | [Português (BR)](skill-compositions.pt-BR.md) | [हिन्दी](skill-compositions.hi.md)

> **正典（Source of Truth）：** 本英語版が原本です。スキルの振る舞いが変わったら英語版を先に更新し、翻訳を同期してください。


## 1. ワークフローを選ぶ (Choose a Workflow)

これらの prompts は**対話型ワークフローランチャー**であり、サーバー側の自動化ではありません。選択すると構造化された指示が会話に追加されます。ホストエージェントにはファイル、ターミナル、Git へのアクセスが必要で、各段階で `read_skill` を呼び出します。設計承認、計画レビュー、ブランチ完了の選択の場面でワークフローは一時停止し、ユーザーの判断を待ちます。

| 目的 | MCP Prompt | 内容 |
| :--- | :--- | :--- |
| 新機能を作る | `feature-pipeline` | 対話型の機能開発ワークフロー全体を開始します。 |
| 複雑なバグを調査して直す | `structured-debug` | 構造化デバッグのワークフローを開始します。 |
| 大規模なリファクタリングや移行を計画する | リファクタリングのシナリオを指定した `skill-composition` | Pipeline 3 を推奨します。専用のランチャー prompt はまだありません。 |
| レガシーコードベースを安定させる | レガシーのシナリオを指定した `skill-composition` | Pipeline 4 を推奨します。専用のランチャー prompt はまだありません。 |
| 最適化、hotfix、スパイク、作業再開、レビュー対応、バックエンド以外の作業 | 第 4 節の「シナリオレシピ (Scenario Recipes)」を参照 | シナリオに該当する語（例："hotfix"、"optimize"、"prototype"）があると、`skill-composition` が対応するレシピを示します。 |
| 小さくて原因が明確なバグを直す | "quick fix: ..." のようなシナリオを指定した `skill-composition` | 「小さい/素早く」という明確なシグナルがあるとき Pipeline 5（Quick Fix）を推奨します。単なる「バグを直す」シナリオは引き続き Pipeline 2 です。専用のランチャー prompt はありません。 |

クライアントをまたいで使える呼び出し方法は、クライアントの **MCP Prompts メニュー**です。slash command の名前はクライアントごとに異なり、チャットで prompt 名に触れただけではクライアントが取得するとは限りません。

同じガイドは MCP クライアントに `guide://superpowers/skill-compositions` として公開されています。コンテキストを節約するには一部だけ読みます。`guide://superpowers/skill-compositions/index` はセクション一覧、`guide://superpowers/skill-compositions/<section>` は単一のパイプラインまたはレシピを返します。

### タスクの大きさで選ぶ (Pick by Task Size)

リスクをカバーできる最も軽いパイプラインから始め、状況が示したときだけ段階を上げます。

| 状況 | 使うもの |
| :--- | :--- |
| 誤字、コメント、ドキュメントのみの変更で挙動が変わらない | パイプライン不要：編集し、チェックがあれば `verification-before-completion` を実行します。 |
| 再現可能なバグが 1 つで、原因の領域が分かっている | Pipeline 5（Quick Fix） |
| 複数の失敗、不安定なテスト、原因不明、または本番インシデント | Pipeline 2 |
| 新機能または新モジュール | Pipeline 1 |
| 挙動を保ったまま構造を変える | Pipeline 3（その領域にテストがなければ先に Pipeline 4） |
| テストがない、または一貫性のないレガシーコード | Pipeline 4 |

**段階を上げるルール：**
- 最初の仮説が外れても根本原因が不明なとき、または `systematic-debugging` が修正 3 回失敗で「アーキテクチャを疑え」と指示したとき、Pipeline 5 は Pipeline 2 に変わります。
- 修正に新しい挙動やインターフェース変更が必要と分かったとき、Pipeline 5 は Pipeline 1 に変わります。
- Pipeline 4 は Pipeline 3 につながります。特性化テストで現在の挙動を固定すれば、本物の安全網の上でリファクタリングを進められます。

### 前提条件 (Prerequisites)

- 対象リポジトリ、ファイル、ターミナル、Git にアクセスできるエージェントセッションで実行します。
- worktree の作成には Git リポジトリと、ブランチやディレクトリを作る権限が必要です。
- `subagent-driven-development` にはホストが提供するマルチエージェントツールが必要です。利用できない場合、`feature-pipeline` は inline の代替として `executing-plans` を使います。
- push、プルリクエスト、マージ、破壊的なクリーンアップは、引き続きユーザーが明示的に決めます。

## 2. なぜスキル構成が重要か (Why Skill Compositions Matter)

`superpowers-mcp` の 15 のコアスキルは、要件探索と計画から TDD、デバッグ、検証、コードレビュー、ブランチ統合まで、ソフトウェア開発ライフサイクル全体にわたります。各スキルは精密な道具であり、実務に必要なのは**ワークフローのオーケストレーション**です。スキル構成は、場当たり的な AI とのやり取りを、規律があり再現可能で、安全策を備えたパイプラインに変えます。

---

## 3. 中核となるアーキテクチャ原則 (Core Architectural Principles)

スキルを組み合わせるときは、次の 5 つの安全機構を必ず守ります。

1. **分離を最優先（Git Worktree）**：サブエージェントの調整や仮説の並行デバッグでは、ファイルシステムの競合とワークスペース汚染を避けるため、必ず `superpowers:using-git-worktrees` を使います。
2. **既定でテスト駆動（TDD）**：失敗するテストなしにコードを変更しません（Red-Green-Refactor）。リグレッションの安全性を保証します。
3. **二層のレビューゲート**：タスク単位の仕様準拠チェックと、機能単位のブランチレビュー（`requesting-code-review` / `receiving-code-review`）を省略しません。
4. **完了前の完全な検証**：完了を宣言する前、またはブランチをマージする前に、プロジェクト全体のテストスイート、型チェッカー、リンター（`verification-before-completion`）を実行します。
5. **リモート安全境界（ローカルコミットのみ）**：コミットはローカルに留め、計画または人間のパートナーの指示がない限り push/pull/fetch しません。共有 ref からブランチを切るときは `--no-track`（または最初のコミット前に `--unset-upstream`）を使い、機能ブランチが共有ブランチを追跡しないようにします。共有ブランチを書き換えてはならず、自分で行ってよい修復は `git revert` だけです。

---

## 4. 5 つの標準ワークフローパイプライン (Five Standard Workflow Pipelines)

**入口：** すべてのパイプラインは `using-superpowers` の下にあり、`session-start` prompt がこれを注入します。まずタスクを振り分けます（直接答える、スキルを 1 つ読み込む、パイプラインを実行する。迷ったら上位の段階）。つまりパイプラインは記憶ではなくこのルールで選ばれます。以下の図は順調なときの流れです。ゲートが失敗したら、この節の最後にある「失敗時のループ (Failure Loops)」を使ってください。

### Pipeline 1: エンドツーエンドの機能開発 (Feature Development Pipeline)
**向いている場面：** 新機能、大きなモジュール、中核サブシステムの強化。

```mermaid
flowchart LR
    F1[brainstorming] --> F2[writing-plans]
    F2 --> F3[using-git-worktrees]
    F3 --> F4["subagent-driven-development / executing-plans (with TDD)"]
    F4 --> F5[verification-before-completion]
    F5 --> F6[requesting-code-review]
    F6 --> F7[finishing-a-development-branch]
```

| ステップ | スキル | 役割と成果物 |
| :--- | :--- | :--- |
| **1. 要件と設計** | `brainstorming` | 意図、制約、エッジケースを明確にし、作業の大きさに応じて進め（1 つのメッセージで示せる変更に設計文書は不要）、設計仕様（Design Spec）を出力します。 |
| **2. 計画の作成** | `writing-plans` | 仕様を、Recommended Skill を付けた小さくテスト可能なタスクに分解します。 |
| **3. ワークスペースの分離** | `using-git-worktrees` | 分離された Git worktree を作り、メインブランチと進行中の作業を守ります。 |
| **4. タスクの実行** | `subagent-driven-development` または `executing-plans` | ホストが対応していれば新しいサブエージェント、なければ inline で実行します。実装タスクでは `test-driven-development` を読み込みます（Red ➔ Green ➔ Refactor）。 |
| **5. フルスイート検証** | `verification-before-completion` | 全テストスイート、リンター、型チェックを実行します。テストコマンドがない場合は、成果物を開き直して依頼のすべての部分を確認します。 |
| **6. 敵対的レビュー** | `requesting-code-review` | レビューパッケージを組み立て、コードとアーキテクチャの包括的なレビューを行います。 |
| **7. ブランチの完了** | `finishing-a-development-branch` | 先送りした指摘を書き出し（PR チェックリストまたはコミットした follow-ups ファイル）、選べるマージ/PR/保持の選択肢を提示して、ユーザーが選んだものだけを実行します。 |

---

### Pipeline 2: 構造化トラブルシューティング & 複数失敗のデバッグ (Structured Troubleshooting Pipeline)
**向いている場面：** 複雑なバグ、不安定なテスト、複数のテスト失敗、本番インシデント。

```mermaid
flowchart LR
    D1[systematic-debugging] --> D2[using-git-worktrees]
    D2 --> D3[dispatching-parallel-agents]
    D3 --> D4[test-driven-development]
    D4 --> D5[verification-before-completion]
    D5 --> D6[requesting-code-review]
    D6 --> D7[finishing-a-development-branch]
```

1. **`systematic-debugging`**：根本原因を調査し、失敗を独立してテスト可能な仮説に分けます。
2. **`using-git-worktrees`**：並行調査用に分離された worktree を用意し、テスト同士の干渉を防ぎます。
3. **`dispatching-parallel-agents`**：サブエージェントを並行して派遣し、各仮説を検証または棄却します。
4. **`test-driven-development`**：対象を絞った修正の前に、最小の失敗する再現テストを書きます。
5. **`verification-before-completion`**：リポジトリの全テストがクリーンな出力で通ることを確認します。
6. **`requesting-code-review`**（と `receiving-code-review`）：修正の差分をレビューし、防御的なリグレッションテストの網羅性を確認し、指摘をすべて解決します。
7. **`finishing-a-development-branch`**：バグ修正ブランチをマージし、一時的な worktree を削除してワークスペースを片付けます。

---

### Pipeline 3: 大規模リファクタリング & システム移行 (Large Refactoring & Migration Pipeline)
**向いている場面：** アーキテクチャのリファクタリング、フレームワーク移行、サービスの分離。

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

1. **`brainstorming`**：インターフェース契約、移行戦略、挙動の同等性を確認する基準を定義します。
2. **`writing-plans`（Skeleton-First モード）**：まず、全サブシステムにまたがる最も薄いエンドツーエンドのスライスを設計します。
3. **`using-git-worktrees`**：長期間使う専用の移行用 worktree を用意します。
4. **`test-driven-development`（特性化ガード）**：リファクタリング対象のコードに触れる前に、変更していないコードで通る特性化テストで現在の挙動を固定します。これらを計画の最初のタスクにして、以降のすべてのリファクタリングタスクがそれらで確認されるようにします。その領域にすでに信頼できるカバレッジがあるなら、新しいテストは書かず、通ったテストスイートをベースラインとして記録します。その領域にテストがほとんどない場合は、先に Pipeline 4 を実行します。
5. **`subagent-driven-development`**：段階的なリファクタリングタスクを、タスクごとの必須レビューゲート付きで実行します。特性化テストが赤になったら挙動が変わったということです。テストを編集する前に止まり、その変更が意図したものか判断します。
6. **`verification-before-completion`** + **`requesting-code-review`**：完全なリグレッション検証とアーキテクチャレビュー。
7. **`finishing-a-development-branch`**：移行ブランチをマージし、worktree を片付けて納品を完了します。

---

### Pipeline 4: レガシーコードの安全網 (Legacy Codebase Safety Net)
**向いている場面：** 自動テストがない、またはパターンが一貫していないレガシーコードベース。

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

1. **`brainstorming`**：重要な業務パスとリスクの高いモジュールを特定します。
2. **`writing-plans`**：特性化テストと境界テストを追加するためのロードマップを作ります。
3. **`using-git-worktrees`**：分離された worktree で作業し、新しいテストと欠陥修正がレビューまでメインブランチに入らないようにします。
4. **`test-driven-development`**：TDD の特性化ガード（変異→失敗を確認→VCS で復元→グリーンを維持）を使い、既存の挙動に対する golden-master テストとリグレッションテストを書きます。
5. **`systematic-debugging`**：テストのベースラインを作る過程で見つかった隠れた欠陥の根本原因を調べます。
6. **`verification-before-completion`**：自動化された CI のテスト防壁を固めます。
7. **`requesting-code-review`**：追加したテストを成果物としてレビューします。実装の詳細ではなく本当の挙動を固定しているか、修正した欠陥ごとに「修正がなければ失敗する」テストがあるか。
8. **`finishing-a-development-branch`**：マージ/PR/保持の選択肢を提示し、worktree を片付けます。次がリファクタリングなら、完了したベースラインから Pipeline 3 に進みます。

---

### Pipeline 5: Quick Fix
**向いている場面：** 範囲が分かっている再現可能なバグ 1 つ。完全な worktree、マルチエージェントの派遣、ブランチの儀式にかかるコストが修正自体を上回る場合。

```mermaid
flowchart LR
    Q1[systematic-debugging] --> Q2[test-driven-development]
    Q2 --> Q3[verification-before-completion]
    Q3 -. "regression or new failure" .-> Q1
```

1. **`systematic-debugging`**：何かを変える前に、失敗を再現し根本原因を確認します。修正が自明に見えてもこれを省かないでください。
2. **`test-driven-development`**：バグを再現する失敗テストを 1 つ書き、それを緑にする最小の変更を加え、必要なときだけリファクタリングします。
3. **`verification-before-completion`**：新しいテストだけでなく、全テストスイート、型チェック、リンターを実行します。

**このパイプラインに留まるのは、次の条件がすべて成り立つ間だけです：** 疑わしい根本原因が 1 つ、バグ以外のインターフェースや挙動の変更がない、並行調査がない。そうでなければ「タスクの大きさで選ぶ」の説明どおり段階を上げます。コミットはローカルに留め、push、PR、マージは他のパイプラインと同様にユーザーの明示的な判断です。

---

### シナリオレシピ (Scenario Recipes)

レシピは同じスキルで組んだ軽量版で、5 つのパイプラインが名指ししていない状況をカバーします。いずれも第 3 節の安全原則を保ちます。括弧内のスキルは任意です。

**日常のエンジニアリング**

| レシピ | チェーン | 重要なルール |
| :--- | :--- | :--- |
| **パフォーマンス最適化 (Performance Optimization)** | `systematic-debugging`（計測とプロファイル）➔ `using-git-worktrees` ➔ `test-driven-development`（挙動を固定し、予算チェックを追加）➔ `verification-before-completion` ➔ `requesting-code-review` | ベースラインの数値なしに変更しない。後で同じコマンドを再実行し、前後の数値を報告する。挙動は同一のままであること。 |
| **レビュー指摘への対応 (Review Feedback Response)** | `receiving-code-review` ➔ 指摘ごとに `test-driven-development` または `systematic-debugging` ➔ `verification-before-completion` ➔ 修正差分に `requesting-code-review` | 各指摘をまずコードで検証する。提案が誤りなら理由を添えて反論する。指摘は 1 つずつ実装する。 |
| **依存関係またはランタイムのアップグレード (Dependency or Runtime Upgrade)** | `using-git-worktrees` ➔ `verification-before-completion`（グリーンのベースライン）➔ アップグレード ➔ 壊れた箇所ごとに `systematic-debugging`（壊れ方が独立なら `dispatching-parallel-agents`）➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | 一度に 1 つだけ上げる。"upgrade" を含むシナリオには Pipeline 3 が推奨される。依存関係だけが動き、挙動が変わらないはずのときにこのレシピを使う。 |
| **本番の緊急修正 (Production Hotfix)** | `systematic-debugging` ➔ `test-driven-development`（最小の失敗する再現）➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | Pipeline 5 に必須のレビューとブランチ完了を加えたもの。最小の変更を出荷し、より深い修正は Pipeline 2 で続ける。 |
| **スパイク / プロトタイプ (Spike / Prototype)** | `brainstorming`（スパイクが答える問い）➔ `using-git-worktrees`（使い捨て）➔ 探索 ➔ 答えを書き留める | 使い捨てコードで TDD を省くには人間のパートナーの了承が必要。スパイクのコードは決してマージしない。答えから Pipeline 1 を始める。破棄するのは人間のパートナーが求めたときだけ。 |
| **中断した作業の再開 (Resume Interrupted Work)** | `using-superpowers` ➔ 計画、仕様、ledger を読む ➔ `using-git-worktrees`（正しいワークスペースか確認）➔ 最初の未完了タスクから `executing-plans` または `subagent-driven-development` ➔ `verification-before-completion` | ledger が記憶：続ける前にベースラインのテストを再実行し、ledger に記録済みのタスクをやり直さない。 |

**バックエンドコード以外**

| レシピ | チェーン | 重要なルール |
| :--- | :--- | :--- |
| **フロントエンド / UI の変更 (Frontend / UI Change)** | `brainstorming`（状態、アクセシビリティ、レスポンシブ）➔ `using-git-worktrees` ➔ `test-driven-development`（ロジックとコンポーネントの挙動）➔ `verification-before-completion` ➔ `requesting-code-review` | 検証にはテストスイートだけでなく、アプリを実行して変更したフローを操作することを含める。 |
| **データ / ML / 分析 (Data / ML / Analytics)** | `brainstorming`（仮説、指標、データセット）➔ `test-driven-development`（小さなフィクスチャ上の変換）➔ `verification-before-completion` ➔ `requesting-code-review` | 固定のシードでエンドツーエンドに再実行し、数値を記録する。結果についての主張には再実行の出力が必要。 |
| **インフラ / 設定 (Infrastructure / Config)** | `brainstorming`（影響範囲、ロールバック）➔ `using-git-worktrees` ➔ `verification-before-completion`（dry-run または plan の出力）➔ `requesting-code-review` ➔ `finishing-a-development-branch` | 実環境への適用は、push やマージと同じくユーザーの明示的な判断。 |
| **セキュリティレビュー (Security Review)** | `security-review` （入口の洗い出し、スキャン、検証、確認範囲の明示） ➔ `systematic-debugging` + `test-driven-development` (確認済みの指摘ごとに) ➔ `verification-before-completion` | コードレビューであり、ペネトレーションテストではない。確認した範囲としていない範囲で締め、「安全」とは言わない。漏洩したシークレットは最初にローテーションする。 |
| **セキュリティ修正 (Security Fix)** | `systematic-debugging`（再現）➔ `test-driven-development`（欠陥で失敗するリグレッションテスト）➔ `verification-before-completion` ➔ `requesting-code-review` | 公開のコミットや PR の文面に詳細を書く前に、自分たちの開示プロセスに従う。 |
| **ドキュメント、調査、執筆 (Docs, Research, Writing)** | `brainstorming`（読者、範囲）➔ `writing-plans`（長いもの）➔ `verification-before-completion` ➔ `requesting-code-review` | テストコマンドがない：成果物を開き直し、依頼のすべての部分を確認する。 |
| **スキル作成 (Skill Authoring)** | `writing-skills` ➔ 現実的なシナリオでスキルをテスト ➔ `requesting-code-review` | スキルもコードと同様に扱う：先に失敗するシナリオがなければスキルを書かない。 |

---

### 失敗時のループ (Failure Loops)

図は順調なときの流れです。ゲートが失敗したら、無理に前へ進まず、それを直せる段階へ戻ります。

| 失敗したゲート | 戻る先 | ルール |
| :--- | :--- | :--- |
| 設計レビューまたは `builder-check` が抜けを見つけた | `brainstorming` | 設計仕様を修正し、チェックを再実行する。 |
| `plan-reviewer` が計画を却下した | `writing-plans` | 計画を修正して再レビューする。 |
| コードを変更する前に新しいテストが通った | `test-driven-development` | テストを直す。まず正しい理由で失敗しなければならない。 |
| タスクごとのレビューで問題が見つかった（`subagent-driven-development`） | 同じタスク | 修正ラウンドのあと範囲を絞った `sdd-re-review`。上限は 5 ラウンドで、上限に達したら未解決の指摘をそれぞれ裁定して ledger に記録する。 |
| 検証が失敗した | その変更を行ったステップ | 原因が不明なら `systematic-debugging` へ。完了を宣言してはならない。 |
| コードレビューにブロッキングの指摘がある | `receiving-code-review`、続いて修正 | 検証を再実行し、修正差分でレビューを再依頼する。 |
| `systematic-debugging` で修正が 3 回失敗した | `brainstorming` | 4 回目の修正を試さず、アーキテクチャを疑う。 |

---

### メタスキル：セッションフォレンジック (Session Forensics)

5 つのパイプラインの外にある **`diagnosing-superpowers`** は、ディスク上のトランスクリプトから過去のセッションで何がうまくいかなかったかを再構成します。ヒアリング、セッションの特定、証拠を引用した並行アナリストのレポート、そして任意で匿名化したバンドルや GitHub issue の下書きを出力します。セッションが計画を無視した、作業を繰り返した、説明のつかない結果を出した、というときに使います。MCP サーバーはスキルの内容を提供するだけで、トランスクリプトはエージェントが自分のツールで読むため、サーバーの境界を越えることはありません。

---

## 5. 計画駆動のスキルメタデータ (Plan-Driven Skill Metadata Schema)

`writing-plans` が生成する計画では、タスクごとに推奨スキルを指定します。

```markdown
### Task 1: トークン認証ミドルウェアの実装 (Token Authentication Middleware)

**Files:**
- Create: `src/auth/jwt.ts`
- Test: `tests/auth/jwt.test.ts`

**Recommended Skill:** `superpowers:test-driven-development` (or relevant skill)

**Checklist:**
- [ ] 1. 期限切れと不正な署名の失敗テストを書く (FAIL) — verify with: `npm test`
- [ ] 2. 最小限の署名検証を実装する (PASS) — verify with: `npm test`
- [ ] 3. 厳密な型安全性でリファクタリングする — verify with: `npx tsc --noEmit`
```

### コントローラーからサブエージェントへの派遣プロトコル
コントローラーエージェントがタスクのサブエージェントを派遣するとき：
1. コントローラーは計画のタスクに指定された `Recommended Skill` を読みます。
2. コントローラーは、そのスキルを `read_skill(skill_name)` で読み込むよう、サブエージェントに指示します（必要なセクションだけ読み込むには、先に `section: "outline"` を指定します）。
3. サブエージェントはそのスキルの厳格な方法論（たとえば Red-Green-Refactor）に従ってタスクを実行します。

---

## 6. ネイティブ MCP Prompts リファレンス

`superpowers-mcp` は、各 IDE（Cursor、Antigravity、VS Code、Devin Desktop）でそのまま使えるネイティブ MCP prompts を提供します。

| MCP Prompt | 引数 | 目的 |
| :--- | :--- | :--- |
| **`feature-pipeline`** | 必須 `feature_name`、任意 `requirements` | エンドツーエンドの機能開発を始める対話型ランチャー。 |
| **`structured-debug`** | `issue_description`, `failing_tests` | 体系的デバッグと、任意のマルチエージェント調査を始める対話型ランチャー。 |
| **`skill-composition`** | `scenario` | 機能、デバッグ、リファクタリング、レガシーの各タスクに合うスキル構成を動的に推奨します。シナリオの文は英語・中国語・日本語・韓国語・スペイン語・ポルトガル語で書けます。一致するものがない場合、prompt はその旨を示し、すべてのパイプラインを列挙します。 |
| **`session-start`** | - | Superpowers の基礎コンテキストとスキル呼び出しルールを注入します。 |
| **`sdd-implementer`** | `brief_file`, `task_name`, ... | SDD タスク実装サブエージェントの prompt テンプレート。 |
| **`sdd-task-reviewer`** | `brief_file`, `report_file`, `review_file`, ... | SDD のタスクごとの仕様・品質レビュアー prompt テンプレート。 |
| **`sdd-re-review`** | `brief_file`, `review_file`, `previous_findings`, ... | SDD の修正ラウンド用に範囲を絞った再レビュアー prompt テンプレート。 |
| **`builder-check`** | `design_file, domain` | 新鮮な目でのビルダーチェック prompt：ビルダーが承認済みの設計を読み、まだ質問が必要な点を挙げます。 |
| **`plan-reviewer`** | `plan_file`, `spec_file` | 敵対的な実装計画レビュアー prompt テンプレート。 |

---

## 7. 実践的な使い方 (Practical Usage Guide)

`superpowers-mcp` をインストールしたら、ネイティブ MCP prompt から始め、その指示に必要なスキルを読み込ませます。

### 方法 A: MCP Prompts メニュー（推奨）
MCP prompts に対応したクライアントで：
1. 設定した `superpowers` MCP サーバーが接続されていることを確認します。
2. **新機能の開発**：`feature-pipeline` を選び、`feature_name` と任意の `requirements` を入力します。
3. **トラブルシューティングとバグ修正**：`structured-debug` を選び、エラーログや失敗しているテスト名を貼り付けます。
4. **カスタム / アーキテクチャのタスク**：`skill-composition` を選び、状況に最適なパイプラインを AI に推奨させます。

クライアントによっては名前空間付きの slash command も提供されます。正確な構文は prompt ピッカーで確認してください。

### 方法 B: 自然言語でのフォールバック
エージェントに名前付きワークフローに従うよう頼むこともできますが、クライアントがネイティブ MCP prompt を取得する保証はありません。確実に使うには MCP Prompts メニューから選択してください。
- *「`feature-pipeline` に従って [機能名] を作ってください。」*
- *「次のエラーに `structured-debug` ワークフローを実行してください：[エラー / トレースを貼り付け]」*
- *「`docs/skill-compositions.ja.md` の Refactoring Pipeline を使って [モジュール] をリファクタリングしてください。」*

### 💬 対話の流れの例（ステップごと）：
```text
[あなた]: （`feature-pipeline` を選び、「クーポンコード決済システム」と入力）
[AI]: （`read_skill` で brainstorming を読み込む）「クーポンには有効期限がありますか？サイト全体のセールと併用できますか？」
[あなた]: 「期限があり、併用はできません。」
[AI]: （設計承認後に `writing-plans` を読み込む）「docs/superpowers/plans/... に計画を作成しました。ご確認ください。」
[あなた]: 「良さそうです。進めてください。」
[AI]: （Worktree ➔ SDD または inline 代替 ➔ TDD ➔ 検証 ➔ レビュー ➔ ブランチ完了の選択肢）
[AI]: 「すべてのタスクと全テストスイートが通りました。レビューもクリーンです。ブランチはマージ可能です！」
```
