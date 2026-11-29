(() => {
  const form = document.querySelector("#client-faq-form");
  const editor = document.querySelector("#client-faq-editor");
  const title = document.querySelector("#client-faq-editor-title");
  const status = document.querySelector("#client-faq-status");
  const count = document.querySelector("#client-faq-count");
  const tbody = document.querySelector("#client-faq-table tbody");
  const addButton = document.querySelector("#client-faq-add");
  const reloadButton = document.querySelector("#client-faq-reload");
  const saveButton = document.querySelector("#client-faq-save");
  const cancelButton = document.querySelector("#client-faq-cancel");
  const labels = { services: "Online services & schedules", policies: "Policies & procedures", updates: "Published office updates" };
  let records = [];
  let editing = null;
  let loaded = false;
  let busy = false;
  let generation = 0;

  function setStatus(message, error = false) {
    status.textContent = message;
    status.classList.toggle("is-error", error);
  }

  function setBusy(value) {
    busy = value;
    reloadButton.disabled = value;
    addButton.disabled = value || !loaded || !editor.hidden;
    saveButton.disabled = value;
    cancelButton.disabled = value;
    tbody.querySelectorAll("button").forEach((button) => { button.disabled = value; });
  }

  function closeEditor() {
    editing = null;
    form.reset();
    editor.hidden = true;
    addButton.disabled = busy || !loaded;
  }

  function edit(record = null) {
    if (!currentUser || busy || !loaded) return;
    if (!editor.hidden && !window.confirm("Discard the current FAQ edits?")) return;
    editing = record;
    form.reset();
    if (record) {
      ["category", "questionEn", "answerEn", "questionFil", "answerFil"].forEach((key) => {
        form.elements.namedItem(key).value = record[key];
      });
    }
    title.textContent = record ? "Edit question" : "Add question";
    editor.hidden = false;
    addButton.disabled = true;
    form.elements.namedItem("category").focus();
  }

  function render() {
    tbody.replaceChildren();
    count.textContent = `${records.length} staff-added question${records.length === 1 ? "" : "s"}`;
    if (!records.length) {
      const row = tbody.insertRow();
      const cell = row.insertCell();
      cell.colSpan = 4;
      cell.textContent = "No staff-added questions yet.";
      return;
    }
    records.forEach((record) => {
      const row = tbody.insertRow();
      row.insertCell().textContent = labels[record.category];
      ["En", "Fil"].forEach((language) => {
        const cell = row.insertCell();
        if (!record[`question${language}`]) {
          cell.textContent = "Not provided";
          return;
        }
        const question = document.createElement("strong");
        const answer = document.createElement("p");
        question.textContent = record[`question${language}`];
        answer.textContent = record[`answer${language}`];
        cell.append(question, answer);
      });
      const actions = row.insertCell();
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "button button-outline";
      editButton.textContent = "Edit";
      editButton.setAttribute("aria-label", `Edit ${record.questionEn || record.questionFil}`);
      editButton.addEventListener("click", () => edit(record));
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "button button-outline";
      deleteButton.textContent = "Delete";
      deleteButton.setAttribute("aria-label", `Delete ${record.questionEn || record.questionFil}`);
      deleteButton.addEventListener("click", () => remove(record));
      actions.className = "client-faq-actions";
      actions.append(editButton, deleteButton);
    });
  }

  async function load(message = "") {
    if (!currentUser || busy) return;
    const request = ++generation;
    loaded = false;
    records = [];
    closeEditor();
    tbody.replaceChildren();
    count.textContent = "Loading...";
    setStatus("Loading client FAQs...");
    setBusy(true);
    try {
      const result = await window.EADClientFaqs.load();
      if (request !== generation || !currentUser) return;
      records = result;
      loaded = true;
      render();
      const storage = window.EADClientFaqs.connected()
        ? "Shared Google Sheets storage."
        : "Browser preview only: changes are not shared with other browsers.";
      setStatus(`${message}${storage}`);
    } catch (error) {
      if (request !== generation || !currentUser) return;
      count.textContent = "Unavailable";
      setStatus(`${message}Could not load client FAQs: ${error.message}`, true);
    } finally {
      if (request === generation) setBusy(false);
    }
  }

  async function remove(record) {
    if (!currentUser || busy || !loaded ||
        !window.confirm(`Delete "${record.questionEn || record.questionFil}" from the client assistant?`)) return;
    const request = generation;
    setBusy(true);
    try {
      await window.EADClientFaqs.remove(record.recordId, record.revision, eadSessionToken);
      if (request !== generation || !currentUser) return;
      setBusy(false);
      await load("Question deleted. ");
    } catch (error) {
      if (request !== generation || !currentUser) return;
      setStatus(`Could not delete the question: ${error.message}`, true);
    } finally {
      if (request === generation) setBusy(false);
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser || busy || !loaded) return;
    const record = {};
    ["category", "questionEn", "answerEn", "questionFil", "answerFil"].forEach((key) => {
      record[key] = form.elements.namedItem(key).value;
    });
    const request = generation;
    setBusy(true);
    try {
      await window.EADClientFaqs.save(record, editing?.recordId || "", editing?.revision || "", eadSessionToken);
      if (request !== generation || !currentUser) return;
      closeEditor();
      setBusy(false);
      await load("Question saved. ");
    } catch (error) {
      if (request !== generation || !currentUser) return;
      setStatus(`Could not save the question: ${error.message}`, true);
    } finally {
      if (request === generation) setBusy(false);
    }
  });

  addButton.addEventListener("click", () => edit());
  cancelButton.addEventListener("click", closeEditor);
  reloadButton.addEventListener("click", () => {
    if (!editor.hidden && !window.confirm("Discard the current FAQ edits and reload?")) return;
    load();
  });

  window.EADFaqAdmin = Object.freeze({
    load,
    reset() {
      generation += 1;
      loaded = false;
      records = [];
      closeEditor();
      tbody.replaceChildren();
      count.textContent = "";
      setStatus("");
      setBusy(false);
    }
  });
})();
