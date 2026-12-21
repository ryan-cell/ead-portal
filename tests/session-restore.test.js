const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const bootstrap = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function startPage(values = {}, storageError = null, hash = "") {
  const classes = new Set();
  const messages = [];
  let onLoad;
  const context = {
    sessionStorage: {
      getItem(key) {
        if (storageError) throw storageError;
        return values[key] || null;
      }
    },
    document: {
      documentElement: {
        classList: {
          add: (value) => classes.add(value),
          remove: (value) => classes.delete(value),
          contains: (value) => classes.has(value)
        }
      }
    },
    window: { location: { hash }, addEventListener: (event, callback) => { if (event === "load") onLoad = callback; } },
    console: { warn: (...args) => messages.push(args), error: (...args) => messages.push(args) }
  };
  vm.runInNewContext(bootstrap, context);
  return { classes, messages, onLoad };
}

test("saved staff sessions hide the public view until restoration starts", () => {
  for (const key of ["ead-portal-session", "ead-preview-session-v1"]) {
    const page = startPage({ [key]: "saved" });
    assert.equal(page.classes.has("restoring-staff-session"), true);
    page.onLoad();
    assert.equal(page.classes.has("restoring-staff-session"), false);
    assert.match(page.messages[0][0], /Could not initialize/);
  }
});

test("anonymous users and unavailable storage do not hide the public view", () => {
  const anonymous = startPage();
  assert.equal(anonymous.classes.has("restoring-staff-session"), false);
  assert.equal(anonymous.onLoad, undefined);
  const unavailable = startPage({}, new Error("storage blocked"));
  assert.equal(unavailable.classes.has("restoring-staff-session"), false);
  assert.match(unavailable.messages[0][0], /Could not check/);
});

test("the public forms link does not hide the form list for a saved staff session", () => {
  const page = startPage({ "ead-preview-session-v1": "saved" }, null, "#public-request-title");
  assert.equal(page.classes.has("restoring-staff-session"), false);
  assert.equal(page.onLoad, undefined);
});
