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

  // The two registered worlds can start in either order. Only the isolated
  // world can ask the background which tab owns this document.
  documentGate(frameCSS, topCSS) {
    const activate = JSON.stringify("ud-activate-" + crypto.randomUUID());
    const ready = JSON.stringify("ud-ready-" + crypto.randomUUID());
    return {
      isolated: `
        uDarkExtendedContentScript.deferStartup = !uDarkExtendedContentScript.prototype
          .askSynchronousBackground("isParentUDark", true, {}, "enableDocument");
        if (!uDarkExtendedContentScript.deferStartup) {
          const sheet = new CSSStyleSheet();
          sheet.replaceSync(${JSON.stringify(frameCSS)} + (window === window.top ? ${JSON.stringify(topCSS)} : ""));
          document.adoptedStyleSheets.push(sheet);
          if (window.world_injection_available) {
            const activateMain = () => document.dispatchEvent(new Event(${activate}));
            document.addEventListener(${ready}, activateMain, {once: true});
            activateMain();
          }
        }`,
      main: `
        document.addEventListener(${activate}, () => {
          startUltimaDark();
          WebsitesOverrideScript.override_website();
        }, {once: true});
        document.dispatchEvent(new Event(${ready}));`,
    };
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
