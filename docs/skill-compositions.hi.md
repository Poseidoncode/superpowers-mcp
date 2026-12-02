# Superpowers MCP: स्किल कंपोज़िशन और वर्कफ़्लो पाइपलाइन (Skill Compositions & Workflow Pipelines)

[English](skill-compositions.md) | [繁體中文](skill-compositions.zh-TW.md) | [日本語](skill-compositions.ja.md) | [한국어](skill-compositions.ko.md) | [Español](skill-compositions.es.md) | [Português (BR)](skill-compositions.pt-BR.md) | [हिन्दी](skill-compositions.hi.md)

> **स्रोत-सत्य (Source of Truth):** अंग्रेज़ी संस्करण मूल है। किसी स्किल का व्यवहार बदले तो पहले अंग्रेज़ी संस्करण अपडेट करें, फिर अनुवादों को सिंक करें।


## 1. वर्कफ़्लो चुनें (Choose a Workflow)

ये prompts **इंटरैक्टिव वर्कफ़्लो लॉन्चर** हैं, सर्वर-साइड ऑटोमेशन नहीं। इनमें से कोई चुनने पर बातचीत में संरचित निर्देश जुड़ जाते हैं। होस्ट एजेंट को फ़ाइलों, टर्मिनल और Git की पहुँच चाहिए, और वह हर चरण में `read_skill` को कॉल करता है। डिज़ाइन की मंज़ूरी, प्लान की समीक्षा और ब्रांच समाप्त करने के विकल्प जैसे बिंदुओं पर वर्कफ़्लो रुककर आपके निर्णय का इंतज़ार करता है।

| लक्ष्य | MCP Prompt | क्या करता है |
| :--- | :--- | :--- |
| नई फ़ीचर बनाना | `feature-pipeline` | पूरा इंटरैक्टिव फ़ीचर-डेवलपमेंट वर्कफ़्लो शुरू करता है। |
| जटिल बग की जाँच और सुधार | `structured-debug` | संरचित डीबगिंग वर्कफ़्लो शुरू करता है। |
| बड़ी रीफ़ैक्टरिंग या माइग्रेशन की योजना बनाना | रीफ़ैक्टरिंग परिदृश्य के साथ `skill-composition` | Pipeline 3 सुझाता है। अभी कोई समर्पित लॉन्चर prompt नहीं है। |
| लेगेसी कोडबेस को स्थिर करना | लेगेसी परिदृश्य के साथ `skill-composition` | Pipeline 4 सुझाता है। अभी कोई समर्पित लॉन्चर prompt नहीं है। |
| ऑप्टिमाइज़ेशन, hotfix, स्पाइक, रुका काम फिर शुरू करना, रिव्यू का जवाब, बैकएंड के अलावा काम | खंड 4 में "परिदृश्य रेसिपी (Scenario Recipes)" देखें | जब परिदृश्य में ऐसे शब्द हों (जैसे "hotfix", "optimize", "prototype") तो `skill-composition` उपयुक्त रेसिपी बताता है। |
| छोटा और अच्छी तरह समझा हुआ बग ठीक करना | "quick fix: ..." जैसे परिदृश्य के साथ `skill-composition` | "छोटा/तेज़" का स्पष्ट संकेत होने पर Pipeline 5 (Quick Fix) सुझाता है। सामान्य "बग ठीक करो" परिदृश्य अब भी Pipeline 2 पर जाता है। कोई समर्पित लॉन्चर prompt नहीं है। |

हर क्लाइंट में काम करने वाला तरीका क्लाइंट का **MCP Prompts मेनू** है। slash command के नाम क्लाइंट के अनुसार अलग होते हैं, और चैट में किसी prompt का नाम भर लिख देने से क्लाइंट उसे लोड कर ले, यह ज़रूरी नहीं।

यही गाइड MCP क्लाइंट को `guide://superpowers/skill-compositions` के रूप में उपलब्ध है। कॉन्टेक्स्ट बचाने के लिए सिर्फ़ एक हिस्सा पढ़ें: `guide://superpowers/skill-compositions/index` खंडों की सूची देता है और `guide://superpowers/skill-compositions/<section>` एक अकेली पाइपलाइन या रेसिपी लौटाता है।

### कार्य के आकार से चुनें (Pick by Task Size)

जोखिम को कवर करने वाली सबसे हल्की पाइपलाइन से शुरू करें, और केवल तब ऊपर जाएँ जब स्थिति माँग करे।

| स्थिति | क्या इस्तेमाल करें |
| :--- | :--- |
| टाइपो, कमेंट, या सिर्फ़ डॉक्यूमेंटेशन का बदलाव जिससे व्यवहार नहीं बदलता | कोई पाइपलाइन नहीं: संपादित करें, और जाँचें हों तो `verification-before-completion` चलाएँ। |
| एक दोहराने योग्य बग जिसका कारण-क्षेत्र ज्ञात है | Pipeline 5 (Quick Fix) |
| कई विफलताएँ, अस्थिर टेस्ट, अज्ञात कारण, या प्रोडक्शन घटना | Pipeline 2 |
| नई फ़ीचर या नया मॉड्यूल | Pipeline 1 |
| व्यवहार बनाए रखते हुए संरचना बदलना | Pipeline 3 (यदि उस क्षेत्र में टेस्ट नहीं हैं तो पहले Pipeline 4) |
| बिना टेस्ट वाला या असंगत टेस्ट वाला लेगेसी कोड | Pipeline 4 |

**ऊपर उठाने (escalation) के नियम:**
- जब पहली परिकल्पना विफल हो और मूल कारण अब भी अज्ञात हो, या `systematic-debugging` तीन असफल सुधारों के बाद "आर्किटेक्चर पर सवाल उठाओ" कहे, तब Pipeline 5, Pipeline 2 बन जाता है।
- जब पता चले कि सुधार के लिए नया व्यवहार या इंटरफ़ेस बदलाव चाहिए, तब Pipeline 5, Pipeline 1 बन जाता है।
- Pipeline 4 आगे Pipeline 3 की ओर ले जाता है: जब characterization टेस्ट मौजूदा व्यवहार को पक्का कर दें, तब रीफ़ैक्टरिंग असली सुरक्षा-जाल पर आगे बढ़ सकती है।

### पूर्व-आवश्यकताएँ (Prerequisites)

- ऐसे एजेंट सेशन में चलाएँ जिसे रिपॉज़िटरी, फ़ाइलों, टर्मिनल और Git की पहुँच हो।
- worktree बनाने के लिए Git रिपॉज़िटरी और ब्रांच व डायरेक्टरी बनाने की अनुमति चाहिए।
- `subagent-driven-development` के लिए होस्ट द्वारा दिए गए मल्टी-एजेंट टूल चाहिए। उपलब्ध न हों तो `feature-pipeline` inline विकल्प के रूप में `executing-plans` का उपयोग करता है।
- push, pull request, merge और विनाशकारी सफ़ाई अब भी आपके स्पष्ट निर्णय हैं।

## 2. स्किल कंपोज़िशन क्यों महत्वपूर्ण हैं (Why Skill Compositions Matter)

`superpowers-mcp` के 15 मूल स्किल सॉफ़्टवेयर डेवलपमेंट लाइफ़साइकिल को पूरा कवर करते हैं: आवश्यकताओं की खोज और योजना से लेकर TDD, डीबगिंग, सत्यापन, कोड रिव्यू और ब्रांच इंटीग्रेशन तक। हर स्किल एक सटीक औज़ार है; व्यवहार में आपको **वर्कफ़्लो ऑर्केस्ट्रेशन** चाहिए। स्किल कंपोज़िशन तदर्थ AI इंटरैक्शन को अनुशासित, दोहराने योग्य और सुरक्षा-उपायों वाली पाइपलाइन में बदल देते हैं।

---

## 3. मूल आर्किटेक्चर सिद्धांत (Core Architectural Principles)

स्किल जोड़ते समय इन पाँच सुरक्षा तंत्रों का हमेशा पालन करें:

1. **पहले आइसोलेशन (Git Worktree):** सबएजेंट का समन्वय करते समय या परिकल्पनाओं को समानांतर डीबग करते समय, फ़ाइल-सिस्टम टकराव और वर्कस्पेस प्रदूषण से बचने के लिए हमेशा `superpowers:using-git-worktrees` का उपयोग करें।
2. **डिफ़ॉल्ट रूप से टेस्ट-ड्रिवन (TDD):** विफल होने वाले टेस्ट के बिना कोड न बदलें (Red-Green-Refactor)। इससे रिग्रेशन सुरक्षा सुनिश्चित होती है।
3. **दो-स्तरीय रिव्यू गेट:** प्रति-कार्य स्पेसिफ़िकेशन अनुपालन जाँच और प्रति-फ़ीचर ब्रांच रिव्यू (`requesting-code-review` / `receiving-code-review`) को न छोड़ें।
4. **पूरा करने से पहले पूर्ण सत्यापन:** कुछ पूरा घोषित करने या ब्रांच merge करने से पहले पूरे प्रोजेक्ट का टेस्ट सुइट, टाइप चेकर और लिंटर (`verification-before-completion`) चलाएँ।
5. **रिमोट सुरक्षा सीमा (केवल लोकल कमिट):** कमिट लोकल रखें, और जब तक प्लान या आपका मानव साझेदार न कहे, push/pull/fetch न करें। साझा ref से ब्रांच बनाते समय `--no-track` (या पहले कमिट से पहले `--unset-upstream`) का उपयोग करें ताकि फ़ीचर ब्रांच साझा ब्रांच को ट्रैक न करे। साझा ब्रांच को कभी दोबारा न लिखें; आप अपने आप केवल `git revert` से मरम्मत कर सकते हैं।

---

## 4. पाँच मानक वर्कफ़्लो पाइपलाइन (Five Standard Workflow Pipelines)

**प्रवेश बिंदु:** सभी पाइपलाइन `using-superpowers` के अंतर्गत काम करती हैं, जिसे `session-start` prompt इंजेक्ट करता है: जवाब देने या कार्य करने से पहले जाँचें कि कोई स्किल लागू होता है या नहीं। यानी पाइपलाइन इसी नियम से चुनी जाती हैं, स्मृति से नहीं। नीचे के आरेख सुचारू मार्ग दिखाते हैं; कोई गेट विफल हो तो इस खंड के अंत में दिए "विफलता लूप (Failure Loops)" का पालन करें।

### Pipeline 1: एंड-टू-एंड फ़ीचर डेवलपमेंट (Feature Development Pipeline)
**इनके लिए उपयुक्त:** नई फ़ीचर, बड़े मॉड्यूल, मुख्य सबसिस्टम के सुधार।

```mermaid
flowchart LR
    F1[brainstorming] --> F2[writing-plans]
    F2 --> F3[using-git-worktrees]
    F3 --> F4["subagent-driven-development / executing-plans (with TDD)"]
    F4 --> F5[verification-before-completion]
    F5 --> F6[requesting-code-review]
    F6 --> F7[finishing-a-development-branch]
```

| चरण | स्किल | भूमिका और परिणाम |
| :--- | :--- | :--- |
| **1. आवश्यकताएँ और डिज़ाइन** | `brainstorming` | उद्देश्य, बाधाएँ और एज केस स्पष्ट करता है, और प्लान हैंडऑफ़ रिव्यू के बाद डिज़ाइन स्पेक (Design Spec) देता है। |
| **2. प्लान लिखना** | `writing-plans` | स्पेक को छोटे, जाँचने योग्य कार्यों में बाँटता है, हर एक के साथ Recommended Skill। |
| **3. वर्कस्पेस आइसोलेशन** | `using-git-worktrees` | अलग Git worktree बनाता है जो मुख्य ब्रांच और चल रहे काम को सुरक्षित रखता है। |
| **4. कार्य निष्पादन** | `subagent-driven-development` या `executing-plans` | होस्ट समर्थन करे तो नए सबएजेंट से, नहीं तो inline चलाता है। कार्यान्वयन कार्य `test-driven-development` लोड करते हैं (Red ➔ Green ➔ Refactor)। |
| **5. पूर्ण सुइट सत्यापन** | `verification-before-completion` | सभी टेस्ट, लिंटर और टाइप चेक चलाता है। टेस्ट कमांड न हो तो परिणाम को फिर खोलकर अनुरोध के हर हिस्से की जाँच करता है। |
| **6. प्रतिकूल रिव्यू** | `requesting-code-review` | रिव्यू पैकेज बनाता है और कोड व आर्किटेक्चर की व्यापक समीक्षा करता है। |
| **7. ब्रांच समाप्त करना** | `finishing-a-development-branch` | टाले गए निष्कर्ष दर्ज करता है (PR चेकलिस्ट में या कमिट की गई follow-ups फ़ाइल में), merge/PR/रखने के विकल्प देता है, और केवल वही चलाता है जो आप चुनें। |

---

### Pipeline 2: संरचित समस्या-निवारण और बहु-विफलता डीबगिंग (Structured Troubleshooting Pipeline)
**इनके लिए उपयुक्त:** जटिल बग, अस्थिर टेस्ट, कई टेस्ट विफलताएँ, प्रोडक्शन घटनाएँ।

```mermaid
flowchart LR
    D1[systematic-debugging] --> D2[using-git-worktrees]
    D2 --> D3[dispatching-parallel-agents]
    D3 --> D4[test-driven-development]
    D4 --> D5[verification-before-completion]
    D5 --> D6[requesting-code-review]
    D6 --> D7[finishing-a-development-branch]
```

1. **`systematic-debugging`:** मूल कारण की जाँच करता है और विफलताओं को स्वतंत्र रूप से परखी जा सकने वाली परिकल्पनाओं में बाँटता है।
2. **`using-git-worktrees`:** समानांतर जाँच के लिए अलग worktree तैयार करता है ताकि टेस्ट एक-दूसरे में दखल न दें।
3. **`dispatching-parallel-agents`:** हर परिकल्पना को सत्यापित या खारिज करने के लिए सबएजेंट समानांतर भेजता है।
4. **`test-driven-development`:** लक्षित सुधार से पहले सबसे छोटा विफल होने वाला रीप्रोडक्शन टेस्ट लिखता है।
5. **`verification-before-completion`:** पुष्टि करता है कि रिपॉज़िटरी के सभी टेस्ट साफ़ आउटपुट के साथ पास होते हैं।
6. **`requesting-code-review`** (और `receiving-code-review`): सुधार के diff की समीक्षा करता है, जाँचता है कि रक्षात्मक रिग्रेशन टेस्ट पर्याप्त हैं, और सभी निष्कर्ष हल करता है।
7. **`finishing-a-development-branch`:** बग-फ़िक्स ब्रांच merge करता है और अस्थायी worktree हटाकर वर्कस्पेस साफ़ करता है।

---

### Pipeline 3: बड़ी रीफ़ैक्टरिंग और सिस्टम माइग्रेशन (Large Refactoring & Migration Pipeline)
**इनके लिए उपयुक्त:** आर्किटेक्चर रीफ़ैक्टरिंग, फ़्रेमवर्क माइग्रेशन, सर्विस अलग करना।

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

1. **`brainstorming`:** इंटरफ़ेस अनुबंध, माइग्रेशन रणनीति और व्यवहार-समतुल्यता जाँचने का मानदंड तय करता है।
2. **`writing-plans` (Skeleton-First मोड):** पहले सबसे पतला एंड-टू-एंड स्लाइस डिज़ाइन करता है जो सभी सबसिस्टम से गुज़रता है।
3. **`using-git-worktrees`:** एक समर्पित, लंबे समय तक चलने वाला माइग्रेशन worktree तैयार करता है।
4. **`test-driven-development` (characterization गार्ड):** रीफ़ैक्टर होने वाले कोड को छूने से पहले, बिना बदले कोड पर पास होने वाले characterization टेस्ट से उसका मौजूदा व्यवहार पक्का करें। इन्हें प्लान के पहले कार्य बनाएँ ताकि आगे का हर रीफ़ैक्टरिंग कार्य इनके विरुद्ध जाँचा जाए। यदि उस क्षेत्र में पहले से भरोसेमंद कवरेज है तो नए टेस्ट न लिखें: पास होने वाले टेस्ट सुइट को बेसलाइन के रूप में दर्ज करें। यदि उस क्षेत्र में लगभग कोई टेस्ट नहीं है तो पहले Pipeline 4 चलाएँ।
5. **`subagent-driven-development`:** क्रमिक रीफ़ैक्टरिंग कार्य प्रति-कार्य अनिवार्य रिव्यू गेट के साथ चलाता है। characterization टेस्ट लाल होने का मतलब है कि व्यवहार बदल गया: टेस्ट संपादित करने से पहले रुकें और तय करें कि बदलाव जानबूझकर था या नहीं।
6. **`verification-before-completion`** + **`requesting-code-review`:** पूर्ण रिग्रेशन सत्यापन और आर्किटेक्चर रिव्यू।
7. **`finishing-a-development-branch`:** माइग्रेशन ब्रांच merge करता है और डिलीवरी पूरी करने के लिए worktree साफ़ करता है।

---

### Pipeline 4: लेगेसी कोडबेस का सुरक्षा-जाल (Legacy Codebase Safety Net)
**इनके लिए उपयुक्त:** बिना स्वचालित टेस्ट या असंगत पैटर्न वाले लेगेसी कोडबेस।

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

1. **`brainstorming`:** महत्वपूर्ण बिज़नेस पथ और सबसे जोखिम वाले मॉड्यूल पहचानता है।
2. **`writing-plans`:** characterization और सीमा टेस्ट जोड़ने की रोडमैप बनाता है।
3. **`using-git-worktrees`:** अलग worktree में काम करता है ताकि नए टेस्ट और दोष-सुधार रिव्यू से पहले मुख्य ब्रांच में न पहुँचें।
4. **`test-driven-development`:** TDD के characterization गार्ड (बदलाव → विफलता देखना → VCS से वापस लाना → हरा रखना) से मौजूदा व्यवहार पर golden-master और रिग्रेशन टेस्ट लिखता है।
5. **`systematic-debugging`:** टेस्ट बेसलाइन बनाते समय सामने आए छिपे दोषों के मूल कारण की जाँच करता है।
6. **`verification-before-completion`:** स्वचालित CI टेस्ट की सुरक्षा-दीवार को पक्का करता है।
7. **`requesting-code-review`:** जोड़े गए टेस्ट की समीक्षा उत्पाद के रूप में करता है। क्या वे कार्यान्वयन विवरण नहीं बल्कि असली व्यवहार पक्का करते हैं? क्या हर सुधारे गए दोष के लिए ऐसा टेस्ट है जो सुधार के बिना विफल हो?
8. **`finishing-a-development-branch`:** merge/PR/रखने के विकल्प देता है और worktree साफ़ करता है। अगला कदम रीफ़ैक्टरिंग हो तो पूरी हुई बेसलाइन से Pipeline 3 पर आगे बढ़ें।

---

### Pipeline 5: Quick Fix
**इनके लिए उपयुक्त:** ज्ञात दायरे वाला एक दोहराने योग्य बग, जहाँ पूरे worktree, मल्टी-एजेंट डिस्पैच और ब्रांच-रस्म की लागत सुधार से ज़्यादा हो।

```mermaid
flowchart LR
    Q1[systematic-debugging] --> Q2[test-driven-development]
    Q2 --> Q3[verification-before-completion]
    Q3 -. "regression or new failure" .-> Q1
```

1. **`systematic-debugging`:** कुछ भी बदलने से पहले विफलता को दोहराएँ और मूल कारण की पुष्टि करें। सुधार स्पष्ट लगे तब भी यह चरण न छोड़ें।
2. **`test-driven-development`:** बग को दोहराने वाला एक विफल टेस्ट लिखें, उसे हरा करने वाला न्यूनतम बदलाव करें, और ज़रूरत हो तभी रीफ़ैक्टर करें।
3. **`verification-before-completion`:** केवल नया टेस्ट नहीं, पूरा टेस्ट सुइट, टाइप चेक और लिंटर चलाएँ।

**इस पाइपलाइन में तभी तक रहें जब तक ये सब सच हों:** एक ही संदिग्ध मूल कारण हो, बग से परे कोई इंटरफ़ेस या व्यवहार बदलाव न हो, और समानांतर जाँच की ज़रूरत न हो। नहीं तो "कार्य के आकार से चुनें" में बताए अनुसार ऊपर उठाएँ। कमिट लोकल रखें; push, PR और merge अन्य पाइपलाइन की तरह आपके स्पष्ट निर्णय हैं।

---

### परिदृश्य रेसिपी (Scenario Recipes)

रेसिपी वही स्किल लेकर बनी हल्की शृंखलाएँ हैं, उन स्थितियों के लिए जिन्हें पाँच पाइपलाइन नाम से नहीं बतातीं। सभी खंड 3 के सुरक्षा सिद्धांत बनाए रखती हैं। कोष्ठक में दिए स्किल वैकल्पिक हैं।

**रोज़मर्रा की इंजीनियरिंग**

| रेसिपी | शृंखला | मुख्य नियम |
| :--- | :--- | :--- |
| **प्रदर्शन ऑप्टिमाइज़ेशन (Performance Optimization)** | `systematic-debugging` (मापें और प्रोफ़ाइल करें) ➔ `using-git-worktrees` ➔ `test-driven-development` (व्यवहार पक्का करें, बजट जाँच जोड़ें) ➔ `verification-before-completion` ➔ `requesting-code-review` | बेसलाइन संख्या के बिना कुछ न बदलें। बाद में वही कमांड फिर चलाएँ और पहले-बाद की संख्याएँ बताएँ। व्यवहार समान रहना चाहिए। |
| **रिव्यू फ़ीडबैक का जवाब (Review Feedback Response)** | `receiving-code-review` ➔ हर निष्कर्ष के लिए `test-driven-development` या `systematic-debugging` ➔ `verification-before-completion` ➔ सुधार के diff पर `requesting-code-review` | हर निष्कर्ष को पहले कोड से सत्यापित करें। सुझाव ग़लत हो तो तर्क के साथ उसका उत्तर दें। निष्कर्ष एक-एक करके लागू करें। |
| **डिपेंडेंसी या रनटाइम अपग्रेड (Dependency or Runtime Upgrade)** | `using-git-worktrees` ➔ `verification-before-completion` (हरी बेसलाइन) ➔ अपग्रेड ➔ हर टूट के लिए `systematic-debugging` (टूट स्वतंत्र हों तो `dispatching-parallel-agents`) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | एक बार में एक ही चीज़ बढ़ाएँ। "upgrade" वाला परिदृश्य Pipeline 3 सुझाता है; यह रेसिपी तब इस्तेमाल करें जब केवल डिपेंडेंसी बदले और व्यवहार नहीं बदलना चाहिए। |
| **प्रोडक्शन हॉटफ़िक्स (Production Hotfix)** | `systematic-debugging` ➔ `test-driven-development` (न्यूनतम विफल रीप्रोडक्शन) ➔ `verification-before-completion` ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | Pipeline 5 के साथ अनिवार्य रिव्यू और ब्रांच समाप्ति। न्यूनतम बदलाव भेजें और गहरा सुधार Pipeline 2 से जारी रखें। |
| **स्पाइक / प्रोटोटाइप (Spike / Prototype)** | `brainstorming` (स्पाइक किस सवाल का जवाब देगा) ➔ `using-git-worktrees` (फेंकने योग्य) ➔ खोज ➔ जवाब लिख लें | फेंकने योग्य कोड में TDD छोड़ने के लिए मानव साझेदार की सहमति चाहिए। स्पाइक का कोड कभी merge नहीं होता: जवाब से Pipeline 1 शुरू करें। हटाना तभी जब मानव साझेदार कहे। |
| **रुका हुआ काम फिर शुरू करना (Resume Interrupted Work)** | `using-superpowers` ➔ प्लान, स्पेक और ledger पढ़ें ➔ `using-git-worktrees` (पुष्टि करें कि सही वर्कस्पेस है) ➔ पहले अधूरे कार्य से `executing-plans` या `subagent-driven-development` ➔ `verification-before-completion` | ledger ही स्मृति है: आगे बढ़ने से पहले बेसलाइन टेस्ट फिर चलाएँ, और ledger में दर्ज कार्य दोबारा न करें। |

**बैकएंड कोड से परे**

| रेसिपी | शृंखला | मुख्य नियम |
| :--- | :--- | :--- |
| **फ़्रंटएंड / UI बदलाव (Frontend / UI Change)** | `brainstorming` (स्थितियाँ, सुगम्यता, रेस्पॉन्सिव) ➔ `using-git-worktrees` ➔ `test-driven-development` (लॉजिक और कंपोनेंट व्यवहार) ➔ `verification-before-completion` ➔ `requesting-code-review` | सत्यापन में केवल टेस्ट सुइट नहीं, ऐप चलाकर बदले हुए फ़्लो का उपयोग करना भी शामिल है। |
| **डेटा / ML / एनालिटिक्स (Data / ML / Analytics)** | `brainstorming` (परिकल्पना, मीट्रिक, डेटासेट) ➔ `test-driven-development` (छोटे फ़िक्स्चर पर ट्रांसफ़ॉर्मेशन) ➔ `verification-before-completion` ➔ `requesting-code-review` | तय seed के साथ शुरू से अंत तक फिर चलाएँ और संख्याएँ दर्ज करें। नतीजों के दावों के लिए फिर चलाने का आउटपुट चाहिए। |
| **इन्फ्रास्ट्रक्चर / कॉन्फ़िग (Infrastructure / Config)** | `brainstorming` (प्रभाव-क्षेत्र, रोलबैक) ➔ `using-git-worktrees` ➔ `verification-before-completion` (dry-run या plan आउटपुट) ➔ `requesting-code-review` ➔ `finishing-a-development-branch` | असली वातावरण पर लागू करना push या merge की तरह आपका स्पष्ट निर्णय है। |
| **सुरक्षा समीक्षा (Security Review)** | `security-review` (नक्शा, स्कैन, पुष्टि, जाँच-दायरे का कथन) ➔ `systematic-debugging` + `test-driven-development` (हर पुष्ट निष्कर्ष के लिए) ➔ `verification-before-completion` | यह कोड समीक्षा है, पेनेट्रेशन टेस्ट नहीं: अंत में बताएँ कि क्या जाँचा गया और क्या नहीं, और कभी "सुरक्षित" न कहें। लीक हुए secrets पहले बदलें। |
| **सुरक्षा सुधार (Security Fix)** | `systematic-debugging` (दोहराएँ) ➔ `test-driven-development` (दोष पर विफल होने वाला रिग्रेशन टेस्ट) ➔ `verification-before-completion` ➔ `requesting-code-review` | सार्वजनिक कमिट या PR में विवरण लिखने से पहले अपनी प्रकटीकरण प्रक्रिया का पालन करें। |
| **दस्तावेज़, शोध, लेखन (Docs, Research, Writing)** | `brainstorming` (पाठक, दायरा) ➔ `writing-plans` (लंबे काम) ➔ `verification-before-completion` ➔ `requesting-code-review` | कोई टेस्ट कमांड नहीं: परिणाम को फिर खोलें और अनुरोध के हर हिस्से की जाँच करें। |
| **स्किल लेखन (Skill Authoring)** | `writing-skills` ➔ यथार्थवादी परिदृश्यों पर स्किल परखें ➔ `requesting-code-review` | स्किल को कोड की तरह मानें: पहले विफल होने वाले परिदृश्य के बिना स्किल न लिखें। |

---

### विफलता लूप (Failure Loops)

आरेख सुचारू मार्ग दिखाते हैं। कोई गेट विफल हो तो ज़बरदस्ती आगे न बढ़ें: उस चरण पर लौटें जो उसे ठीक कर सकता है।

| विफल गेट | कहाँ लौटें | नियम |
| :--- | :--- | :--- |
| डिज़ाइन रिव्यू या `builder-check` को कमी मिलती है | `brainstorming` | डिज़ाइन स्पेक ठीक करें और जाँच फिर चलाएँ। |
| `plan-reviewer` प्लान अस्वीकार करता है | `writing-plans` | प्लान ठीक करें और फिर रिव्यू कराएँ। |
| कोड बदलने से पहले नया टेस्ट पास हो जाता है | `test-driven-development` | टेस्ट ठीक करें: उसे पहले सही कारण से विफल होना चाहिए। |
| प्रति-कार्य रिव्यू में समस्याएँ मिलती हैं (`subagent-driven-development`) | वही कार्य | सुधार राउंड, फिर दायरे में बंधा `sdd-re-review`। सीमा 5 राउंड है; सीमा पर पहुँचने पर हर खुले निष्कर्ष पर निर्णय लेकर ledger में दर्ज करें। |
| सत्यापन विफल होता है | वह चरण जिसने बदलाव किया | कारण अस्पष्ट हो तो `systematic-debugging` पर जाएँ। पूरा हुआ घोषित न करें। |
| कोड रिव्यू में अवरोधक निष्कर्ष हैं | `receiving-code-review`, फिर सुधार | सत्यापन फिर चलाएँ और सुधार के diff पर फिर से रिव्यू माँगें। |
| `systematic-debugging` में तीन सुधार विफल | `brainstorming` | चौथा सुधार आज़माने के बजाय आर्किटेक्चर पर सवाल उठाएँ। |

---

### मेटा स्किल: सेशन फ़ोरेंसिक्स (Session Forensics)

पाँच पाइपलाइन से बाहर, **`diagnosing-superpowers`** डिस्क पर मौजूद ट्रांसक्रिप्ट से पिछले सेशन में क्या ग़लत हुआ, यह फिर से बनाता है। यह साक्षात्कार लेता है, सेशन पहचानता है, उद्धृत प्रमाण के साथ समानांतर विश्लेषकों की रिपोर्ट बनाता है, और वैकल्पिक रूप से गुमनाम किया गया बंडल या GitHub issue का मसौदा देता है। इसका उपयोग तब करें जब किसी सेशन ने प्लान की अनदेखी की, काम दोहराया, या अस्पष्ट नतीजा दिया। MCP सर्वर केवल स्किल की सामग्री देता है; ट्रांसक्रिप्ट एजेंट अपने औज़ारों से पढ़ता है, इसलिए वे कभी सर्वर की सीमा पार नहीं करते।

---

## 5. प्लान-आधारित स्किल मेटाडेटा स्कीमा (Plan-Driven Skill Metadata Schema)

`writing-plans` द्वारा बनाए गए प्लान हर कार्य के लिए एक अनुशंसित स्किल बताते हैं:

```markdown
### Task 1: टोकन ऑथेंटिकेशन मिडलवेयर लागू करें (Token Authentication Middleware)

**Files:**
- Create: `src/auth/jwt.ts`
- Test: `tests/auth/jwt.test.ts`

**Recommended Skill:** `superpowers:test-driven-development` (or relevant skill)

**Checklist:**
- [ ] 1. समाप्त और अमान्य सिग्नेचर के लिए विफल होने वाले टेस्ट लिखें (FAIL) — verify with: `npm test`
- [ ] 2. न्यूनतम सिग्नेचर सत्यापन लागू करें (PASS) — verify with: `npm test`
- [ ] 3. सख़्त टाइप सुरक्षा के साथ रीफ़ैक्टर करें — verify with: `npx tsc --noEmit`
```

### कंट्रोलर से सबएजेंट डिस्पैच प्रोटोकॉल
जब कंट्रोलर एजेंट किसी कार्य के लिए सबएजेंट भेजता है:
1. कंट्रोलर प्लान के कार्य में बताया गया `Recommended Skill` पढ़ता है।
2. कंट्रोलर सबएजेंट को निर्देश देता है कि वह `read_skill(skill_name)` से वह स्किल लोड करे।
3. सबएजेंट उस स्किल की सख़्त पद्धति (जैसे Red-Green-Refactor) के अनुसार कार्य पूरा करता है।

---

## 6. नेटिव MCP Prompts संदर्भ

`superpowers-mcp` आपके IDE (Cursor, Antigravity, VS Code, Devin Desktop) में सीधे इस्तेमाल होने वाले नेटिव MCP prompts देता है:

| MCP Prompt | आर्ग्युमेंट | उद्देश्य |
| :--- | :--- | :--- |
| **`feature-pipeline`** | अनिवार्य `feature_name`, वैकल्पिक `requirements` | एंड-टू-एंड फ़ीचर डेवलपमेंट शुरू करने वाला इंटरैक्टिव लॉन्चर। |
| **`structured-debug`** | `issue_description`, `failing_tests` | व्यवस्थित डीबगिंग और वैकल्पिक मल्टी-एजेंट जाँच शुरू करने वाला इंटरैक्टिव लॉन्चर। |
| **`skill-composition`** | `scenario` | फ़ीचर, डीबगिंग, रीफ़ैक्टरिंग और लेगेसी कार्यों के लिए उपयुक्त स्किल कंपोज़िशन गतिशील रूप से सुझाता है। |
| **`session-start`** | - | Superpowers का बुनियादी कॉन्टेक्स्ट और स्किल-इनवोकेशन नियम इंजेक्ट करता है। |
| **`sdd-implementer`** | `brief_file`, `task_name`, ... | SDD कार्य कार्यान्वयन सबएजेंट का prompt टेम्पलेट। |
| **`sdd-task-reviewer`** | `brief_file`, `report_file`, `review_file`, ... | SDD का प्रति-कार्य स्पेक और गुणवत्ता रिव्यूअर prompt टेम्पलेट। |
| **`sdd-re-review`** | `brief_file`, `review_file`, `previous_findings`, ... | SDD सुधार राउंड के लिए दायरे में बंधा री-रिव्यूअर prompt टेम्पलेट। |
| **`builder-check`** | `design_file, domain` | नई नज़र वाला builder-check prompt: बिल्डर मंज़ूर डिज़ाइन पढ़ता है और वे सवाल गिनाता है जो उसे अब भी पूछने हैं। |
| **`plan-reviewer`** | `plan_file`, `spec_file` | प्रतिकूल इम्प्लीमेंटेशन-प्लान रिव्यूअर prompt टेम्पलेट। |

---

## 7. व्यावहारिक उपयोग गाइड (Practical Usage Guide)

`superpowers-mcp` इंस्टॉल करने के बाद, किसी नेटिव MCP prompt से शुरू करें और उसके निर्देशों को ज़रूरी स्किल लोड करने दें।

### तरीका A: MCP Prompts मेनू (अनुशंसित)
MCP prompts का समर्थन करने वाले क्लाइंट में:
1. जाँचें कि आपका कॉन्फ़िगर किया हुआ `superpowers` MCP सर्वर जुड़ा हुआ है।
2. **नई फ़ीचर विकसित करना:** `feature-pipeline` चुनें और `feature_name` तथा वैकल्पिक `requirements` भरें।
3. **समस्या-निवारण और बग सुधार:** `structured-debug` चुनें और एरर लॉग या विफल टेस्ट का नाम चिपकाएँ।
4. **कस्टम / आर्किटेक्चर कार्य:** `skill-composition` चुनें ताकि AI आपकी स्थिति के लिए सबसे अच्छी पाइपलाइन सुझाए।

कुछ क्लाइंट नेमस्पेस वाले slash command भी देते हैं। सटीक सिंटैक्स के लिए prompt पिकर देखें।

### तरीका B: प्राकृतिक भाषा विकल्प
आप एजेंट से किसी नामित वर्कफ़्लो का पालन करने को भी कह सकते हैं, पर इसकी गारंटी नहीं कि क्लाइंट नेटिव MCP prompt लोड करेगा। भरोसेमंद उपयोग के लिए उसे MCP Prompts मेनू से चुनें:
- *"[फ़ीचर नाम] बनाने के लिए `feature-pipeline` का पालन करें।"*
- *"इस त्रुटि पर `structured-debug` वर्कफ़्लो चलाएँ: [एरर / ट्रेस चिपकाएँ]"*
- *"[मॉड्यूल] को रीफ़ैक्टर करने के लिए `docs/skill-compositions.hi.md` की Refactoring Pipeline का उपयोग करें।"*

### 💬 बातचीत के प्रवाह का उदाहरण (चरण दर चरण):
```text
[आप]: (`feature-pipeline` चुनते हैं और "कूपन कोड भुगतान प्रणाली" भरते हैं)
[AI]: (`read_skill` से brainstorming लोड करता है) "क्या कूपन की समय-सीमा होती है? क्या वे पूरी साइट की सेल के साथ मिलाए जा सकते हैं?"
[आप]: "समय-सीमा होती है और उन्हें मिलाया नहीं जा सकता।"
[AI]: (डिज़ाइन मंज़ूर होने के बाद `writing-plans` लोड करता है) "मैंने docs/superpowers/plans/... में प्लान बनाया है। कृपया समीक्षा करें।"
[आप]: "ठीक लग रहा है। आगे बढ़ें।"
[AI]: (Worktree ➔ SDD या inline विकल्प ➔ TDD ➔ सत्यापन ➔ रिव्यू ➔ ब्रांच समाप्ति के विकल्प)
[AI]: "सभी कार्य और पूरा टेस्ट सुइट पास हैं, और रिव्यू साफ़ है। ब्रांच merge के लिए तैयार है!"
```
