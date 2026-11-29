(() => {
  const storageKey = "ead-client-faqs-v1";
  const fields = ["category", "questionEn", "answerEn", "questionFil", "answerFil"];
  const categories = ["services", "policies", "updates"];

  function normalize(source) {
    if (!source || typeof source !== "object" || Array.isArray(source)) throw new Error("Enter a valid question and answer.");
    const record = {};
    fields.forEach((key) => {
      if (typeof source[key] !== "string") throw new Error("Enter valid FAQ text.");
      record[key] = source[key].trim();
    });
    if (!categories.includes(record.category)) throw new Error("Choose a valid FAQ category.");
    if ((!record.questionEn !== !record.answerEn) || (!record.questionFil !== !record.answerFil) ||
        (!record.questionEn && !record.questionFil)) {
      throw new Error("Enter a complete question and answer in at least one language.");
    }
    if (record.questionEn.length > 500 || record.questionFil.length > 500 ||
        record.answerEn.length > 4000 || record.answerFil.length > 4000) {
      throw new Error("The FAQ question or answer is too long.");
    }
    return record;
  }

  function validateRecords(records) {
    if (!Array.isArray(records)) throw new Error("The FAQ response has an invalid format.");
    const ids = new Set();
    return records.map((item) => {
      const record = normalize(item);
      if (typeof item.recordId !== "string" || !item.recordId ||
          typeof item.revision !== "string" || !item.revision || ids.has(item.recordId)) {
        throw new Error("The FAQ response contains missing or duplicate IDs or revisions.");
      }
      ids.add(item.recordId);
      return { ...record, recordId: item.recordId, revision: item.revision };
    });
  }

  function localRecords() {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return [];
    let records;
    try {
      records = JSON.parse(raw);
    } catch (error) {
      throw new Error("The saved browser-preview FAQs are invalid.");
    }
    return validateRecords(records);
  }

  function connected() {
    return Boolean(String(window.EAD_SHEETS_API_URL || "").trim());
  }

  async function load() {
    if (!connected()) return localRecords();
    const result = await window.EADSheets.send("getPublicFaqs");
    if (result?.version !== 1) throw new Error("The server did not confirm the FAQ format. Update the backend.");
    return validateRecords(result.records);
  }

  async function withLocalLock(callback) {
    if (!navigator.locks) throw new Error("This browser cannot safely synchronize preview FAQs. Use a browser with Web Locks support.");
    return navigator.locks.request(storageKey, callback);
  }

  function newId() {
    return window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : Array.from(window.crypto.getRandomValues(new Uint8Array(16)), (value) => value.toString(16).padStart(2, "0")).join("");
  }

  async function save(source, recordId, revision, token) {
    const staff = currentUser;
    if (!staff) throw new Error("Sign in to manage client FAQs.");
    const record = normalize(source);
    if (connected()) {
      const result = await window.EADSheets.send("saveClientFaq", { record, recordId, revision, token });
      if (result?.version !== 1) throw new Error("The server did not confirm the FAQ save. Reload before retrying.");
      const saved = validateRecords([result.record])[0];
      if ((recordId && saved.recordId !== recordId) || fields.some((field) => saved[field] !== record[field])) {
        throw new Error("The server did not confirm the saved FAQ details. Reload before retrying.");
      }
    } else {
      await withLocalLock(() => {
        if (currentUser !== staff) throw new Error("Your staff session ended. Sign in again.");
        const records = localRecords();
        const index = records.findIndex((item) => item.recordId === recordId);
        if (recordId && (index < 0 || records[index].revision !== revision)) {
          throw new Error("This FAQ was changed or deleted by another user. Reload before saving.");
        }
        const saved = { ...record, recordId: recordId || newId(), revision: newId() };
        if (recordId) records[index] = saved;
        else records.push(saved);
        localStorage.setItem(storageKey, JSON.stringify(records));
      });
    }
    window.dispatchEvent(new Event("ead-client-faqs-changed"));
  }

  async function remove(recordId, revision, token) {
    const staff = currentUser;
    if (!staff) throw new Error("Sign in to manage client FAQs.");
    if (connected()) {
      const result = await window.EADSheets.send("deleteClientFaq", { recordId, revision, token });
      if (result?.version !== 1 || result.deleted !== true) throw new Error("The server did not confirm the FAQ deletion. Reload before retrying.");
    } else {
      await withLocalLock(() => {
        if (currentUser !== staff) throw new Error("Your staff session ended. Sign in again.");
        const records = localRecords();
        const existing = records.find((item) => item.recordId === recordId);
        if (!existing || existing.revision !== revision) {
          throw new Error("This FAQ was changed or deleted by another user. Reload before deleting.");
        }
        localStorage.setItem(storageKey, JSON.stringify(records.filter((item) => item.recordId !== recordId)));
      });
    }
    window.dispatchEvent(new Event("ead-client-faqs-changed"));
  }

  window.EADClientFaqs = Object.freeze({ storageKey, connected, normalize, load, save, remove });
})();
