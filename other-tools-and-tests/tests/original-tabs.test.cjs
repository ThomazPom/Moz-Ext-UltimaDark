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

test("marked tabs cannot acquire an early or connected content-script port", () => {
  const bg = fs.readFileSync(path.join(__dirname, "../../backgroundClass.js"), "utf8");
  const ctx = {originalTabs: tabs, uDarkExtendedContentScript: class {}};
  const proto = vm.runInNewContext(bg + "\nuDarkExtended.prototype", ctx);
  ctx.uDark = Object.assign(Object.create(proto), {connected_cs_ports: {}, info() {}});
  const special = {tabId: 7, frameId: 0};
  const normal = {tabId: 8, frameId: 0};
  const listeners = fs.readFileSync(path.join(__dirname, "../../Listeners.js"), "utf8");
  ctx.browser = {runtime:{getURL: path => path}};
  const handlers = vm.runInNewContext(listeners + "\nListeners", ctx);
  ctx.uDark.userSettings = {exclude_regex: /never-match/, embedsInheritanceBehavior: false};
  for (const details of [normal, special]) {
    details.url = "https://example.com/";
    ctx.uDark.setPort(details, {isWhiteList: true}); // Pre-existing placeholder.
    handlers.setEligibleRequestBeforeDataWL(details);
    handlers.setEligibleRequestBeforeDataBL(details);
  }
  assert.equal(ctx.uDark.getPort(normal).arrivingSoon, true);
  assert.equal(ctx.uDark.getPort(special), undefined);
  let disconnected = false;
  ctx.uDark.portConnected({name:"port-from-cs", sender:{tab:{id:7},frameId:0},
    disconnect() { disconnected = true; }});
  assert.equal(disconnected, true);
});
