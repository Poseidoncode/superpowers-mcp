# Superpowers MCP टूलपैक उपयोग मार्गदर्शिका

[English](README.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português (BR)](README.pt-BR.md) | [हिन्दी](README.hi.md)

[![संस्करण](https://img.shields.io/badge/version-7.1.2-blue.svg)](https://github.com/Poseidoncode/superpowers-mcp)
[![लाइसेंस](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

यह दस्तावेज़ Superpowers skills लाइब्रेरी और स्वायत्त वर्कफ़्लो सिस्टम को एक स्वतंत्र, उच्च-प्रदर्शन और सुरक्षित **Model Context Protocol (MCP)** सर्वर के रूप में पैकेज करने की जानकारी और उपयोग निर्देशों का सारांश है।

---

## 🚀 इंस्टॉल और उपयोग कैसे करें

### समर्थित वातावरण और प्लेटफ़ॉर्म

- **AI कोड एडिटर और IDE**: **Antigravity (AGY)**, **Cursor**, **VSCode** (GitHub Copilot), **VSCode Insiders** (GitHub Copilot), **Devin Desktop**, **Trae**, **Cline**, **Kilo Code**, **Qoder**, **Kiro**, **MiniMax Code Desktop** (मैन्युअल सेटअप), **Codex**।
- **AI डेस्कटॉप ऐप और एजेंट प्लेटफ़ॉर्म**: **Claude Desktop**, **Pi Desktop**, **QwenPaw**, **Hermes Desktop**, **Kimi Work**, **Goose**, **OpenClaw**।
- **लोकल और सेल्फ-होस्टेड AI प्लेटफ़ॉर्म**: **AnythingLLM**, **LibreChat**।

### उपलब्ध MCP क्षमताएँ

| प्रोटोकॉल सुविधा | आइटम / संख्या | विवरण |
| :--- | :--- | :--- |
| **Tools** | `list_skills`, `read_skill` | माँग पर हर skill के पूर्ण निर्देश और चेकलिस्ट खोजें, पढ़ें और लोड करें। |
| **Prompts** | 9 Native Prompts | `session-start`, `feature-pipeline`, `structured-debug`, `skill-composition`, `sdd-implementer`, `sdd-task-reviewer`, `sdd-re-review`, `builder-check`, `plan-reviewer` |
| **Resources** | 16 Skill URIs + 1 Guide | `skill://superpowers/<skill-name>` तथा `guide://superpowers/skill-compositions` |

### AI एजेंट से बातचीत (बुनियादी उपयोग)

इंस्टॉल या कॉन्फ़िगर होने के बाद आपका MCP क्लाइंट Superpowers के tools, prompts और resources खोज सकता है। MCP prompt उपयोगकर्ता द्वारा चलाए जाते हैं; अपने क्लाइंट के MCP Prompts मेनू से चुनें। इसके बाद skill लोड होना इस पर निर्भर करता है कि एजेंट चुने गए prompt का पालन करके `read_skill` कॉल करे।

**बुनियादी संवाद उदाहरण:**
- **इंजीनियरिंग अनुशासन शुरू करें:** "`session-start` prompt लगाएँ" (Superpowers नियम व संदर्भ इंजेक्ट करता है)
- **उपलब्ध skills खोजें:** "सभी superpowers skills की सूची दिखाओ"
- **एक skill लोड करें:** "`read_skill` से `brainstorming` skill लोड करो और आवश्यकताओं का विश्लेषण करने में मदद करो"

---

## ⚡ लक्षित वन-क्लिक सेटअप

बिना किसी छिपे हुए बैकग्राउंड बदलाव के Superpowers तुरंत शुरू करने के लिए हमारे **लक्षित, गोपनीयता-सम्मानजनक** वन-क्लिक सेटअप टूल का उपयोग करें।

> [!NOTE]
> **किसी भी डायरेक्टरी से चलाएँ**: आपको यह रिपॉज़िटरी क्लोन करने या किसी खास फ़ोल्डर में जाने की ज़रूरत नहीं है। आप अपने टर्मिनल में **किसी भी डायरेक्टरी** से सीधे ये कमांड चला सकते हैं। इंस्टॉलर आपके होम डायरेक्टरी (`~`) में ग्लोबल कॉन्फ़िग फ़ाइलों को स्वतः लक्षित करता है और सभी workspaces में Superpowers तुरंत सक्षम कर देता है।

ChatWise और Cherry Studio में मैन्युअल इम्पोर्ट आवश्यक है, [डेस्कटॉप इम्पोर्ट गाइड](docs/desktop-setup.md) देखें।

### 1. अपना AI एजेंट / एडिटर चुनें (लक्षित वन-लाइनर)

अपना क्लाइंट चुनें और टर्मिनल में संबंधित कमांड चलाएँ:

| प्लेटफ़ॉर्म / क्लाइंट | समर्थित OS | वन-क्लिक सेटअप कमांड | ग्लोबल कॉन्फ़िग स्थान |
| :--- | :--- | :--- | :--- |
| **LM Studio** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target lmstudio` | `~/.lmstudio/mcp.json` |
| **Roo Code (VS Code Desktop)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target roo` | `.../rooveterinaryinc.roo-cline/settings/mcp_settings.json` |
| **Antigravity (Google DeepMind)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target antigravity` | `~/.gemini/config/mcp_config.json` |
| **Pi Desktop / Pi Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target pi-desktop` | `~/.pi/agent/mcp.json` |
| **Cursor** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cursor` | `~/.cursor/mcp.json` |
| **GitHub Copilot (VS Code)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot` | `Code/User/mcp.json` *(VS Code `servers` स्कीमा)* |
| **GitHub Copilot (VS Code Insiders)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target copilot-insiders` | `Code - Insiders/User/mcp.json` *(VS Code `servers` स्कीमा)* |
| **Hermes Desktop / Agent** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target hermes` | `~/.hermes/config.yaml` *(Win: `%LOCALAPPDATA%\hermes`)* |
| **Kimi Work / Kimi Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kimi` | `~/.kimi-code/mcp.json` |
| **Claude Desktop** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target claude` | `Claude/claude_desktop_config.json` |
| **Devin Desktop (पूर्व Windsurf)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target devin` | `~/.config/devin/mcp_config.json` *(या `windsurf`)* |
| **QwenPaw (पर्सनल एजेंट वर्कस्टेशन)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qwenpaw` | `~/.qwenpaw/config.json` *(उपनाम: `copaw`)* |
| **Cline (VS Code / CLI)** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target cline` | `.../saoudrizwan.claude-dev/settings/cline_mcp_settings.json` |
| **Kilo Code** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kilo` | `~/.config/kilo/kilo.jsonc` *(नेटिव `mcp` स्कीमा)* |
| **Qoder** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target qoder` | `~/.qoder/settings.json` |
| **Kiro** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target kiro` | `~/.kiro/settings/mcp.json` |
| **Trae** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target trae` | `.../Trae/User/mcp.json` *(Trae CN समर्थित)* |
| **Codex** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target codex` | `~/.codex/config.toml` *(TOML `[mcp_servers]`)* |
| **OpenClaw** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target openclaw` | `~/.openclaw/openclaw.json` *(JSON5 `mcp.servers`)* |
| **Goose** | macOS / Windows / Linux | `npx -y superpowers-mcp setup --target goose` | `~/.config/goose/config.yaml` *(Win: `%APPDATA%\Block\goose\config\config.yaml`)* |

*(यदि Bun उपयोग करते हैं, तेज़ स्टार्टअप के लिए `--bun` जोड़ें, उदा. `npx -y superpowers-mcp setup --target cursor --bun`)*

---

### 2. Curl या PowerShell द्वारा सेटअप

- **macOS / Linux (स्पष्ट target के साथ Curl द्वारा):**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.sh | bash -s -- --target cursor
  ```

- **Windows (स्पष्ट target के साथ PowerShell द्वारा):**
  ```powershell
  & ([scriptblock]::Create((irm https://raw.githubusercontent.com/Poseidoncode/superpowers-mcp/main/scripts/install.ps1))) -Target cursor
  ```

> [!IMPORTANT]
> **सुरक्षा**: MCP सर्वर में एप्लिकेशन-स्तर प्रमाणीकरण नहीं है (स्थानीय stdio विश्वास मॉडल)। पाइप किए गए `curl`/`irm` इंस्टॉलर परिवर्तनशील `main` का अनुसरण करते हैं; रिपॉज़िटरी clone करके `./scripts/install.sh` / `.\scripts\install.ps1` चलाएँ, या release टैग पिन करें। कस्टम `SKILLS_PATH` निर्देशिकाएँ पूर्णतः विश्वसनीय agent निर्देश मानी जाती हैं। विवरण: [`SECURITY.md`](SECURITY.md).

#### उन्नत फ़्लैग:
- `--dry-run`: डिस्क पर लिखे बिना बदलावों का पूर्वावलोकन करें।
- `--remove`: लक्षित क्लाइंट से Superpowers कॉन्फ़िगरेशन सुरक्षित रूप से हटाएँ।
- `--backup`: संशोधन से पहले टाइमस्टैम्प वाला `.bak` बैकअप बनाएँ (डिफ़ॉल्ट: बंद, शून्य-प्रदूषण)।
- `--bun`: जेनरेट की गई कॉन्फ़िगरेशन में `npx` के बजाय `bunx` उपयोग करें।
- `--target <name>`: स्पष्ट लक्ष्य नाम (उपनाम समर्थित, उदा. `code`, `vscode`, `kimi-code`)।

---

## 🛠️ मैनुअल MCP कॉन्फ़िगरेशन

यदि आप मैनुअल कॉन्फ़िगर करना पसंद करते हैं, तो अपने IDE या MCP क्लाइंट (उदा. Cursor, Antigravity, VSCode, AnythingLLM आदि) में निम्न सेटिंग जोड़ें।

### विधि: NPX / BUNX (अनुशंसित)

यह सबसे आसान तरीका है क्योंकि यह पाथ समाधान स्वतः संभालता है।

#### Bun द्वारा (तेज़)
```json
{
  "superpowers": {
    "command": "bunx",
    "args": ["superpowers-mcp@7.1.2"]
  }
}
```

#### Node/NPM द्वारा
```json
{
  "superpowers": {
    "command": "npx",
    "args": ["-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

#### Windows (Node/NPM)

Windows पैकेज लॉन्चर command shim होते हैं; `setup --print-config` द्वारा बनाया गया `cmd.exe` wrapper इस्तेमाल करें।

```json
{
  "superpowers": {
    "command": "cmd.exe",
    "args": ["/d", "/s", "/c", "npx", "-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
  }
}
```

Bun के लिए `--print-config --bun` चलाएँ।

---

## 🔄 Skill संयोजन और वर्कफ़्लो पाइपलाइन

जटिल इंजीनियरिंग कार्यों के लिए इन **इंटरैक्टिव वर्कफ़्लो लॉन्चरों** का उपयोग करें। ये एजेंट-निर्देशित प्रक्रिया शुरू करते हैं और डिज़ाइन, योजना-समीक्षा और ब्रांच-समापन निर्णयों पर रुकते हैं; ये सर्वर-साइड या बिना निगरानी नहीं चलते। प्रकाशित [`Skill Compositions मार्गदर्शिका`](docs/skill-compositions.hi.md) देखें, जो MCP resource `guide://superpowers/skill-compositions` के रूप में भी उपलब्ध है।

### 1. नई सुविधा विकास पाइपलाइन
```
brainstorming ➔ writing-plans ➔ using-git-worktrees ➔ subagent-driven-development (TDD) ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **शुरू कैसे करें:** अपने क्लाइंट के MCP Prompts मेनू से `feature-pipeline` चुनें और `feature_name` तथा वैकल्पिक `requirements` दें।
- **वर्कफ़्लो:** आवश्यकताएँ स्पष्ट करें (Spec) ➔ डिज़ाइन अनुमोदन की प्रतीक्षा करें ➔ समीक्षायोग्य योजना बनाएँ ➔ योजना अनुमोदन की प्रतीक्षा करें ➔ worktree अलग करें ➔ SDD या इनलाइन फ़ॉलबैक और TDD से कार्यान्वयन करें ➔ सत्यापित करें ➔ समीक्षा करें ➔ पूछें कि ब्रांच कैसे समाप्त करें।
- **फ़ॉलबैक:** यदि होस्ट में मल्टी-एजेंट टूल नहीं हैं, तो वर्कफ़्लो subagents भेजने का दावा करने के बजाय `executing-plans` उपयोग करता है।

### 2. संरचित समस्या-निवारण पाइपलाइन
```
systematic-debugging ➔ using-git-worktrees ➔ dispatching-parallel-agents ➔ test-driven-development ➔ verification-before-completion ➔ requesting-code-review ➔ finishing-a-development-branch
```
- **शुरू कैसे करें:** अपने क्लाइंट के MCP Prompts मेनू से `structured-debug` चुनें और समस्या या असफल टेस्ट बताएँ।
- **वर्कफ़्लो:** मूल कारण परिकल्पनाएँ बनाएँ ➔ समानांतर एजेंटों के लिए worktrees अलग करें ➔ असफल पुनरुत्पादन टेस्ट लिखें ➔ लक्षित सुधार लागू करें ➔ शून्य रिग्रेशन की पुष्टि करें ➔ सुधार की समीक्षा करें ➔ ब्रांच समाप्त करें।

### 3. गतिशील वर्कफ़्लो मार्गदर्शिका
- **शुरू कैसे करें:** रीफ़ैक्टरिंग, माइग्रेशन या लेगेसी कोडबेस के लिए अनुशंसित वर्कफ़्लो पाने हेतु `skill-composition` चुनें। इन परिदृश्यों के लिए वर्तमान में कोई समर्पित लॉन्चर prompt नहीं है।
- **वर्कफ़्लो:** बड़े रीफ़ैक्टर, माइग्रेशन सुरक्षा-जाल या ऑनबोर्डिंग के लिए इष्टतम मल्टी-skill संयोजन गतिशील रूप से अनुशंसित करता है:
  - **बड़ा रीफ़ैक्टरिंग व माइग्रेशन:** `brainstorming` ➔ `writing-plans (skeleton-first)` ➔ `using-git-worktrees` ➔ `subagent-driven-development` ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch`
  - **लेगेसी कोडबेस सुरक्षा-जाल:** `brainstorming` ➔ `writing-plans` ➔ `test-driven-development (characterization)` ➔ `systematic-debugging` ➔ `verification-before-completion`
  - **Quick Fix (Pipeline 5):** `systematic-debugging` ➔ `test-driven-development` ➔ `verification-before-completion`, ज्ञात क्षेत्र में एक दोहराए जा सकने वाले बग के लिए; केवल स्पष्ट छोटे/त्वरित संकेत पर ही सुझाया जाता है।
  - **परिदृश्य रेसिपी:** hotfix, प्रदर्शन, रिव्यू फ़ीडबैक, spike, काम फिर शुरू करना, अपग्रेड, फ्रंटएंड, डेटा, इंफ्रास्ट्रक्चर, सुरक्षा सुधार, दस्तावेज़ और स्किल लेखन के लिए हल्के रूप। `guide://superpowers/skill-compositions/<section>` से केवल एक हिस्सा पढ़ें (सूची: `guide://superpowers/skill-compositions/index`)।


---

## 📋 समर्थित Skills अवलोकन (15 मुख्य Skills और परिदृश्य)

सही skill चुनने में मदद के लिए हमने सभी 16 skills को सॉफ़्टवेयर विकास जीवनचक्र (SDLC) में संरचित किया है, जिसमें मुख्य क्षमताएँ और समुदाय-अनुशंसित परिदृश्य समाहित हैं:

| # | SDLC चरण | Skill नाम | यह क्या करता है (उद्देश्य व मुख्य मूल्य) | अनुशंसित परिदृश्य |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **🚀 योजना व डिज़ाइन** | **`brainstorming`** | **आवश्यकता व आर्किटेक्चर डिज़ाइन**: कोडिंग से पहले विकल्पों और बाधाओं का पता लगाता है; डिज़ाइन Spec आउटपुट करता है; Visual Companion ब्राउज़र UI समीक्षा सहित। | किसी भी नई सुविधा या बड़े बदलाव से पहले; सीधे कोड में कूदने से रोकता है। |
| 2 | **🚀 योजना व डिज़ाइन** | **`writing-plans`** | **कार्यान्वयन योजना**: Spec को छोटे, परीक्षणयोग्य कार्यों में बाँटता है, अनुशंसित Skills और सटीक फ़ाइल संदर्भों सहित। | मल्टी-फ़ाइल रीफ़ैक्टर, जटिल माइग्रेशन या बड़े कार्यान्वयन से पहले। |
| 3 | **💻 कार्यान्वयन** | **`executing-plans`** | **सत्र में योजना निष्पादन**: वर्तमान सत्र में हर नियोजित कार्य चरण-दर-चरण चलाता है, फिर अंत में पूरे ब्रांच की एक समीक्षा करता है। | बिना subagents बनाए उसी सत्र में योजनाओं का बैच निष्पादन। |
| 4 | **💻 कार्यान्वयन** | **`subagent-driven-development`** | **Subagent-चालित विकास (SDD)**: प्रति कार्य ताज़ा, संदर्भ-पृथक subagents भेजता है, दोहरी प्रतिकूल समीक्षाओं सहित। | जटिल योजनाओं के लिए अनुशंसित निष्पादन मॉडल, संदर्भ प्रदूषण समाप्त करता है। |
| 5 | **💻 कार्यान्वयन** | **`test-driven-development`** | **टेस्ट-चालित विकास (TDD)**: सख्त Red ➔ Green ➔ Refactor चक्र लागू करता है, मज़बूत टेस्ट कवरेज सुनिश्चित करता है। | तार्किक रूप से चुनौतीपूर्ण सुविधाओं या महत्वपूर्ण एल्गोरिदम लागू करते समय। |
| 6 | **🔍 डिबगिंग** | **`systematic-debugging`** | **व्यवस्थित मूल-कारण डिबगिंग**: जटिल त्रुटियों को परीक्षणयोग्य परिकल्पनाओं में बाँटता है, सत्यापन प्रयोगों सहित। | किसी भी अप्रत्याशित त्रुटि, टेस्ट विफलता या रुक-रुक कर आने वाले बग पर। |
| 7 | **🛡️ गुणवत्ता व समीक्षा** | **`verification-before-completion`** | **साक्ष्य-आधारित सत्यापन**: पूर्ण टेस्ट सूट, linter और टाइप जाँच चलाना अनिवार्य करता है। | "हो गया" या "ठीक है" कहने से पहले; पूर्णता का ठोस प्रमाण देता है। |
| 8 | **🛡️ गुणवत्ता व समीक्षा** | **`requesting-code-review`** | **कोड समीक्षा प्रारंभ**: बहु-आयामी आर्किटेक्चर और गुणवत्ता समीक्षाओं के लिए diffs और रिपोर्ट पैकेज करता है। | ब्रांच मर्ज या कार्य अंतिम करने से पहले आर्किटेक्चर अखंडता सुनिश्चित करने हेतु। |
| 9 | **🛡️ गुणवत्ता व समीक्षा** | **`receiving-code-review`** | **समीक्षा प्रतिक्रिया प्रसंस्करण**: समीक्षा प्रतिक्रिया का व्यवस्थित मूल्यांकन करता है, सुधार लागू करता है और निर्णय दर्ज करता है। | समीक्षा निष्कर्षों को संदर्भ खोए बिना व्यवस्थित रूप से संबोधित करते समय। |
| 10 | **🛡️ गुणवत्ता व समीक्षा** | **`finishing-a-development-branch`** | **ब्रांच एकीकरण व सफ़ाई**: PR/merge प्रबंधित करता है, Git worktrees साफ़ करता है और अस्थायी ब्रांच हटाता है। | सभी सत्यापन पास होने के बाद सुविधा को मुख्य ब्रांच में साफ़-सुथरा एकीकृत करने हेतु। |
| 11 | **🌿 संस्करण नियंत्रण** | **`using-git-worktrees`** | **भौतिक Git पृथक्करण**: सुविधाओं या डिबगिंग के लिए पृथक worktree डायरेक्टरी बनाता है, रेस कंडीशन रोकता है। | समवर्ती कार्यों या समानांतर मल्टी-एजेंट जाँच पर काम करते समय। |
| 12 | **🤖 उन्नत एजेंट** | **`dispatching-parallel-agents`** | **समानांतर एजेंट ऑर्केस्ट्रेशन**: पृथक workspaces में समवर्ती subagents भेजकर कई परिकल्पनाओं की एक साथ जाँच करता है। | जब कई असफल टेस्ट हों या स्वतंत्र सिद्धांतों की समानांतर जाँच करनी हो। |
| 13 | **🤖 उन्नत एजेंट** | **`using-superpowers`** | **Superpowers आधार व अनुशासन**: अनिवार्य skill खोज, लोडिंग अनुशासन और प्राथमिकता नियम स्थापित करता है। | सत्र प्रारंभ में स्वतः लोड होकर सॉफ़्टवेयर इंजीनियरिंग मानक लागू करता है। |
| 14 | **🤖 उन्नत एजेंट** | **`writing-skills`** | **Skill लेखन व रखरखाव**: नई Superpowers skills बनाने, परीक्षण और पैकेजिंग का मार्गदर्शन करता है। | कस्टम skills बनाते या मौजूदा निर्देश बढ़ाते समय। |
| 15 | **🤖 उन्नत एजेंट** | **`diagnosing-superpowers`** | **सत्र फॉरेंसिक व मेंटेनर रिपोर्ट**: डिस्क पर ट्रांसक्रिप्ट से उद्धृत साक्ष्य सहित गड़बड़ी का पुनर्निर्माण करता है; स्क्रब किए गए बंडल और GitHub issue मसौदे तैयार करता है। | जब सत्र बिगड़ जाए और कारण का साक्ष्य चाहिए हो, या मेंटेनरों को बग रिपोर्ट देनी हो। |
| 16 | **🛡️ गुणवत्ता व समीक्षा** | **`security-review`** | **सुरक्षा समीक्षा**: प्रवेश बिंदुओं का नक्शा बनाती है, निर्भरता और secrets स्कैन (git इतिहास सहित) चलाती है, हर निष्कर्ष की पुष्टि करती है, और जाँच-दायरे के कथन के साथ समाप्त होती है। यह कोड समीक्षा है, पेनेट्रेशन टेस्ट नहीं। | ऑथेंटिकेशन, उपयोगकर्ता इनपुट या secrets संभालने वाला कोड भेजने से पहले; या किसी ऐप, API या फ्रंटएंड की सुरक्षा जाँच के लिए कहे जाने पर। |

## 🆕 हाल के अपडेट

### v7.1.2 (नवीनतम)

- **नए clone से सीधे setup**: `scripts/install.sh` / `install.ps1` में पहले से commit किया हुआ setup bundle शामिल है, इसलिए dev dependencies की ज़रूरत नहीं। बनाई गई client config `superpowers-mcp@7.1.2` पर pin होती है (npx के साथ `--prefer-offline`, या `--bun` से `bunx`); अपग्रेड के बाद pin आगे बढ़ाने के लिए setup दोबारा चलाएँ।
- **अधिक भरोसेमंद brainstorming companion**: डिफ़ॉल्ट रूप से प्रति प्रोजेक्ट एक सर्वर, atomic start lock, हटाई गई background प्रक्रियाओं को पकड़ने वाली liveness जाँच, idle timeout न बढ़ाने वाला प्रमाणित `/health` URL, और बहुत बड़ी स्क्रीन के लिए स्पष्ट लॉग।
- **Scenario routing सुधार**: कोरियाई `렉` और जापानी `ラグ` अब 디렉토리 या フラグ जैसे शब्दों के भीतर मेल नहीं खाते, और `stuck` / `hang` / `freeze` केवल तभी Performance Optimization पर जाते हैं जब कर्ता UI, app या server हो।
- **Skill cache**: 5 सेकंड का revalidation अंतराल केवल तब लागू होता है जब सभी skill डायरेक्टरी watch हो रही हों; 64 से अधिक skills होने पर यह 1 सेकंड रहता है।

### v7.1.1

- **Node 20 या उससे नया ज़रूरी है** (इंस्टॉलेशन के लिए असंगत बदलाव): Node 18 का सपोर्ट समाप्त हो चुका है, इसलिए `engines.node` अब `>=20` है। npm की engine जाँच Node 18 को अस्वीकार करती है; CI Node 20 और 22 पर चलता है।
- **upstream obra/superpowers v7.1.0 सिंक**: ज़्यादा सुरक्षित worktree निर्माण (`START_HEAD` जाँच, zsh में `PATH` को ओवरराइट करने वाली समस्या का सुधार), `main`/`master` पर ब्रांच गार्ड, कभी कमिट न हुई फ़ाइलें होने पर worktree क्लीनअप रुकना, `diagnosing-superpowers` के ड्राफ़्ट लिखने से पहले स्क्रब होना, और `review-package`/`task-done` में अब BASE/HEAD का commit के रूप में resolve होना ज़रूरी है।
- **`brainstorming` दोबारा लिखा गया (upstream v7.1.0)**: कम सवाल पूछता है (केवल तब जब जवाब से बनने वाली चीज़ बदले), पहले प्रोजेक्ट देखता है, और एक संदेश में समा जाने वाले बदलाव के लिए डिज़ाइन दस्तावेज़ और प्लान छोड़ देता है। **व्यवहार में बदलाव**: पहले की Planning-Handoff Review और तीन-रास्ते वाला राउटर हटा दिए गए हैं।
- **प्रति सत्र कम लागत**: `list_skills`/`read_skill` के विवरण छोटे किए गए, बड़े स्किल को पूरा पढ़ने पर अंत में `section="outline"` का संकेत जुड़ता है, और subagent-driven-development के प्रॉम्प्ट टेम्पलेट लगभग 15% छोटे हुए। पूरा फ़ीचर पाइपलाइन अब लगभग 89.2 हज़ार अक्षर (≈ 22.3 हज़ार टोकन) लोड करता है, जो 82.9 हज़ार से अधिक है क्योंकि upstream सिंक ने सामग्री जोड़ी।
- **तेज़ टेस्ट**: `npm test` अब सूट्स को समानांतर चलाता है (लोकल पर लगभग 50 सेकंड से लगभग 31 सेकंड; `--serial` और `--jobs N` से बदला जा सकता है), और एक नया टेस्ट तब फ़ेल होता है जब README बैज या `package-lock.json` का वर्शन `package.json` से मेल नहीं खाता।
- **संस्करण क्रमांकन**: `major.minor` उस upstream obra/superpowers रिलीज़ का अनुसरण करता है जिससे यह fork सिंक है; अंतिम संख्या इस fork का अपना रिलीज़ काउंटर है (7.1.1 = upstream v7.1.0 पर पहला रिलीज़)। 6.7.0 तक स्वतंत्र क्रमांकन था।
- दायरा और सीमाएँ जानने के लिए [SECURITY.md](SECURITY.md) देखें।

### v6.7.0

- **हर कार्य के लिए कम संदर्भ**: परोसे जाने वाले skills से Graphviz `dot` फ़्लोचार्ट (लगभग 13 KB) हटा दिए गए हैं। पूरा फ़ीचर पाइपलाइन अब लगभग 82.9 हज़ार वर्ण (लगभग 20.7 हज़ार टोकन) लोड करता है, जिसे नया टोकन-बजट टेस्ट जाँचता है।
- **skill का केवल एक हिस्सा लोड करें**: `read_skill` अब `section` पैरामीटर लेता है। `section: "outline"` से सेक्शन और उनके आकार देखें (brainstorming: लगभग 17 KB की जगह लगभग 1 KB), फिर केवल ज़रूरी सेक्शन माँगें।
- **«1% नियम» की जगह ट्रायाज**: `using-superpowers` में अब तीन स्तर हैं (सीधा उत्तर, एक skill, एक पाइपलाइन), इसलिए साधारण कार्यों में skills लोड नहीं होते।
- **6 भाषाओं में परिदृश्य रूटिंग**: `skill-composition` प्रॉम्प्ट अंग्रेज़ी, चीनी, जापानी, कोरियाई, स्पेनिश और पुर्तगाली परिदृश्य पहचानता है, और कोई मेल न होने पर अनुमान लगाने के बजाय यह बता देता है।
- **पाइपलाइन सूची का एक ही स्रोत**: प्रॉम्प्ट केवल रूट की गई पाइपलाइन को विस्तार से दिखाता है; `using-superpowers` अब श्रृंखलाएँ दोहराता नहीं।
- दायरे और सीमाओं के लिए [SECURITY.md](SECURITY.md) देखें।

### v6.6.0

- **नई skill `security-review`** (कुल 16 skills): अपने ऐप, API, फ्रंटएंड या डेव वातावरण में सुरक्षा समस्याओं की जाँच करती है। प्रवेश बिंदुओं का नक्शा बनाती है, उपलब्ध निर्भरता, secrets और git इतिहास स्कैन चलाती है, हर निष्कर्ष को पुष्ट या संदिग्ध चिह्नित करती है, और बताती है कि क्या जाँचा गया और क्या नहीं। यह कभी "सुरक्षित" नहीं कहती; यह कोड समीक्षा है, पेनेट्रेशन टेस्ट नहीं। Security Review परिदृश्य रेसिपी भी जुड़ी है।
- **नया Quick Fix पाइपलाइन और परिदृश्य रेसिपी**: `docs/skill-compositions.md` में Pipeline 5 (Quick Fix), कार्य के आकार के अनुसार चुनने की तालिका, विफलता पर लौटने वाले लूप और 12 परिदृश्य रेसिपी (hotfix, प्रदर्शन, रिव्यू फ़ीडबैक, spike, काम फिर शुरू करना, अपग्रेड, फ्रंटएंड, डेटा, इंफ्रास्ट्रक्चर, सुरक्षा सुधार, दस्तावेज़/शोध, स्किल लेखन) जोड़े गए हैं। `skill-composition` prompt इन्हें अपने आप सुझाता है।
- **गाइड का केवल एक हिस्सा पढ़ें**: `guide://superpowers/skill-compositions/index` 32 अनुभाग सूचीबद्ध करता है और `guide://superpowers/skill-compositions/<section>` लगभग 24 KB की पूरी गाइड की जगह केवल एक पाइपलाइन या रेसिपी लौटाता है।
- **तेज़ स्टार्टअप**: एक छोटा launcher Node का कंपाइल कैश चालू करता है और setup runner केवल `--setup` पर लोड होता है; मापन वाली मशीन पर स्टार्टअप लगभग 58.7 ms से 52.1 ms और RSS लगभग 68 MB से 64 MB हो गया।
- **Brainstorming विज़ुअल सर्वर**: कंटेंट डायरेक्टरी दोबारा बनने के बाद कंटेंट वॉचर अब भरोसेमंद ढंग से फिर से जुड़ जाता है।
- **सुरक्षा**: डेवलपमेंट डिपेंडेंसी `cross-spawn` 7.0.6 → 7.1.2 (GHSA-ghv9-86vm-4v8m)। नया कंपाइल कैश OS की अस्थायी डायरेक्टरी में रहता है; समझौते और उसे बंद करने का तरीका [SECURITY.md](SECURITY.md) में देखें।
- सत्यापन: `npm run build` सफल; `npm test` हरा — **18/25** सुइट (`pwsh` के बिना **7** PowerShell सुइट छोड़े गए)। दायरा और ज्ञात सीमाएँ [SECURITY.md](SECURITY.md) में देखें।

### v6.5.1

- **`setup` अब गैर-सामान्य कॉन्फ़िग फ़ाइल पर नहीं अटकता**: क्लाइंट कॉन्फ़िग पथ FIFO होने पर सिंक्रोनस रीड अनिश्चित काल तक रुक जाता था; अब फ़ाइल नॉन-ब्लॉकिंग मोड में खुलती है, सामान्य फ़ाइल होने की पुष्टि होती है और 5 MiB सीमा के साथ पढ़ी जाती है।
- **101वें के बाद के `read_skill` संदर्भ दस्तावेज़ अब पढ़े जा सकते हैं**: 100 की सीमा केवल सूची पर लागू होती है; पढ़ते समय फ़ाइल नाम सत्यापित होता है और जाँचा जाता है कि वह स्किल की `references/` डायरेक्टरी में सामान्य फ़ाइल है।
- **अधिक मज़बूत स्किल स्कैन**: अस्थायी रीड विफलता अब फ़ाइलें बदलने तक स्किल को गायब नहीं रखती (अधूरे स्कैन दोबारा चलते हैं), और 20 MiB कंटेंट-कैश बजट स्कैन के दौरान ही लागू होता है।
- **ब्रेनस्टॉर्मिंग मार्गदर्शन**: अपस्ट्रीम v7.0.2 का मार्गदर्शन चुनिंदा रूप से अपनाया गया (केवल ज़रूरी प्रश्न पूछें, छोटे प्रक्रिया-बिंदु स्पष्ट रूप से तय करें, ट्रेड-ऑफ़ समझाएँ); तीन पथ और अनुमोदन गेट अपरिवर्तित हैं।
- सत्यापन: `npm run build` सफल; `npm test` हरा — **18/25** सुइट (`pwsh` के बिना **7** PowerShell सुइट छोड़े गए)। दायरा और ज्ञात सीमाएँ [SECURITY.md](SECURITY.md) में देखें।

### v6.5.0

- **`read_skill` अब किसी स्किल के संदर्भ दस्तावेज़ लोड कर सकता है**: नया वैकल्पिक आर्ग्युमेंट `reference` (जैसे `read_skill("subagent-driven-development", reference="fix-loop")`); जिन स्किल्स में `references/` है, उनकी सामग्री के अंत में अब सूची जुड़ती है, ताकि केवल MCP से जुड़े क्लाइंट (बिना फ़ाइल-सिस्टम एक्सेस) भी `SKILL.md` जिस विवरण की ओर इशारा करता है वहाँ पहुँच सकें। केवल उसी स्किल की `references/` डायरेक्टरी में सूचीबद्ध `*.md` फ़ाइलें ही पढ़ी जा सकती हैं — क्लाइंट इनपुट से कोई पाथ नहीं बनाया जाता, सिमलिंक छोड़ दिए जाते हैं, और त्रुटियों में फ़ाइल-सिस्टम पाथ कभी शामिल नहीं होते (`tests/mcp_coverage_test.js`)।
- **अपस्ट्रीम सिंक (obra/superpowers v7.0.0 → v7.0.2)**: हर `SKILL.md` अब Claude Code की कंपैक्शन के बाद दोबारा जोड़ी जाने वाली 20,000 अक्षरों की सीमा के भीतर है — `subagent-driven-development` (42.8 KB → 19.9 KB), `executing-plans` (24 KB → 19.7 KB) और `brainstorming` (23.8 KB → 19.7 KB) ने परिस्थिति-विशेष विवरण `references/` में भेजे, और नया `tests/skill-size/test-skill-size.sh` सीमा लागू करता है। `writing-skills` को `references/` के अंतर्गत पुनर्गठित किया गया (नए `bulletproofing`, `discovery`, `flowcharts`)। अपस्ट्रीम 7.0.x की brainstorming पुनर्लेखन जानबूझकर नहीं अपनाई गई।
- **YAML सेटअप सुधार**: जिस Hermes/Goose कॉन्फ़िग में `args:` सूची PyYAML शैली (`- item`, `args:` के समान इंडेंट पर) में है, उस पर setup दोबारा चलाने से पुराने आइटम बचे रह जाते थे (अमान्य YAML); अब वे कुंजी के साथ हट जाते हैं (`tests/setup_test.js`)।
- सत्यापन: `npm run build` सफल; `npm test` हरा — **17/24** सूट (**7** PowerShell सूट `pwsh` न होने से छोड़े गए)।

### v6.4.10

- **सेटअप `--remove` अब पूर्ण है** (CWE-459): TOML सभी प्रबंधित `[[mcp_servers.superpowers]]` ऐरे टेबल और उनकी उप-तालिकाएँ हटाता है, JSON सभी समतुल्य रूट प्रविष्टियाँ हटाता है, और YAML भरे हुए flow map प्रविष्टियाँ हटाता है तथा किसी अन्य पैरेंट के अंतर्गत नेस्टेड `mcp_servers:` को अछूता छोड़ता है (`tests/setup_test.js` अब **100/100**)।
- **`SKILLS_PATH` स्वामित्व जाँच** (CWE-22 / CWE-668): POSIX पर रूट एक मौजूदा डायरेक्टरी होनी चाहिए, जो वर्तमान उपयोगकर्ता की हो और जिस पर group/other के लिए लिखने की अनुमति न हो। **व्यवहार परिवर्तन:** Linux का `/tmp` (`SKILLS_PATH=$(mktemp -d)` सहित) अस्वीकार हो जाता है और बंडल्ड स्किल्स पर लौट आता है — होम के अंतर्गत कोई डायरेक्टरी उपयोग करें। macOS के `/private/var/folders` रूट अब भी काम करते हैं।
- **अविश्वसनीय इनपुट पर सीमा**: 256 अक्षरों से लंबे `skill_name` और `skill://` URI अस्वीकार किए जाते हैं, और त्रुटि संदेश व `stderr` में दोहराया गया इनपुट 80 अक्षरों तक काट दिया जाता है, जिससे कई मेगाबाइट के नामों से होने वाला रिस्पॉन्स एम्प्लिफिकेशन रुकता है (`tests/mcp_coverage_test.js`)।
- **कम मेमोरी और ब्लॉकिंग**: brainstorm WebSocket अब खंडित फ्रेम के हर चंक पर बफ़र को दोबारा कॉपी नहीं करता, कंटेंट कैश बजट हर बॉडी को दोबारा नापने की बजाय stat स्नैपशॉट के आकार का उपयोग करता है, और `sdd-task-reviewer` / `sdd-re-review` की रिव्यू फ़ाइल तुलना अब इवेंट लूप को ब्लॉक नहीं करती।
- **रिपॉज़िटरी ऑटोमेशन**: `.github/` में Dependabot (npm + GitHub Actions) और CI वर्कफ़्लो जोड़े गए हैं।
- सत्यापन: `npm run build` सफल; `npm test` सब हरा — **16/23** सूट (`pwsh` न होने से **7** PowerShell सूट छोड़े गए)।

### v6.4.9

- **CodeQL उपाय (`list_skills` + YAML setup)**: `escapeListMarkdown` सभी ASCII विराम चिह्नों को escape करके लाइन ब्रेक समेटता है, ताकि अविश्वसनीय skill विवरण `list_skills` आउटपुट में Markdown या कच्चा HTML न घुसा सकें (`tests/client_truncation_test.js`)। YAML नेस्टेड-की पहचान रैखिक `isBareYamlMappingKey()` से, बैकट्रैकिंग वाले `/:\s*(?:#.*)?$/` regex की जगह (CodeQL alert #11; `tests/setup_test.js` में पिन)।
- **macOS setup allowed-root जाँच**: `safeWriteConfig` अब सबसे गहरे मौजूदा पैरेंट के ज़रिए कॉन्फ़िग पथ हल करता है, ताकि `/var/folders/...` और `/private/var/folders/...` allowed-root में समान माने जाएँ। macOS पर उपयोगकर्ता temp के नीचे वन-क्लिक सेटअप में गलत `Refusing to write configuration outside allowed roots` ठीक (`tests/setup_test.js` **97/97**).
- सत्यापन: `npm run build` पास; `npm test` हरा — **16/23** सुइट (`pwsh` के बिना PowerShell **7** स्किप).

### v6.4.8

- **MCP क्लाइंट प्रतिक्रिया सीमा**: `read_skill`, `list_skills`, स्किल resources और compositions guide के इनलाइन बॉडी **20 KB** पर सीमित, ताकि एक विशाल `SKILL.md` एजेंट संदर्भ न खत्म करे (`tests/client_truncation_test.js`).
- **स्किल रूट बदलाव पहचान** (`EROOTCHANGED`): स्टार्टअप पर स्किल डायरेक्टरी inode ट्रैक; MCP सर्वर रीस्टार्ट के बिना `SKILLS_PATH` बदलने पर हॉट-पाथ लिस्ट/रीड fail-closed और रीस्टार्ट संकेत (edge-cases Test 15).
- **क्लाइंट-फेसिंग त्रुटि स्वच्छता**: `read_skill`, प्रॉम्प्ट टेम्पलेट और compositions guide सामान्य MCP त्रुटि लौटाते हैं; फ़ाइलसिस्टम पथ केवल `stderr` पर (mcp_coverage Test 3c).
- **विश्वास मॉडल और सप्लाई चेन**: [SECURITY.md](SECURITY.md) threat model, README इंस्टॉल कॉलआउट, सर्वर स्टार्ट पर stderr विश्वास सूचनाएँ, पाइप/registry इंस्टॉल चेतावनियाँ।
- **स्किल कैश सुधार**: `forceReload` रीस्कैन से पहले बॉडी कैश हटाता है, डायरेक्टरी फ़िंगरप्रिंट बनाए रखता है; कैश बजट UTF-8 बाइट लंबाई पर।
- **ज़्यादा सुरक्षित और portable SDD helpers**: Git worktree के बाहर local helpers fail closed होते हैं, paths को चल रहे worktree के आधार पर resolve करते हैं, और जहाँ समर्थित हो वहाँ `-C DIR` से दूसरा checkout चुना जा सकता है। Base दर्ज करने वाले helpers के लिए resolvable Git `HEAD` ज़रूरी है (पहले initial commit करें)। PowerShell variants समर्थित बने रहते हैं।
- **ज़्यादा विश्वसनीय task brief**: task ID में अक्षर-अंक वाले segments और dot-separated हिस्से हो सकते हैं (कम-से-कम एक अंक आवश्यक); brief को काट सकने वाली unclosed code fence मिलने पर extraction fail closed होता है।
- **साफ़ skill packaging**: systematic-debugging pressure fixtures और उनका creation log `tests/` में ले जाए गए; structural regression check उन्हें installed skills में शामिल होने से रोकता है।
- **बेहतर issue reports**: `diagnosing-superpowers` filer context और मानव-लिखित summary मांगता है, placeholder summary अस्वीकार करता है, और upstream के मौजूदा `bug_report.md` template का उपयोग करता है।
- स्थानीय सत्यापन: `npm run build` पास हुआ। `npm test` पूरी तरह पास नहीं हुआ: 23 में से 15 suites पास हुईं, `pwsh` उपलब्ध न होने से 7 PowerShell suites skip हुईं, और `tests/setup_test.js` में 3 failures थे (69 tests पास हुए)। असफल मामलों के लिए [CHANGELOG.md](CHANGELOG.md) देखें; इस परीक्षण में पूरी suite पास नहीं हुई।

### v6.4.7

- **पूर्ण प्रोजेक्ट सुरक्षा स्कैन (2026-10-09)**: `src/*.ts`, brainstorming companion सर्वर, `scripts/`, `esbuild.js`, npm पैकेजिंग व लॉकफ़ाइल अखंडता, रहस्य/अनुमति स्वच्छता, और हर स्वचालित सूट। आधार नियंत्रण पुनः सत्यापित और स्वच्छ — शिप किए गए स्रोत में `eval` / `new Function` / `innerHTML` / `document.write` / `shell: true` 0, `child_process` केवल argv द्वारा, 0 हार्डकोडेड रहस्य, 0 world-writable ट्रैक की गई फ़ाइलें (विवरण [SECURITY.md](SECURITY.md) में)।
- **`--remove` सफलता की सूचना दे सकता था जबकि एक सक्रिय MCP प्रविष्टि बची रहती थी** (CWE-459, निष्पादन द्वारा पुनरुत्पादित): TOML अंतिम `[[mcp_servers.superpowers]]` array table को छोड़कर बाकी सभी रखता है और `[[mcp_servers.superpowers.env]]` को अनाथ कर देता है; JSON केवल पहली root key को साफ़ करता है जिसमें `superpowers` प्रविष्टि हो; भरे हुए flow map `superpowers: {…}` पर YAML हटाना no-op रहता है। इसलिए कॉलर-चयनित `command` सफलता की सूचना देने वाली अनइंस्टॉल के बाद भी स्वतः लॉन्च होता रह सकता है।
- **YAML `--remove` किसी अन्य पैरेंट का `superpowers` ब्लॉक मिटा सकता था** (CWE-459): नया root-स्तरीय रक्षक खाली-मैप पुनः लेखन को तो कवर करता है पर प्रविष्टि हटाने को नहीं, इसलिए किसी भिन्न top-level key के अधीन नेस्टेड `mcp_servers:` अपना `superpowers` सबट्री खो देता था — `env` जैसे user keys सहित।
- **`SKILLS_PATH` निहितता blocklist पर आधारित है, allowlist पर नहीं** (CWE-22, पहले से मौजूद): `~/.ssh`, `~/.config/gh` और `/Users/Shared` स्वीकृत होते हैं क्योंकि वे मौजूद हैं, जबकि `~/.aws` केवल गैर-अस्तित्व के कारण अस्वीकृत होता है। **Linux** पर दस्तावेज़बद्ध `SKILLS_PATH=$(mktemp -d)` प्रवाह world-writable `/tmp` पर पहुंचता है, इसलिए साझा होस्ट पर एक स्थानीय उपयोगकर्ता ऐसी skill सामग्री रोप सकता है जिसे एजेंट फिर विश्वसनीय निर्देश मानता है।
- **`[MODEL]` अब `sdd-task-reviewer` / `sdd-re-review` के लिए गिराया नहीं जाता** (इसी स्कैन में मिला, यहाँ ठीक किया गया): दोनों टेम्पलेट उस स्लॉट को `model: [MODEL — REQUIRED: …]` इस तरह लिखते थे कि उसमें कोई शाब्दिक टोकन न था, इसलिए कॉलर का `model` मान रेंडर किए गए प्रॉम्प्ट में **zero** बार पहुंचता था और नया डायग्नोस्टिक उसे नहीं देख सका। अब दोनों `model: [MODEL]` के साथ एक `#` टिप्पणी लगाते हैं, जो `implementer-prompt.md` से मेल खाती है, और दो अभिकथन — बिना उसके विफल, उसके साथ सफल — इसे बाँधे हुए हैं।
- **CodeQL `js/polynomial-redos` #9/#10 बंद — YAML प्रबंधित प्रविष्टि मैचर द्विघात था** (निष्पादन द्वारा पुनरुत्पादित): `managedEntryPattern` में एक वैकल्पिक `{…}` समूह दो `\s*` के बीच रखा गया था, इसलिए उस पंक्ति में जिसे पैटर्न पूरा नहीं कर सकता था, इंजन उस whitespace रन की हर विभाजना पर पुनः प्रयास करता था। किसी विशेष payload की आवश्यकता नहीं — `superpowers:` + लंबा whitespace रन + **एक अनावश्यक वर्ण** एक सामान्य त्रुटिपूर्ण कॉन्फ़िगरेशन पंक्ति ही है, और 200 KB की एक पंक्ति एक ही मिलान में **18.3 s** लेती थी, जिससे `setup` अवरुद्ध हो जाता था। इसे एक-पास स्कैनर `managedEntryIndent()` से बदल दिया गया: **18.3 s → 0.08 ms**। स्वीकृत पंक्तियों का सेट प्रमाणित रूप से अपरिवर्तित है (हटाए गए regex के विरुद्ध **300 030** पंक्तियों का differential fuzz **0** बेमेल देता है), तीनों सह-पैटर्न रैखिक मापे गए और वैसे ही छोड़े गए हैं, और `tests/setup_test.js` में दो नए मामले समय और स्वीकृति के सटीक सेट—दोनों को पिन करते हैं (कमज़ोर संस्करण पर विफल, सुधरे संस्करण पर सफल, सत्यापित)।
- **पैकेजिंग कठोरता के लक्ष्य**: `npm pack` पुनर्निर्माण नहीं करता (`prepublishOnly` केवल publish-हेतु है और `out/` gitignored है, इसलिए पैक किया गया टारबॉल डिस्क पर मौजूद `out/*.js` बिना समीक्षा के शिप करता है — बिल्ड को `prepack` में होना चाहिए); और `files: ["scripts"]` इंस्टॉलर शिप करता है, जो सह-स्थित `setup.js` को प्राथमिकता देता है।
- सत्यापन: `npm test` हरा **10/10 सूट**, PowerShell सूट **128/128**, `npx tsc --noEmit` स्वच्छ, `npm run build` ठीक, `npm audit` **0** कमज़ोरियाँ, `npm run drift` 0 (रिग्रेशन फ़्लोर पुनः मापा गया **398 अभिकथन**: Node.js 238 + Bash 32 + PowerShell 128)।

### v6.4.6

- **पूर्ण सुरक्षा स्कैन (2026-10-06)**: `src/*.ts`, brainstorming companion सर्वर, `scripts/` और बिल्ड पाइपलाइन में कोई नई खोज नहीं — वितरित कोड में `eval` / `new Function` / `innerHTML` / `shell: true` 0, चाइल्ड प्रोसेस केवल argv द्वारा, `crypto.randomBytes` अस्थायी nonce, 0 हार्डकोडेड रहस्य, 0 world-writable फ़ाइलें (विवरण [SECURITY.md](SECURITY.md) में)।
- **निर्भरता परामर्श ठीक (`npm audit` 2 → 0)**: GHSA-6qxp-vccf-f47h (उच्च, MCP SDK OAuth क्रेडेंशियल लीक) `@modelcontextprotocol/sdk` को `^1.32.1` पर बढ़ाकर ठीक; GHSA-jqcg-44mw-7w3h (गंभीर, `express` के माध्यम से `proxy-addr` IP स्पूफिंग) नए `overrides.proxy-addr ^2.0.8` फ्लोर से ठीक। दोनों केवल बिल्ड-समय में हैं और stdio-only पैकेज से अप्राप्य।
- **v6.4.5 के बाद के स्रोत सुधार दर्ज**: brainstorming फ्रेम इंजेक्शन function replacer से शाब्दिक `$` टोकन सुरक्षित रखता है; single-flight स्किल स्कैन, उद्धृत YAML रूट-कुंजी प्रबंधन (खाली-मैप उत्सर्जन व CRLF संरक्षण सहित), और placeholder-key प्रॉम्प्ट संलग्न रक्षक।
- सत्यापन: `npm test` हरा (आधार **409 अभिकथन**: setup 78/78, edge-cases 12/12, brainstorming 35/35, prompts 18/18), `tsc` स्वच्छ, `npm audit` 0 कमज़ोरियाँ।

### v6.4.5

- **अपस्ट्रीम `obra/superpowers@8ca22db` (v6.4.2, 2026-09-25, PR #2384 "leaner plans") के साथ सिंक**: `writing-plans` अब कोड की प्रतिलिपि के बजाय उन निर्णयों को दर्ज करता है जिन्हें लागू करने वाले को चाहिए (हस्ताक्षर, टेस्ट असर्टन, spec मान) — स्पष्ट `Spec:` पथ वाला नया spec-केंद्रित प्लान हेडर, नया `## What a Step Contains` चरण टेम्पलेट, `## Bite-Sized Task Granularity` से `## Step Granularity` नाम परिवर्तन, और सात-जाँच वाला `## Self-Review`।
- **फोर्क सामग्री मर्ज में सुरक्षित**: फोर्क-केवल `## Two Plan Shapes` अनुभाग और `skeleton-first-plans.md` अक्षुण्ण रहते हैं; `plan-document-reviewer-prompt.md` फोर्क में रहता है क्योंकि `src/server.ts` उसे `plan-reviewer` MCP प्रॉम्प्ट के रूप में रेंडर करता है।
- **drift baseline `8ca22db` पर फिर से दर्ज** (74/74 अपस्ट्रीम स्किल फ़ाइलें, `npm run drift` साफ़); `tests/upstream_sync_test.js` में नया रिग्रेशन `Test 19 (v6.4.2)`।
- **दस्तावेज़ी और स्कैन स्वच्छता**: इस README की स्किल सारणी और `docs/skill-compositions.*` उदाहरण वर्तमान `writing-plans` टेम्पलेट से मेल खाते हैं (हटाए गए "फ़ाइल अनुबंध" के बजाय सटीक फ़ाइल संदर्भ); `npm run drift` अब OS फ़ाइलों (`.DS_Store`) को फोर्क-केवल नहीं गिनता।

### v6.4.4

- **CodeQL सुधार व सुरक्षा पैच (2026-09-28)**:
  - कोड स्कैनिंग अब **0 खुले / 7 ठीक**: v6.4.3 के विरुद्ध रिपोर्ट किए गए `src/setup-runner.ts` के 3 अलर्ट बंद (विवरण [SECURITY.md](SECURITY.md) में)।
  - **TOML ReDoS सुधार**: उद्धृत-तालिका पहचान regex को रैखिक स्कैनर से बदला — दुर्भावनापूर्ण कॉन्फ़िग पंक्तियों पर अब बहुपदीय backtracking नहीं; fail-closed व्यवहार अपरिवर्तित।
  - **प्रोटोटाइप-प्रदूषण रक्षा**: नेस्टेड JSON `serverPath` (`openclaw` टारगेट द्वारा प्रयुक्त) लिखने से पहले `__proto__` / `constructor` / `prototype` व गैर-पहचानकर्ता keys अस्वीकार करता है।
  - वैध कॉन्फ़िग हेतु कोई व्यवहार बदलाव नहीं; सत्यापन: `npm test` हरा (आधार **389/389**), `tsc` स्वच्छ, `npm audit` 0 कमज़ोरियाँ।

### v6.4.3

- **Codex टारगेट व डॉक्स सफ़ाई (2026-09-28)**:
  - नया `codex` वन-क्लिक टारगेट: `setup --target codex`, `~/.codex/config.toml` (`[mcp_servers.superpowers]`) में लिखता है; शून्य-निर्भरता TOML मर्ज, `--dry-run` / `--backup` / `--bun` / `--remove` समर्थित।
  - नए `openclaw` / `goose` टारगेट: पहला `~/.openclaw/openclaw.json` (`mcp.servers`) में लिखता है; दूसरा goose के `config.yaml` के `extensions` ब्लॉक में (उपयोगकर्ता के `enabled`/`timeout`/`envs` सुरक्षित)।
  - सेटअप से अतिरिक्त पारदर्शिता TIP हटाया गया (शीर्षक की पुनरावृत्ति); सुरक्षा विवरण Advanced Flags व SECURITY.md में हैं।
  - `docs/desktop-setup.md` अब ChatWise व Cherry Studio हेतु अंग्रेज़ी इम्पोर्ट गाइड है (`setup --print-config`); LM Studio / Roo Code वन-क्लिक तालिका में हैं। पुराना "अप्रकाशित" नोट हटाया गया (`lmstudio`, `roo`, `--print-config` v6.3.9 में जारी)।
  - 7-भाषा README नेविगेशन (नए ES / PT-BR / HI README), ES / PT-BR / HI skill-composition गाइड व CJK बोल्ड-सीमांकक सुधार जारी।
  - MiniMax Code Desktop (मैन्युअल सेटअप) अंकित है (पथ असत्यापित)।
  - सत्यापन: `npm test` हरा, आधार अब 389/389 (+17 setup-target केस), `npm audit` 0 कमज़ोरियाँ।

### v6.4.2

- **v6.4.2 सुरक्षा ऑडिट व कोड समीक्षा (2026-09-24)**: MCP सर्वर, सेटअप स्क्रिप्ट, बिल्ड पाइपलाइन और टेस्ट हार्नेस में ऑडिट निष्कर्ष बंद किए गए (विवरण [SECURITY.md](SECURITY.md) में)।
  - **Traversal व त्रुटि स्वच्छता**: skill नाम allowlist सत्यापन से *पहले* डिकोड किए जाते हैं, इसलिए डबल-एन्कोडेड `..%2f` / `%2e%2e` पेलोड `InvalidParams` से अस्वीकृत होते हैं; अज्ञात tools और prompts अब `MethodNotFound` के बजाय कार्रवाईयोग्य `InvalidParams` त्रुटियाँ लौटाते हैं।
  - **TOCTOU व विनाशकारी-पाथ रक्षा**: symlink जाँच के बाद canonical path पुनः सत्यापित होते हैं, कैश सफ़ाई कॉपी मैनिफ़ेस्ट से नियंत्रित होती है (fork-विशिष्ट skills कभी हटाए नहीं जा सकते), और drift/coverage रिकॉर्ड temp फ़ाइल + rename द्वारा परमाणु रूप से लिखे जाते हैं।
  - **रेस-मुक्त बिल्ड व सॉफ्ट-फ़ेल sync**: `out/setup.js` बिल्ड एक्सक्लूसिव लॉक के साथ mtime ताज़गी पुनः-जाँच लेता है, watch-मोड आउटपुट executable chmod पाता है, और गुम upstream स्रोत झूठा drift उठाने के बजाय साफ़-सुथरे समाप्त होते हैं।
  - **ईमानदार टेस्ट हार्नेस**: ref'd watchdog तथा सर्वर `exit`/`close` हैंडलर मौन hangs समाप्त करते हैं, drift टेस्ट नेटवर्क गार्ड के पीछे चलते हैं, और सीमित-विशेषाधिकार skips अब पास नहीं गिने जाते — रिग्रेशन आधार **365/365** assertions पर बना है।

### v6.4.1

- **Upstream Sync obra/superpowers v6.4.1 तक**:
  - **नेटिव इनलाइन योजना निष्पादन**: पुनर्लिखित `executing-plans` नए `task-start` / `task-done` सहायकों से पूरी योजना चलाता है, फिर एक बार पूरे ब्रांच की समीक्षा — बीच में कोई check-in नहीं।
  - **नई skill: `diagnosing-superpowers`**: डिस्क पर ट्रांसक्रिप्ट से उद्धृत साक्ष्य सहित सत्र फॉरेंसिक, तथा स्क्रब किए गए बंडल और GitHub issue मसौदे (कुल 15 skills)।
  - **समीक्षा व्यवहार**: अनिर्दिष्ट व्यवहार को उचित-उपयोगकर्ता अपेक्षा से आँकें, `Declined to judge` सूची, `BASE_SHA` हेतु `git merge-base origin/main HEAD`।
  - **योजना समीक्षा फ़ोकस**: नया टेम्पलेट अनुभाग और स्व-समीक्षा आइटम, जो spec-निहित edge cases को स्वामी कार्यों से जोड़ते हैं।
  - **नए हार्नेस संदर्भ**: Muse और Claude Code टूल मैपिंग; Devin/OpenCode संदर्भ बनाए रखे गए।
  - स्क्रिप्ट अपने इंटरप्रेटर (`bash` / `node`) से आहूत होते हैं ताकि मार्केटप्लेस पैकेजिंग उन्हें तोड़ न सके।
- **Windows समता व रिग्रेशन आधार**:
  - नए `task-start.ps1` / `task-done.ps1` पोर्ट, sh/ps1 सममिति टेस्ट सूट सहित।
  - सभी अपनाए गए-PR स्थायित्व सामग्री बरकरार (Discoveries बही, समीक्षा-फ़ाइल अनुबंध, greenfield स्क्रिप्ट, remote-सुरक्षा); drift आधार शून्य drift के साथ पुनः दर्ज।
- **व्यापक सुरक्षा ऑडिट व स्वचालित रिग्रेशन आधार** ([`SECURITY.md`](SECURITY.md)):
  - **365 स्वचालित टेस्ट assertions** (Node.js 170, Bash 67, PowerShell 128) में 100% सत्यापित, 0 भेद्यता, 0 hardcoded secrets।
  - इनलाइन `task-done` ऑपरेटर-चुने टेस्ट argv के रूप में चलाता है (`"$@"` / `& $exe @rest`), शेल के रूप में नहीं; बही पाठ केवल प्रदर्शन हेतु।
  - `diagnosing-superpowers` केवल स्थानीय-पठन और निर्यात-नियंत्रित है; redaction सर्वोत्तम-प्रयास है — साझा करने से पहले हर फ़ाइल समीक्षा करें।
  - विलंबित-निष्कर्ष निर्यात में अब समापन-पंक्ति parked गणना से मिलाए बिना `Final: minor (deferred):` शामिल है।
  - स्थानीय Devin कॉन्फ़िग (`.devin/`) gitignored है।

### v6.3.10

- **यूनिवर्सल सेटअप कुंजी संघर्ष समाधान व हानिरहित फ़ील्ड संरक्षण**:
  - मान्य सर्वर कुंजियों (`servers`, `mcp`, `mcpServers`) में मौजूदा घोषणाएँ स्वतः खोजता है, जिससे डुप्लिकेट परस्पर-विरोधी कॉन्फ़िगरेशन रुकते हैं।
  - पुनः-स्थापना पर उपयोगकर्ता-लिखित फ़ील्ड (`env`, `cwd`, `disabled`, `alwaysAllow`, `args`) सुरक्षित मर्ज और संरक्षित करता है।
  - विरोधी फ़्लैगों (`disabled: true` बनाम `enabled: true`) के बीच विरोधाभासी स्थिति समाप्त करता है।
  - अज्ञात फ़्लैग और अप्रत्याशित स्थितीय CLI तर्क exit code 1 से अस्वीकार करता है; Unix pipes पर बिना काटे आउटपुट हेतु `process.exitCode` पर मानकीकृत।
- **Skills कोर इंजन फ़ास्ट-पाथ कैश stat सत्यापन व स्कैन epoch परिरक्षण**:
  - कैश किए skill paths पर फ़ास्ट-पाथ single-stat सत्यापन (`dev`, `ino`, `size`, `mtimeMs`), यदि symlinks पुनर्निर्देशित हों तो पूरे ट्री को पुनः स्कैन किए बिना तुरंत अमान्य करता है।
  - `clearCache()` पर एकदिश बढ़ता `scanEpoch` और `loadingEpoch` रीसेट, जिससे लंबित async स्कैन फ़्लश किए कैश को पुनः न भरें।
  - प्रामाणिक खुला फ़ाइल डिस्क्रिप्टर सत्यापन (`readFileNoFollow`) TOCTOU डिस्क्रिप्टर अदला-बदली रोकता है।
- **MCP Prompt टेम्पलेट मज़बूती व डुप्लीकेशन-रोक**:
  - prompt टेम्पलेट फ़ाइलें गुम या खाली होने पर संरचित stderr निदान सहित `McpError(ErrorCode.InternalError)` से रुकता है।
  - `appliedInterpolations` द्वारा लागू टेम्पलेट प्रतिस्थापन ट्रैक करता है, जिससे अनावश्यक तर्क पुनरावृत्ति रुकती है।
- **व्यापक सुरक्षा ऑडिट व स्वचालित रिग्रेशन आधार**:
  - **292 स्वचालित टेस्ट assertions** (Node.js 163, Bash 35, PowerShell 94) में 100% सत्यापित, 0 भेद्यता, 0 hardcoded secrets।

### v6.3.9

- **स्थायी ReDoS रक्षा (CodeQL Alert #4 समाधान)**:
  - YAML पार्सिंग (`updateYamlConfig`) में अस्पष्ट regex backtracking को अस्पष्टता-रहित prefix कुंजी मिलान और नेटिव `String.prototype.trim()` से बदला।
  - `extractInlineComment` रैखिक स्कैन ($O(N)$) जोड़ा, जिससे लंबे whitespace पैडिंग पर बहुपदीय backtracking रुकता है। CodeQL Alert #4 (`js/polynomial-redos`) औपचारिक रूप से बंद।
  - `tests/setup_test.js` में 60,000 whitespace वर्णों के विरुद्ध रैखिक प्रसंस्करण (<1ms) मान्य करने वाला रिग्रेशन सूट जोड़ा।
- **क्लाइंट सेटअप विस्तार (17 समर्थित AI एजेंट क्लाइंट)**:
  - macOS, Windows और Linux पर **LM Studio** (`lmstudio`, `~/.lmstudio/mcp.json`) और VS Code Desktop में **Roo Code** (`roo`, `rooveterinaryinc.roo-cline/settings/mcp_settings.json`) लक्ष्य जोड़े।
  - `mcp_servers:` और `superpowers:` पर इनलाइन टिप्पणियाँ संरक्षित रखने हेतु YAML कॉन्फ़िगरेशन पार्सर संवर्धित।
- **डेस्कटॉप आयात टूलिंग व Delegation Exit Code अखंडता**:
  - डेस्कटॉप क्लाइंट आयात (ChatWise, Cherry Studio आदि) हेतु फ़ाइलें लिखे बिना स्वच्छ MCP JSON आउटपुट के लिए `setup --print-config` (वैकल्पिक `--bun`) जोड़ा।
  - `src/server.ts` setup delegation को CLI कमांडों से `process.exitCode` संरक्षित रखने हेतु सुदृढ़ किया।
- **डेस्कटॉप सेटअप मार्गदर्शिका**:
  - LM Studio, Roo Code, ChatWise और Cherry Studio सेटअप वाली व्यापक [`docs/desktop-setup.md`](docs/desktop-setup.md) जोड़ी।

👉 *पूर्ण रिलीज़ इतिहास हेतु [CHANGELOG.md](CHANGELOG.md) देखें।*

---

## 🙏 आभार

यह परियोजना [obra](https://github.com/obra) की मूल [Superpowers](https://github.com/obra/superpowers) परियोजना का fork और रूपांतरण है। Agentic skills ढाँचे और सॉफ़्टवेयर विकास पद्धति को परिभाषित करने वाले उनके अग्रणी कार्य के लिए हम आभारी हैं, जो इस MCP सर्वर को शक्ति देता है।
