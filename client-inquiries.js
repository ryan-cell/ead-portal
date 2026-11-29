(() => {
  const topics = [
    {
      group: "services", question: ["How do I request an examination?", "Paano ako hihiling ng examination?"],
      answer: ["Open the examination request form. Check the notice on the form: in preview mode it does not submit requests.", "Buksan ang examination request form. Tingnan ang paalala sa form: sa preview mode, hindi naipapadala ang request."],
      source: "Examination Request", rules: [[/\b(examination|exam|pagsusuri|eksaminasyon)\b/, /\b(request|apply|application|form|hiling|hihiling|magpa|magsumite|magsusumite)\b/]]
    },
    {
      group: "services", question: ["Where is IMPEX approval?", "Saan ang IMPEX approval?"],
      answer: ["Open the IMPEX Approval online service.", "Buksan ang online service para sa IMPEX Approval."],
      source: "IMPEX Approval", rules: [[/\bimpex\b/]]
    },
    {
      group: "services", question: ["Where do I submit AWB or BL?", "Saan ako magsusumite ng AWB o BL?"],
      answer: ["Use the AWB/BL Submission online service.", "Gamitin ang AWB/BL Submission online service."],
      source: "AWB/BL Submission", rules: [[/\b(awb|bl|airway bill|air waybill|bill of lading)\b/]]
    },
    {
      group: "services", question: ["Where can I request an LOA?", "Saan ako hihiling ng LOA?"],
      answer: ["Use the Request for LOA link. The service reminders also direct LOA requests to FED-EAD Office Window 4, Ground Floor, FAB Annex Building.", "Gamitin ang Request for LOA link. Ayon din sa service reminders, magsumite ng LOA request sa FED-EAD Office Window 4, Ground Floor, FAB Annex Building."],
      source: "Request for LOA", rules: [[/\bloa\b/, /\b(request|hiling|hihiling|magrequest|magsumite|magsusumite|submit)\b/]]
    },
    {
      group: "services", question: ["Where is the LOA application form?", "Saan ang LOA application form?"],
      answer: ["Open the LOA Application Form.", "Buksan ang LOA Application Form."],
      source: "LOA Application Form", rules: [[/\bloa\b/, /\b(form|application|pormularyo)\b/]]
    },
    {
      group: "services", question: ["Where is the examiner schedule?", "Saan ang iskedyul ng examiner?"],
      answer: ["Open the Daily Examiner's Schedule. The public home page also displays the Examiner Area Assignment Schedule.", "Buksan ang Daily Examiner's Schedule. Makikita rin sa public home page ang Examiner Area Assignment Schedule."],
      source: "Daily Examiner's Schedule", rules: [[/\b(schedule|iskedyul|timetable)\b/, /\b(examiner|examination|exam|ead|area)\b/]]
    },
    {
      group: "services", question: ["Where do I register for the EAD online system?", "Saan ako magrerehistro sa EAD online system?"],
      answer: ["Open EAD Online System Registration.", "Buksan ang EAD Online System Registration."],
      source: "EAD Online System Registration", rules: [[/\b(register|registration|registrasyon|rehistro|magrerehistro)\b/]]
    },
    {
      group: "policies", question: ["Where is the policy on incoming and outgoing articles?", "Saan ang patakaran sa incoming at outgoing articles?"],
      answer: ["Read the Policy Guideline on Incoming and Outgoing Articles to and from the FAB.", "Basahin ang Policy Guideline on Incoming and Outgoing Articles to and from the FAB."],
      source: "Policy Guideline on Incoming and Outgoing Articles to and from the FAB", rules: [[/\b(incoming|outgoing|articles|artikulo)\b/, /\b(policy|guideline|patakaran|procedure|proseso)\b/]]
    },
    {
      group: "policies", question: ["Where is the imported motor vehicle trading policy?", "Saan ang patakaran sa trading ng imported motor vehicles?"],
      answer: ["Read the Policy on the Trading of Imported Motor Vehicles.", "Basahin ang Policy on the Trading of Imported Motor Vehicles."],
      source: "Policy on the Trading of Imported Motor Vehicles", rules: [[/\b(motor vehicle|motor vehicles|sasakyan|vehicle|vehicles)\b/]]
    },
    {
      group: "policies", question: ["Where is the permit issuance procedure?", "Saan ang proseso ng pag-isyu ng permit?"],
      answer: ["Read the Procedure for Issuance of Permits for the applicable requirements.", "Basahin ang Procedure for Issuance of Permits para sa mga naaangkop na kinakailangan."],
      source: "Procedure for Issuance of Permits", rules: [[/\b(permit|permits)\b/, /\b(procedure|issuance|issue|requirements|proseso|pag isyu|kinakailangan)\b/]]
    },
    {
      group: "policies", question: ["Where is the examination procedure?", "Saan ang proseso ng examination?"],
      answer: ["Read the Procedure on Examination of Articles.", "Basahin ang Procedure on Examination of Articles."],
      source: "Procedure on Examination of Articles", rules: [[/\b(examination|exam|pagsusuri|eksaminasyon)\b/, /\b(procedure|policy|proseso|patakaran)\b/]]
    },
    {
      group: "policies", question: ["Where is the FAB anti-overloading policy?", "Saan ang FAB anti-overloading policy?"],
      answer: ["Read the FAB Anti-Overloading Policy.", "Basahin ang FAB Anti-Overloading Policy."],
      source: "FAB Anti-Overloading Policy", rules: [[/\b(overloading|overload|sobrang karga)\b/]]
    },
    {
      group: "updates", question: ["What was the scrap traders consultation about?", "Tungkol saan ang konsultasyon sa scrap traders?"],
      answer: ["The 9 September 2026 update says AFAB gathered feedback from FAB enterprises on a proposed scrap traders accreditation policy. Check the official portal for current information.", "Ayon sa update noong 9 Setyembre 2026, nangalap ang AFAB ng puna mula sa FAB enterprises tungkol sa iminungkahing scrap traders accreditation policy. Tingnan ang opisyal na portal para sa kasalukuyang impormasyon."],
      source: "news", rules: [[/\b(scrap|waste|basura)\b/, /\b(consultation|accreditation|trader|traders|konsultasyon|akreditasyon)\b/]]
    },
    {
      group: "updates", question: ["What was the fraud prevention training?", "Ano ang pagsasanay tungkol sa pag-iwas sa fraud?"],
      answer: ["The published update reports FED and the Bureau of Customs training for FAB EAD and Ports personnel, including image analysis.", "Ayon sa published update, nagsagawa ang FED at Bureau of Customs ng pagsasanay para sa FAB EAD at Ports personnel, kabilang ang image analysis."],
      source: "news", rules: [[/\b(fraud|non intrusive|image analysis|panloloko)\b/]]
    },
    {
      group: "updates", question: ["What was the 2026 mid-year briefing?", "Ano ang 2026 mid-year briefing?"],
      answer: ["The 9 June 2026 update reports a briefing for FAB registered enterprises, accredited customs brokers, scrappers, and freight forwarders.", "Ayon sa update noong 9 Hunyo 2026, nagkaroon ng briefing para sa FAB registered enterprises, accredited customs brokers, scrappers, at freight forwarders."],
      source: "news", rules: [[/\b(mid year|briefing)\b/]]
    },
    {
      group: "updates", question: ["What was the CICAC assembly update?", "Ano ang update tungkol sa CICAC assembly?"],
      answer: ["The 19 March 2026 update says AFAB representatives joined the CICAC General Assembly to discuss trade-sector issues and collaboration opportunities.", "Ayon sa update noong 19 Marso 2026, dumalo ang mga kinatawan ng AFAB sa CICAC General Assembly upang talakayin ang mga isyu sa kalakalan at mga pagkakataon para sa pagtutulungan."],
      source: "news", rules: [[/\bcicac\b/]]
    }
  ];
  const builtInCount = topics.length;

  const text = {
    en: {
      subtitle: "Questions and answers", notice: "This is an automated FAQ, not live staff. Do not enter personal information or transaction details.",
      greeting: "Choose a question below or type one about services, policies, or published office updates.",
      choose: "Choose a question", placeholder: "Type a question", send: "Send", close: "Close assistant",
      groups: { services: "Online services & schedules", policies: "Policies & procedures", updates: "Published office updates" },
      noMatch: "I could not find a matching answer. Choose a question below or contact EAD: (02) 8236-5010 local 8114/8323 or (047) 935-4010 local 8114/8323.",
      ambiguous: "Your question matches more than one topic. Please choose the most relevant question below:",
      source: "Open source", missing: "The source link is unavailable. Please contact EAD for assistance.",
      fallbackEnglish: "This answer is available in English only.", fallbackFilipino: "This answer is available in Filipino only.",
      loading: "Loading staff-added FAQs...", loadError: "Staff-added FAQs are unavailable. Built-in questions are still available; close and reopen to retry."
    },
    fil: {
      subtitle: "Mga tanong at sagot", notice: "Automated FAQ ito, hindi live na kawani. Huwag maglagay ng personal na impormasyon o detalye ng transaksyon.",
      greeting: "Pumili ng tanong sa ibaba o mag-type tungkol sa services, policies, o published office updates.",
      choose: "Pumili ng tanong", placeholder: "I-type ang tanong", send: "Ipadala", close: "Isara ang assistant",
      groups: { services: "Online services at iskedyul", policies: "Mga patakaran at proseso", updates: "Mga published office update" },
      noMatch: "Wala akong mahanap na katugmang sagot. Pumili ng tanong sa ibaba o makipag-ugnayan sa EAD: (02) 8236-5010 local 8114/8323 o (047) 935-4010 local 8114/8323.",
      ambiguous: "Higit sa isang paksa ang tumutugma sa tanong. Piliin ang pinakaangkop na tanong sa ibaba:",
      source: "Buksan ang sanggunian", missing: "Hindi available ang link sa sanggunian. Makipag-ugnayan sa EAD para sa tulong.",
      fallbackEnglish: "Sa English lamang available ang sagot na ito.", fallbackFilipino: "Sa Filipino lamang available ang sagot na ito.",
      loading: "Nilo-load ang mga tanong na idinagdag ng kawani...", loadError: "Hindi available ang mga tanong na idinagdag ng kawani. Maaari pa ring gamitin ang mga built-in na tanong; isara at buksan muli para subukan."
    }
  };

  const toggle = document.querySelector("#client-chat-toggle");
  const panel = document.querySelector("#client-chat-panel");
  const close = document.querySelector("#client-chat-close");
  const language = document.querySelector("#client-chat-language");
  const messages = document.querySelector("#client-chat-messages");
  const questions = document.querySelector("#client-chat-questions");
  const input = document.querySelector("#client-chat-input");
  const form = document.querySelector("#client-chat-form");
  const status = document.querySelector("#client-chat-status");
  let loadState = "";
  let loadGeneration = 0;
  const greeting = document.createElement("p");
  greeting.className = "client-chat-message client-chat-answer";
  messages.append(greeting);

  const currentText = () => text[language.value];
  const localized = (values) => values[language.value === "fil" ? 1 : 0] || values[language.value === "fil" ? 0 : 1];
  const normalizeQuestion = (question) => question.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

  function displayQuestion(topic) {
    const index = language.value === "fil" ? 1 : 0;
    return localized(topic.question) + (topic.managed && !topic.question[index] ? (index ? " (English)" : " (Filipino)") : "");
  }

  function addMessage(content, isQuestion = false) {
    const message = document.createElement("div");
    message.className = `client-chat-message ${isQuestion ? "client-chat-user" : "client-chat-answer"}`;
    const paragraph = document.createElement("p");
    paragraph.textContent = content;
    message.append(paragraph);
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
    return message;
  }

  function answerTopic(topic, question = localized(topic.question)) {
    if (topic.managed && !topics.includes(topic)) {
      addMessage(currentText().loadError);
      return;
    }
    addMessage(question, true);
    const answer = addMessage(localized(topic.answer));
    if (topic.managed) {
      const index = language.value === "fil" ? 1 : 0;
      if (!topic.answer[index]) {
        const note = document.createElement("p");
        note.textContent = index ? currentText().fallbackEnglish : currentText().fallbackFilipino;
        answer.append(note);
      }
      messages.scrollTop = messages.scrollHeight;
      return;
    }
    const source = topic.source === "news"
      ? document.querySelector(".news-card .official-news-heading a")
      : [...document.querySelectorAll(".public-resource-menu .portal-resource-group a")]
        .find((link) => link.firstChild.textContent.trim() === topic.source);
    if (source) {
      const link = document.createElement("a");
      link.href = source.href;
      link.textContent = currentText().source;
      if (source.target === "_blank") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      answer.append(link);
    } else {
      const missing = document.createElement("p");
      missing.textContent = currentText().missing;
      answer.append(missing);
    }
    messages.scrollTop = messages.scrollHeight;
  }

  function updateLanguage() {
    const labels = currentText();
    document.querySelector("#client-chat-subtitle").textContent = labels.subtitle;
    document.querySelector("#client-chat-notice").textContent = labels.notice;
    document.querySelector("#client-chat-question-label").textContent = labels.choose;
    document.querySelector("#client-chat-input-label").textContent = labels.placeholder;
    document.querySelector("#client-chat-send").textContent = labels.send;
    close.setAttribute("aria-label", labels.close);
    input.placeholder = labels.placeholder;
    greeting.textContent = labels.greeting;
    status.hidden = !loadState;
    status.textContent = loadState ? labels[loadState] : "";
    questions.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = labels.choose;
    questions.append(placeholder);
    Object.entries(labels.groups).forEach(([group, label]) => {
      const optgroup = document.createElement("optgroup");
      optgroup.label = label;
      topics.forEach((topic, index) => {
        if (topic.group !== group) return;
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = displayQuestion(topic);
        optgroup.append(option);
      });
      questions.append(optgroup);
    });
  }

  async function loadStaffFaqs() {
    const request = ++loadGeneration;
    topics.splice(builtInCount);
    loadState = "loading";
    updateLanguage();
    try {
      const records = await window.EADClientFaqs.load();
      if (request !== loadGeneration) return;
      topics.push(...records.map((record) => ({
        group: record.category,
        question: [record.questionEn, record.questionFil],
        answer: [record.answerEn, record.answerFil],
        rules: [],
        managed: true
      })));
      loadState = "";
    } catch (error) {
      if (request !== loadGeneration) return;
      console.error("Could not load client FAQs:", error);
      loadState = "loadError";
    }
    updateLanguage();
  }

  function closePanel() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }

  toggle.addEventListener("click", () => {
    if (!panel.hidden) {
      closePanel();
      return;
    }
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    loadStaffFaqs();
    input.focus();
  });
  close.addEventListener("click", closePanel);
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePanel();
  });
  language.addEventListener("change", updateLanguage);
  window.addEventListener("ead-client-faqs-changed", () => { if (!panel.hidden) loadStaffFaqs(); });
  window.addEventListener("storage", (event) => {
    if (!panel.hidden && event.key === window.EADClientFaqs.storageKey) loadStaffFaqs();
  });
  questions.addEventListener("change", () => {
    if (questions.value === "") return;
    answerTopic(topics[Number(questions.value)]);
    questions.value = "";
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = "";
    const normalized = normalizeQuestion(question);
    const exact = normalized ? topics.filter((topic) => topic.managed &&
      topic.question.some((value) => value && normalizeQuestion(value) === normalized)) : [];
    const matches = exact.length ? exact : topics.filter((topic) =>
      topic.rules.some((rule) => rule.every((pattern) => pattern.test(normalized))));
    if (matches.length === 1) {
      answerTopic(matches[0], question);
      return;
    }
    addMessage(question, true);
    const answer = addMessage(matches.length ? currentText().ambiguous : currentText().noMatch);
    matches.forEach((topic) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = displayQuestion(topic);
      button.addEventListener("click", () => answerTopic(topic));
      answer.append(button);
    });
    messages.scrollTop = messages.scrollHeight;
  });

  updateLanguage();
})();
