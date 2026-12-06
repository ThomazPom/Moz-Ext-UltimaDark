const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {test} = require("node:test");
const source = fs.readFileSync(path.join(__dirname, "../../originalTabs.js"), "utf8");
const tabs = vm.runInNewContext(source + "\noriginalTabs");
tabs.ids.add(7);

function request(value, tabId = 7) {
  const requestHeaders = value === undefined ? [] : [{name: "Cache-Control", value}];
  const changed = tabs.markRequest({tabId, requestHeaders});
  return (changed?.requestHeaders ?? requestHeaders)[0]?.value;
}

test("only marked tabs change outgoing requests", () => {
  for (const id of [-1, 0, 5]) {
    for (const value of [undefined, "no-cache", "no-transform"]) {
      assert.equal(request(value, id), value);
    }
  }
});

test("mark an original tab without replacing its cache directives", () => {
  assert.equal(request(undefined), "no-transform");
  assert.equal(request("max-age=0"), "max-age=0, no-transform");
  assert.equal(request("no-transform"), "No-transform");
  assert.equal(request("No-Transform"), "no-Transform");
  assert.equal(request("max-age=0, NO-TRANSFORM"), "max-age=0, nO-TRANSFORM");
  assert.equal(request('custom="x,no-transform,y"'), 'custom="x,no-transform,y", no-transform');
});

test("extend Vary once, preserving existing fields and the wildcard", () => {
  const fields = [{name: "Vary", value: "Accept-Encoding"}];
  tabs.varyResponse({responseHeaders:fields});
  assert.equal(fields[0].value, "Accept-Encoding, Cache-Control");
  assert.equal(tabs.varyResponse({responseHeaders:fields}), undefined);
  assert.equal(tabs.varyResponse({responseHeaders:[{name:"VARY",value:"*"}]}), undefined);
  assert.equal(tabs.varyResponse({responseHeaders:[]}).responseHeaders[0].value, "Cache-Control");
});
