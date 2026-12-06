// The tab ID determines rendering. Cache-Control only distinguishes representations
// when Firefox compares Vary metadata; it never grants an exemption by itself.
const originalTabs = {
  ids: new Set(),
  enabled: false,
  menuId: "open-original-tab",

  markRequest({tabId, requestHeaders}) {
    if (!originalTabs.ids.has(tabId)) return;
    const fields = requestHeaders.filter(h => h.name.toLowerCase() === "cache-control");
    if (!fields.length) {
      return {requestHeaders: [...requestHeaders, {name: "Cache-Control", value: "no-transform"}]};
    }

    // Only match complete directives: an extension directive can contain a
    // quoted comma or the string "no-transform" in its argument.
    for (const field of fields) {
      const value = field.value;
      if (typeof value !== "string") continue;
      for (const part of value.matchAll(/(?:[^",]|"(?:\\.|[^"\\])*")+/g)) {
        if (part[0].trim().toLowerCase() !== "no-transform") continue;
        const i = part.index + part[0].search(/\S/);
        field.value = value.slice(0, i) + (value[i] === "n" ? "N" : "n") + value.slice(i + 1);
        return {requestHeaders};
      }
    }
    const last = fields[fields.length - 1];
    if (typeof last.value !== "string") return;
    last.value = last.value.trim() ? last.value + ", no-transform" : "no-transform";
    return {requestHeaders};
  },

  varyResponse({responseHeaders}) {
    const fields = responseHeaders.filter(h => h.name.toLowerCase() === "vary");
    if (fields.some(h => typeof h.value !== "string" || h.value.split(",").some(name =>
      ["*", "cache-control"].includes(name.trim().toLowerCase())))) return;
    const field = fields[fields.length - 1];
    if (field) field.value = field.value.trim() ? field.value + ", Cache-Control" : "Cache-Control";
    else responseHeaders.push({name: "Vary", value: "Cache-Control"});
    return {responseHeaders};
  },

  async open(source, url) {
    // Existing fresh entries may predate Vary. Wait for the settings update
    // (including its usual cache flush) before the first special navigation.
    await uDark.listenerUpdateQueue;
    if (!this.enabled || !source || !/^https?:\/\//i.test(url)) return;
    const options = {windowId: source.windowId, index: source.index + 1,
      openerTabId: source.id, url: "about:blank"};
    if (source.cookieStoreId) options.cookieStoreId = source.cookieStoreId;
    const tab = await browser.tabs.create(options);
    if (!this.enabled) {
      await browser.tabs.remove(tab.id);
      return;
    }
    this.ids.add(tab.id);
    uDark.deletePort({tabId: tab.id, frameId: 0});
    try {
      await browser.tabs.update(tab.id, {url});
    } catch (error) {
      this.ids.delete(tab.id);
      await browser.tabs.remove(tab.id).catch(() => {});
      throw error;
    }
  },

  install() {
    browser.tabs.onRemoved.addListener(id => this.ids.delete(id));
    browser.menus?.onClicked.addListener((info, tab) => {
      if (info.menuItemId === this.menuId) return this.open(tab, info.linkUrl || tab.url);
    });
    browser.commands?.onCommand.addListener(async (name, tab) => {
      if (name !== this.menuId || !this.enabled) return;
      tab ??= (await browser.tabs.query({active: true, currentWindow: true}))[0];
      return this.open(tab, tab?.url);
    });
    browser.runtime.onMessage.addListener((msg, sender) => {
      if (msg === this.menuId && sender.url?.split("?")[0] === browser.runtime.getURL("popup/popup.html")) {
        return browser.tabs.query({active: true, currentWindow: true}).then(([tab]) => this.open(tab, tab?.url));
      }
    });
  },

  async registerDocumentScripts(contentScript, engine) {
    // URL-based content script registration cannot distinguish two tabs at
    // the same URL. Keep the normal document_start registration when off.
    const readSource = file => fetch(browser.runtime.getURL(file)).then(response => {
      if (!response.ok) throw new Error("Cannot load " + file);
      return response.text();
    });
    const [core, content, overrides] = await Promise.all(
      ["background.js", "contentScriptClass.js", "websitesOverrideScript.js"].map(readSource));
    const nativeMainWorld = engine.browserInfo.Mozilla_Firefox >= 128;
    const activate = JSON.stringify("ud-document-" + crypto.randomUUID());
    const ready = JSON.stringify("ud-ready-" + crypto.randomUUID());

    if (nativeMainWorld) {
      // Only safe, public settings enter the page world. The activation event
      // carries no data and has no access to extension APIs.
      const settings = JSON.stringify(engine.getSafeUserSettings(engine.userSettings));
      await engine.registerCS({world: "MAIN", js: [{code: `
        document.addEventListener(${activate}, () => {
          class uDarkExtended { install() { uDark.userSettings = ${settings}; } }
          ${core}
          ${overrides}
          WebsitesOverrideScript.override_website();
        }, {once: true});
        document.dispatchEvent(new Event(${ready}));
      `}]});
    }
    const frameCSS = JSON.stringify(contentScript.css[0].code);
    const topCSS = JSON.stringify(engine.inject_css_override_top_only);
    await engine.registerCS({js: [{code: `
      (() => {
        ${content}
        const allowed = uDarkExtendedContentScript.prototype.askSynchronousBackground(
          "isParentUDark", true, {}, "enableDocument");
        if (!allowed) return;
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(${frameCSS} + (window === window.top ? ${topCSS} : ""));
        document.adoptedStyleSheets.push(sheet);
        ${nativeMainWorld ? `
          window.world_injection_available = 1;
          const activateMain = () => document.dispatchEvent(new Event(${activate}));
          document.addEventListener(${ready}, activateMain, {once: true});
          activateMain();
        ` : overrides}
        const uDarkExtended = uDarkExtendedContentScript;
        window.userSettings = ${JSON.stringify(engine.userSettings)};
        ${core}
      })();
    `}]});
  },

  async configure(enabled) {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    const api = browser.webRequest;
    if (enabled) {
      const filter = {urls: ["http://*/*", "https://*/*"]};
      api.onBeforeSendHeaders.addListener(this.markRequest, filter, ["blocking", "requestHeaders"]);
      api.onHeadersReceived.addListener(this.varyResponse, filter, ["blocking", "responseHeaders"]);
      browser.menus?.create({id: this.menuId, title: "Open in a non-UltimaDark tab",
        contexts: ["page", "link"], documentUrlPatterns: filter.urls});
    } else {
      this.ids.clear();
      api.onBeforeSendHeaders.removeListener(this.markRequest);
      api.onHeadersReceived.removeListener(this.varyResponse);
      if (browser.menus) await browser.menus.remove(this.menuId);
    }
  },
};
