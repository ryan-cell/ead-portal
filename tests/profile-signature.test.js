const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const helper = source.slice(source.indexOf("function removeProfileSignatureBackground("),
  source.indexOf("async function prepareProfileSignature("));
const removeBackground = vm.runInNewContext(`${helper}\nremoveProfileSignatureBackground`);

test("signature processing removes light backgrounds and preserves ink and transparency", () => {
  const image = {
    width: 4, height: 1,
    data: new Uint8ClampedArray([
      255, 255, 255, 255,
      0, 0, 0, 255,
      220, 220, 220, 255,
      0, 0, 0, 0
    ])
  };
  const bounds = removeBackground(image);
  assert.deepEqual({ ...bounds }, { left: 1, top: 0, width: 2, height: 1 });
  assert.equal(image.data[3], 0);
  assert.deepEqual(Array.from(image.data.slice(4, 8)), [23, 36, 59, 255]);
  assert.ok(image.data[11] > 0 && image.data[11] < 255);
  assert.equal(image.data[15], 0);
});

test("a blank light image contains no signature", () => {
  const image = { width: 2, height: 1, data: new Uint8ClampedArray([255, 255, 255, 255, 250, 250, 250, 255]) };
  assert.equal(removeBackground(image), null);
});
