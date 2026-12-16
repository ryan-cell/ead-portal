(() => {
  const pendingRequests = new Map();
  let requestSequence = 0;

  function getEndpoint() {
    const endpoint = String(window.EAD_SHEETS_API_URL || "").trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(endpoint)) {
      throw new Error("Google Sheets is not connected yet. Deploy the Apps Script backend and set its /exec URL in google-sheets-config.js.");
    }
    return endpoint;
  }

  function send(action, values = {}) {
    const endpoint = getEndpoint();
    const requestNonce = window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : Array.from(window.crypto.getRandomValues(new Uint8Array(16)), (value) => value.toString(16).padStart(2, "0")).join("");
    const requestId = `${Date.now()}-${++requestSequence}-${requestNonce}`;
    const iframe = document.createElement("iframe");
    const form = document.createElement("form");
    iframe.name = `ead-sheets-${requestId}`;
    iframe.hidden = true;
    form.action = endpoint;
    form.method = "post";
    form.target = iframe.name;
    form.hidden = true;

    const payload = {
      ...values,
      action,
      requestId
    };
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "payload";
    input.value = JSON.stringify(payload);
    form.append(input);

    return new Promise((resolve, reject) => {
      const timeout = window.setTimeout(() => finish(new Error("The Google Sheets request timed out.")),
        action === "submitRequest" ? 90000 : 30000);
      function finish(error, response) {
        window.removeEventListener("message", onMessage);
        window.clearTimeout(timeout);
        pendingRequests.delete(requestId);
        form.remove();
        iframe.remove();
        if (error) reject(error);
        else if (!response?.ok) reject(new Error(response?.error || "The Google Sheets request failed."));
        else resolve(response.data);
      }

      function onMessage(event) {
        const responseFrame = iframe.contentWindow?.frames[0]?.frames[0];
        if (event.source !== responseFrame ||
            !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(event.origin)) return;
        const message = event.data;
        if (!message || message.requestId !== requestId) return;
        finish(null, message.response);
      }

      pendingRequests.set(requestId, finish);
      window.addEventListener("message", onMessage);
      document.body.append(iframe, form);
      form.submit();
    });
  }

  window.EADSheets = Object.freeze({ send });
})();
