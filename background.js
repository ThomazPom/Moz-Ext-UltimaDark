

class uDarkC extends uDarkExtended {

  overrideEncodeCharsetForCSS = "utf-8"; /*// We can safely re-encode CSS as UTF-8 with a BOM,
  // ignoring original charset / @charset or charset attribute.
  // This fixes all CSS `content` encoding issues elegantly */
  exportFunction = f => f; // Emulate the exportFunction function of the content script to avoid many ternary operators
  logPrefix = "UltimaDark:";
  log(...args) {
    console.log("%c" + this.logPrefix, "color:white;font-weight:bolder", ...args);
  };
  warn(...args) {
    console.warn("%c" + this.logPrefix, "color:yellow;font-weight:bolder", ...args);
  }
  error(text, ...args) {
    console.error("%c" + this.logPrefix, "color:red;font-weight:bolder", ...args, new Error(text));
  }
  info(...args) {
    console.info("%c" + this.logPrefix, "color:lightblue;font-weight:bolder", ...args);
  }

  success(...args) {
    console.log("%c" + this.logPrefix, "color:lightgreen;font-weight:bolder", ...args);
  }
  keypoint(...args) {
    console.info("%c" + this.logPrefix, "color:lime;font-weight:bolder;font-size:14px", ...args);
  }
  static CSS_COLOR_NAMES = [
    //"currentcolor",
    "AliceBlue", "AntiqueWhite", "Aqua", "Aquamarine", "Azure", "Beige", "Bisque", "Black", "BlanchedAlmond", "Blue", "BlueViolet", "Brown", "BurlyWood", "CadetBlue", "Chartreuse", "Chocolate", "Coral", "CornflowerBlue", "Cornsilk", "Crimson", "Cyan", "DarkBlue", "DarkCyan", "DarkGoldenRod", "DarkGray", "DarkGrey", "DarkGreen", "DarkKhaki", "DarkMagenta", "DarkOliveGreen", "DarkOrange", "DarkOrchid", "DarkRed", "DarkSalmon", "DarkSeaGreen", "DarkSlateBlue", "DarkSlateGray", "DarkSlateGrey", "DarkTurquoise", "DarkViolet", "DeepPink", "DeepSkyBlue", "DimGray", "DimGrey", "DodgerBlue", "FireBrick", "FloralWhite", "ForestGreen", "Fuchsia", "Gainsboro", "GhostWhite", "Gold", "GoldenRod", "Gray", "Grey", "Green", "GreenYellow", "HoneyDew", "HotPink", "IndianRed", "Indigo", "Ivory", "Khaki", "Lavender", "LavenderBlush", "LawnGreen", "LemonChiffon", "LightBlue", "LightCoral", "LightCyan", "LightGoldenRodYellow", "LightGray", "LightGrey", "LightGreen", "LightPink", "LightSalmon", "LightSeaGreen", "LightSkyBlue", "LightSlateGray", "LightSlateGrey", "LightSteelBlue", "LightYellow", "Lime", "LimeGreen", "Linen", "Magenta", "Maroon", "MediumAquaMarine", "MediumBlue", "MediumOrchid", "MediumPurple", "MediumSeaGreen", "MediumSlateBlue", "MediumSpringGreen", "MediumTurquoise", "MediumVioletRed", "MidnightBlue", "MintCream", "MistyRose", "Moccasin", "NavajoWhite", "Navy", "OldLace", "Olive", "OliveDrab", "Orange", "OrangeRed", "Orchid", "PaleGoldenRod", "PaleGreen", "PaleTurquoise", "PaleVioletRed", "PapayaWhip", "PeachPuff", "Peru", "Pink", "Plum", "PowderBlue", "Purple", "RebeccaPurple", "Red", "RosyBrown", "RoyalBlue", "SaddleBrown", "Salmon", "SandyBrown", "SeaGreen", "SeaShell", "Sienna", "Silver", "SkyBlue", "SlateBlue", "SlateGray", "SlateGrey", "Snow", "SpringGreen", "SteelBlue", "Tan", "Teal", "Thistle", "Tomato", "Turquoise", "Violet", "Wheat", "White", "WhiteSmoke", "Yellow", "YellowGreen"]
  static SHORTHANDS = ["all", "animation", "animation-range", "background", "border", "border-block", "border-block-end", "border-block-start", "border-bottom", "border-color", "border-image", "border-inline", "border-inline-end", "border-inline-start", "border-left", "border-radius", "border-right", "border-style", "border-top", "border-width", "column-rule", "columns", "contain-intrinsic-size", "container", "flex", "flex-flow", "font", "font-synthesis", "font-variant", "gap", "grid", "grid-area", "grid-column", "grid-row", "grid-template", "inset", "inset-block", "inset-inline", "list-style", "margin", "margin-block", "margin-inline", "mask", "mask-border", "offset", "outline", "overflow", "overscroll-behavior", "padding", "padding-block", "padding-inline", "place-content", "place-items", "place-self", "position-try", "scroll-margin", "scroll-margin-block", "scroll-margin-inline", "scroll-padding", "scroll-padding-block", "scroll-padding-inline", "scroll-timeline", "text-decoration", "text-emphasis", "text-wrap", "transition"]
    .map(s => `(?:-moz-|-webkit-|-ms-)?${s}`); // Add vendor prefixes
  static TAGS_TO_PROTECT = ["head",// "html", "body", "frameset", "frame",
    // We stopped using this for backend, since for https://myanimelist.net/manga/1 being broken we stoped to encapsulate. In theory we parse exactly as the final rendering. 
    "table", // Protecting inner elements of <table> creates the situation where we need to protect table too, logically
    "tr", "thead", "th", "tfoot", "td", "tbody", "col", "colgroup", "caption" // However pn front side, users can insert TR in tables and parser would not understand ortphans table inner elements and keep only their text content
  ]
  static safeExportKeys = [ // Keys that can be exported to the client page without compromising security or confidentiality
    "cacheEnabled",
    "serviceWorkersEnabled",
    "imageEditionEnabled",
    "foregroundBordersEnabled",
    "min_bright_fg",
    "max_bright_fg",
    "min_bright_bg_trigger",
    "max_bright_bg",
    "min_bright_bg",
    "bg_negative_modifier",
    "fg_negative_modifier",
  ];



  nonConnectedImagesAndSources = new Set();
  lateConnectionReferences = new WeakMap();
  lateConnectionStates = new WeakMap();
  lateConnectionErrorTargets = new WeakSet();
  lateConnectionErrorCaptureInstalled = false;
  lateConnectionModifier = "data:text/ud-late-connection;";
  lateConnectionStageByHost = new WeakMap();
  lateConnectionStageByRoot = new WeakMap();
  lateConnectionActiveStages = new Set();
  lateConnectionStagingFacadeInstalled = false;
  static CSS_COLOR_FUNCTIONS = ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "color", "color-mix", "oklch", "oklab"]
  shortHandRegex = new RegExp(`(?<![\\w-])(${uDarkC.SHORTHANDS.join("|")})([\s\t]*:)`, "gi") // The \t is probably not needed, as \s includes it
  tagsToProtectRegex = new RegExp(`(</?)(${uDarkC.TAGS_TO_PROTECT.join("|")})(?![\\w-])`, "gi")
  // How much the color syntax can be complex: https://developer.mozilla.org/en-US/docs/Web/CSS/color_value#formal_syntax
  fastColorRegex = new RegExp(`(?<![\\w-])(${uDarkC.CSS_COLOR_FUNCTIONS.join("|")})\\(.*?\\)`, "gi")

  static colorWorkSource = {
    canvasWidth: 5,
    canvasHeight: 3,
  }
  colorWork = {
    canvasContext: (() => {

      let canvas = document instanceof XMLDocument ?
        new OffscreenCanvas(5, 3) // Canvas in XMLDocuments does not have a getContext method. Using OffscreenCanvas instead.
        //Even using a DomPArser has no advantages, Canvas & CanvasText colors are not recognized in XML documents
        : Object.assign(document.createElement("canvas"), { width: 5, height: 3 });
      return canvas.getContext("2d")
    })()

  }
  attributes_function_map = {
    "color": (r, g, b, a, render, elem) => {
      elem.style.p_ud_setProperty("--ud-html4-color", uDark.revert_rgba(r, g, b, a, render));
      elem.setAttribute("ud-html4-support", true);
      elem.removeAttribute("color");
    },
    "text": "color",
    "bgcolor": this.rgba
  }

  colorRegex = new RegExp(`(?<![\\w-])(?:${uDarkC.CSS_COLOR_FUNCTIONS.join("|")})` + uDarkC.generateNestedParenthesisRegexNC(10), "gi")
  variableRegex = new RegExp(`(?<![\\w-])(?:${["var"].join("|")})` + uDarkC.generateNestedParenthesisRegexNC(10), "gi")
  imageSetRegex = new RegExp(`(?<![\\w-])(?:${["image-set"].join("|")})` + uDarkC.generateNestedParenthesisRegexNC(10), "gi")
  parenthesisRegex = new RegExp(uDarkC.generateNestedParenthesisRegexNC(10), "gi")
  hexadecimalColorsRegex = /#[0-9a-f]{3,4}(?:[0-9a-f]{2})?(?:[0-9a-f]{2})?/gi // hexadecimal colors
  cssSwitchOffString = ":root { --ud-bg-css-switchoff:off }"
  // Cant't use \b because of the possibility of a - next to the identifier, it's a word character
  namedColorsRegex = (new RegExp(`(?<![\\w-])(${uDarkC.CSS_COLOR_NAMES.join("|")})(?![\\w-])`, "gi"))
  quotedContentRegex = /'.+?(?<!\\)'|(".+?(?<!\\)")/g
  regex_search_for_url = /url\("(.+?)(?<!\\)("\))/g
  regex_search_for_url_raw = /url\(\s*?(('.+?(?<!\\)'|(".+?(?<!\\)")|[^\)'"]*)\s*?)\)/gsi
  background_match = /background|sprite|(?<![a-z])(bg|box|panel|fond|fundo|bck)(?![a-z])/i
  logo_match = /nav|avatar|logo|icon|alert|notif|cart|menu|tooltip|dropdown|control/i
  background_color_css_properties_regex = /color|fill|(?:box|text)-shadow|border|^background(?:-image|-color)?$|^--ud-ptd-background/ // Background images can contain colors // css properties that are background colors

  exactAtRuleProtect = true
  matchAllCssCommentsRegex = /\/\*[^*]*\*+([^/*][^*]*\*+)*\/|\/\*[^*]*\*+([^/*][^*]*\*+)*|\/\*[^*]*(\*+[^/*][^*]*)*/g
  // At-rules : https://developer.mozilla.org/fr/docs/Web/CSS/At-rule

  // @charset, @import or @namespace, followed by some space or \n, followed by some content, followed by a code block a semicolon; or end of STRING
  // Surpisingly and fortunately end of LINE does not delimits the end of the at-rule and forces devs & minifers either to add a ; or end of STRING 
  // which and fortunately simplifies a LOT the handling 
  // See https://www.w3.org/TR/css-syntax-3/#block-at-rule ( Block at-rules )
  // 'm' flag is not set on purpose to avoid matching $ as a line end, and keeping it at end of STRING
  // Content must not be interupted while between quotes or parenthesis.
  // It wont break on string ("te\"st") or this one('te\'st') or @import ('abc\)d;s'); thanks to
  // priority matches (\\\)) and (\\') and (\\")  
  //-------------------v-Rule name----space or-CR--v-----v--Protected values-v----v-the content dot
  cssAtRulesRegex = /@(charset|import|namespace)(\n|\s)+((\((\\\)|.)+?\))|("(\\"|.)+?")|('(\\'|.)+?')|.)+?({.+?}|;|$)/gs

  direct_window_export = true
  general_cache = new Map()
  CSSCommentAnchors = class {
    constructor(css) {
      this.originalCss = css;
      this.cleanCss = "";
      this.comments = [];
      this.anchorAttribute = "data-ud-comment-anchor";
      while (css.includes(`[${this.anchorAttribute}`)) {
        this.anchorAttribute += "-x";
      }
      this.scan();
    }

    mergeWithCssRules(cssRules) {
      const prefix = `[${this.anchorAttribute}="`;

      return cssRules.map(rule => {
        const selector = rule && rule.selectorText;
        const isAnchor = typeof selector === "string" &&
          selector.startsWith(prefix) &&
          selector.endsWith('"]');
        const indexText = isAnchor
          ? selector.slice(prefix.length, -2)
          : "";

        if (/^\d+$/.test(indexText)) {
          const comment = this.comments[Number(indexText)];

          if (comment !== undefined) {
            return {
              type: "comment",
              cssText: comment,
            };
          }
        }

        return rule;
      });
    }

    scan() {
      const css = this.originalCss;
      const out = [];

      let i = 0;
      let depth = 0;
      let lastSignificant = "SOF";
      // SOF | RULE_END | COMMENT_TOP | OTHER

      const isWhitespace = ch =>
        ch === " " || ch === "\n" || ch === "\r" || ch === "\t" || ch === "\f";

      const isNewline = ch =>
        ch === "\n" || ch === "\r" || ch === "\f";

      const whitespaceLike = text =>
        text.replace(/[^\n\r]/g, " ");

      const consumeString = quote => {
        const start = i;
        i++;

        while (i < css.length) {
          const ch = css[i];

          if (ch === "\\") {
            i += 2;
            continue;
          }

          i++;

          if (ch === quote) break;
          if (isNewline(ch)) break;
        }

        out.push(css.slice(start, i));

        if (depth === 0) {
          lastSignificant = "OTHER";
        }
      };

      const consumeComment = () => {
        const start = i;
        const end = css.indexOf("*/", i + 2);

        if (end === -1) {
          out.push(css.slice(i));
          i = css.length;
          return;
        }

        const text = css.slice(start, end + 2);

        const topLevelComment =
          depth === 0 &&
          (
            lastSignificant === "SOF" ||
            lastSignificant === "RULE_END" ||
            lastSignificant === "COMMENT_TOP"
          );

        if (topLevelComment) {
          const commentIndex = this.comments.push(text) - 1;
          out.push(
            `[${this.anchorAttribute}="${commentIndex}"] {}`
          );

          lastSignificant = "COMMENT_TOP";
        } else {
          out.push(whitespaceLike(text));
          lastSignificant = "OTHER";
        }

        i = end + 2;
      };

      while (i < css.length) {
        const ch = css[i];
        const next = css[i + 1];

        if (ch === '"' || ch === "'") {
          consumeString(ch);
          continue;
        }

        if (ch === "/" && next === "*") {
          consumeComment();
          continue;
        }

        if (ch === "{") {
          depth++;
          out.push(ch);
          lastSignificant = "OTHER";
          i++;
          continue;
        }

        if (ch === "}") {
          out.push(ch);

          if (depth > 0) depth--;

          if (depth === 0) {
            lastSignificant = "RULE_END";
          }

          i++;
          continue;
        }

        if (ch === ";" && depth === 0) {
          out.push(ch);
          lastSignificant = "RULE_END";
          i++;
          continue;
        }

        if (depth === 0 && !isWhitespace(ch)) {
          lastSignificant = "OTHER";
        }

        out.push(ch);
        i++;
      }

      this.cleanCss = out.join("");
    }
  }
  userSettings = { // Default user settings
    isEnabled: true,
    inclusionPatterns: ["<all_urls>", "*://*/*", "https://*.w3schools.com/*"].join('\n'),
    exclusionPatterns: ["*://example.com/*"].join('\n'),
    min_bright_fg: 0.65, // Text with luminance  under this value will be brightened
    max_bright_fg: 1, // Text over this value will be darkened
    min_bright_bg_trigger: 0.2, // backgrounds with luminace under this value will remain as is
    min_bright_bg: 0.1, // background with value over min_bright_bg_trigger will be darkened from this value up to max_bright_bg
    max_bright_bg: 0.4, // background with value over min_bright_bg_trigger will be darkened from min_bright_bg up to this value
    bg_negative_modifier: 0, // handy transformer for OLED displays : modifier for background colors
    fg_negative_modifier: 0, // Handy transformer for OLED displays : modifier for foreground colors
    foregroundBordersEnabled: false, // Transform border colors as foreground colors for a brighter outline effect
    precisionNumber: 2,
    preserve_comments: true,
    cacheEnabled: false, // Enable or disable caching
    inject_css_suggestedimageEditionEnabled: true, // Enable or disable image edition
    serviceWorkersEnabled: false, // Enable or disable service workers
    imageEditionEnabled: true, // Enable or disable image edition
    autoRefreshOnToggle: false,
    autoRefreshOnAnySettingChange: false,
    headlessShortcutToggleEnabled: false,
    embedsInheritanceBehavior: false, // Whether to apply uDark to embeds (like iframes) based on the parent page settings

    //Image working model
    imageDecisionLogic: "pooledHeuristic", // from concat.js : pooledAI, pooledHeuristic, native, nativeOldSlow, bench ..
    pooledWorkersEnabled: true, // Use pooled workers by default

    // Sync settings (these flags themselves are always stored in local only)
    syncSettingsEnabled: false, // Sync scalar settings across devices via Firefox Sync
    syncListsEnabled: false, // Sync inclusion/exclusion lists across devices via Firefox Sync
  }
  defaultSettings = { ...this.userSettings }

  // Keys that must never leave storage.local (sync flags themselves, transient state, etc.)
  static localOnlyKeys = ["syncSettingsEnabled", "syncListsEnabled"]

  // Keys that are synced as lists (union-merged across devices) rather than overwritten
  static syncableListKeys = ["inclusionPatterns", "exclusionPatterns"]

  // All other userSettings keys are syncable scalar settings (derived automatically)
  static get syncableSettingsKeys() {
    return Object.keys(uDark.defaultSettings).filter(k =>
      !uDarkC.localOnlyKeys.includes(k) && !uDarkC.syncableListKeys.includes(k)
    );
  }

  getSafeUserSettings(usedSettings) {

    return uDarkC.safeExportKeys.reduce((obj, key) => {
      obj[key] = usedSettings[key];
      return obj;
    }, {});

  }
  getSettings(resolve) {
    browser.storage.local.get(null, function (localRes) {
      Object.assign(uDark.userSettings, localRes);
      // If sync is enabled, overlay synced values on top of local
      const needsSyncSettings = localRes.syncSettingsEnabled;
      const needsSyncLists = localRes.syncListsEnabled;
      if (needsSyncSettings || needsSyncLists) {
        browser.storage.sync.get(null, function (syncRes) {
          if (needsSyncSettings) {
            for (const key of uDarkC.syncableSettingsKeys) {
              if (syncRes[key] !== undefined) uDark.userSettings[key] = syncRes[key];
            }
          }
          if (needsSyncLists) {
            for (const key of uDarkC.syncableListKeys) {
              if (syncRes[key] !== undefined) uDark.userSettings[key] = syncRes[key];
            }
          }
          resolve(uDark.userSettings);
        });
      } else {
        resolve(localRes);
      }
    });
  }
  byPassCSPNonce = "8IBTHwOdqNKAWeKl7plt8g=="
  imageSrcInfoMarker = "_uDark"
  imageWorkerJsFile = {
    pooledAI: "imageWorker/imageWorkerBundle-pooledAI.js",
    pooledBench: "imageWorker/imageWorkerBundle-pooledBench.js",
    pooledHeuristic: "imageWorker/imageWorkerBundle-pooledHeuristic.js",
    native: "imageWorker/imageWorkerBundle-native.js",
    native_old: "imageWorker/imageWorker-old.js",
    // native: "imageWorker/imageWorkerBundle-nativeOldSlow.js",
  }
  foreground_color_css_properties = ["color", "caret-color"] // css properties that are foreground colors;, putting caret-color or any other property will edit the caret color with lightening and preventing the caret from being darkened
  foreground_complex_color_css_properties = []
  foreground_border_properties = [
    "border", "border-color",
    "border-top", "border-top-color",
    "border-right", "border-right-color",
    "border-bottom", "border-bottom-color",
    "border-left", "border-left-color",
    "border-block", "border-block-color",
    "border-block-start", "border-block-start-color",
    "border-block-end", "border-block-end-color",
    "border-inline", "border-inline-color",
    "border-inline-start", "border-inline-start-color",
    "border-inline-end", "border-inline-end-color",
  ]


  static generateNestedParenthesisRegex(depth) { // Generates a regex that matches nested parenthesis
    if (depth === 1) {
      return "\\((.)*?\\)";
    }
    return `\\((${uDarkC.generateNestedParenthesisRegex(depth - 1)}|.)*?\\)`;
  }
  static generateNestedParenthesisRegexNC(depth) { // Generates a regex that matches nested parenthesis, non-capturing
    // It's broken by (((')')). If someday we encounter this we'll consider fixing it
    if (depth === 1) {
      return "\\(.*?\\)";
    }
    return `\\((?:${uDarkC.generateNestedParenthesisRegexNC(depth - 1)}|.)*?\\)`;
  }

  css_properties_wording_action_dict = {
    "mix-blend-mode": {
      replace: ["multiply", "normal"]
    },
    "scrollbar-color": {
      remove: 1
    },
    "color-scheme": {
      replace: ["light", "dark"]
    },

    "fill": {

      // TODO: Needs rework since we replaced prefix_fg_vars by prefix_vars
      callBacks: [(cssStyle, cssRule, details, options) => {

        let value = cssStyle.getPropertyValue("fill");
        this.edit_all_cssRule_colors_cb(cssRule, "color", value, options, {
          key_prefix: "--ud-fg--fill-",
          l_var: "--uDark_transform_lighten",
          fastValue0: true
        })

      }]
    },
    // "mask-image": {
    //   stickConcatToPropery: {
    //     sValue: "url(",
    //     rKey: "filter",
    //     stick: "brightness(10)"
    //   }
    // },
    "background-image": {
      callBacks: [this.edit_css_urls]
    },
    "background": {
      callBacks: [this.edit_css_urls]
    },
    "--ud-ptd-background": {
      variables: {
        property: "--ud-ptd-background",
        regex: this.regex_search_for_url_raw,
        use_other_property: "background-image",
        originalProperty: "background"
      },
      callBacks: [this.edit_css_urls]
    },

    // Not good for wayback machine time selector
    // "color":{ stickConcatToPropery: {sValue:"(",rKey:"mix-blend-mode", stick:"difference"}}, // Not good for wayback machine time selector
    // "position":{ stickConcatToPropery: {sValue:"fixed",rKey:"filter", stick:"contrast(110%)"}}, // Not good for wayback machine time selector
  }
  /* 
  Took comments from w3.org/csswg-drafts/css-syntax-3/#comments
  First part: \/\*[^*]*\*+([^/*][^*]*\*+)*\/ — This matches valid CSS comments.
  Second part: \/\*[^*]*\*+([^/*][^*]*\*+)* — This matches incomplete comments that look like they are improperly closed (badcomment1).
  Third part: \/\*[^*]*(\*+[^/*][^*]*)* — This also matches another form of incomplete comments (badcomment2).
  */
  edit_css(cssStyleSheet, details, options = {}) {
    if (!details) {
      details = {};
    }
    if (!details.transientCache) {
      details.transientCache = new Map();
    }
    uDark.edit_cssRules(cssStyleSheet.cssRules, details, options);
  }

  str_protect(str, regexSearch, protectWith) {
    // sore values into an array:
    var values = str.match(regexSearch);
    if (values) {
      str = str.replace(regexSearch, protectWith);
    }
    return {
      str,
      values,
      protectWith
    };
  }
  str_unprotect(str, protection) {
    if (protection.values) {
      protection.values.forEach((value, index) => {
        // I've learnt the hard way to care about some $' or $1 the protected value:
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace#specifying_a_string_as_the_replacement
        // This is why we use a function to replace the protected value
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace#specifying_a_function_as_the_replacement
        str = str.replace(protection.protectWith, () => value);
      })
    }
    return str;
  }
  str_protect_numbered(str, regexSearch, protectWith, condition = true) {
    // sore values into an array:
    if (!condition) {
      return false;
    }
    var values = str.match(regexSearch);
    if (values) {
      let index = 0;
      str = str.replace(regexSearch, function (match, g1) {
        return protectWith.replace("{index}", index++);
      });
    }
    return {
      str,
      values,
      protectWith
    };
  }
  str_unprotect_numbered(str, protection, condition = true) {
    if (protection.values && condition) {
      protection.values.forEach((value, index) => {
        // I've learnt the hard way tto care about some $' or $1 the protected value:
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace#specifying_a_string_as_the_replacement
        // This is why we use a function to replace the protected value
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace#specifying_a_function_as_the_replacement

        str = str.replace(protection.protectWith.replace("{index}", index), () => value);
      })
    }
    return str;
  }
  sRGBtoLin(colorChannel) {
    // Send this function a decimal sRGB gamma encoded color value
    // between 0.0 and 1.0, and it returns a linearized value.

    if (colorChannel <= 0.04045) {
      return colorChannel / 12.92;
    } else {
      return Math.pow(((colorChannel + 0.055) / 1.055), 2.4);
    }
  }
  getLuminance(r, g, b) {
    return (0.2126 * uDark.sRGBtoLin(r / 255) + 0.7152 * uDark.sRGBtoLin(g / 255) + 0.0722 * uDark.sRGBtoLin(b / 255));
  }
  getPerceivedLightness(r, g, b) {
    return uDark.YtoLstar(uDark.getLuminance(r, g, b));
  }
  getPerceivedLightness_approx(r, g, b) {
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  YtoLstar(Y) {
    // Send this function a luminance value between 0.0 and 1.0,
    // and it returns L* which is "perceptual lightness"

    if (Y <= (216 / 24389)) { // The CIE standard states 0.008856 but 216/24389 is the intent for 0.008856451679036
      return Y * (24389 / 27); // The CIE standard states 903.3, but 24389/27 is the intent, making 903.296296296296296
    } else {
      return Math.pow(Y, (1 / 3)) * 116 - 16;
    }
  }
  search_container_logo(element, notableInfos) {

    let parent = (element.parentNode || element)
    parent = (parent.parentNode || parent)
    return uDark.logo_match.test(parent.outerHTML + notableInfos.uDark_cssClass)
  }
  search_clickable_parent(documentElement, selectorText) {
    return documentElement.querySelector(`a ${selectorText},button ${selectorText}`);
  }
  search_logo_match(documentElement, selectorText) {
    return documentElement.querySelector(`a[href*=index] ${selectorText},a[href*=logo] ${selectorText}, a[href*=icon] ${selectorText},a[href='/'] ${selectorText}`);
  }
  image_element_strip_late_connection(value) {
    return String(value || "").replaceAll(uDark.lateConnectionModifier, "");
  }
  image_element_restore_original_href(value) {
    let originalValue = String(value || "")
      .split(new RegExp("#?" + uDark.imageSrcInfoMarker))[0];
    if (originalValue.startsWith("https://data-image/?base64IMG=")) {
      originalValue = originalValue.slice(30);
    }
    return uDark.image_element_strip_late_connection(originalValue);
  }
  image_element_restore_original_srcset(value) {
    return uDark.processSRCset(value).map(([srcSource, descriptor]) => {
      const originalSource = uDark.image_element_restore_original_href(srcSource);
      return descriptor ? `${originalSource} ${descriptor}` : originalSource;
    }).join(", ");
  }
  image_element_prepare_srcset(image, value, options = {}) {
    return uDark.processSRCset(value).map(([srcSource, descriptor]) => {
      const preparedSource = uDark.image_element_prepare_href(image, srcSource, options);
      return descriptor ? `${preparedSource} ${descriptor}` : preparedSource;
    }).join(", ");
  }
  image_element_late_connection_group(element) {
    let image = element instanceof HTMLImageElement ? element : null;
    const picture = element instanceof HTMLSourceElement && element.parentElement instanceof HTMLPictureElement
      ? element.parentElement
      : image?.parentElement instanceof HTMLPictureElement
        ? image.parentElement
        : null;

    if (!image && picture) {
      image = [...picture.children].find(child => child instanceof HTMLImageElement) || null;
    }

    const sources = picture
      ? [...picture.children].filter(child => child instanceof HTMLSourceElement)
      : element instanceof HTMLSourceElement
        ? [element]
        : [];

    return {
      image,
      elements: image ? [...sources, image] : sources,
    };
  }
  image_element_has_late_connection_marker(element) {
    return ["src", "srcset"].some(attribute =>
      element.hasAttribute?.(attribute) &&
      element.getAttribute(attribute).includes(uDark.lateConnectionModifier)
    );
  }
  image_element_track_late_connection(element) {
    if (uDark.lateConnectionReferences.has(element)) {
      return;
    }
    const reference = new WeakRef(element);
    uDark.lateConnectionReferences.set(element, reference);
    uDark.nonConnectedImagesAndSources.add(reference);
  }
  image_element_untrack_late_connection(element) {
    const reference = uDark.lateConnectionReferences.get(element);
    if (reference) {
      uDark.nonConnectedImagesAndSources.delete(reference);
      uDark.lateConnectionReferences.delete(element);
    }
  }
  image_element_install_staging_facade() {
    if (uDark.lateConnectionStagingFacadeInstalled) {
      return;
    }
    uDark.lateConnectionStagingFacadeInstalled = true;

    const parentNode = Object.getOwnPropertyDescriptor(Node.prototype, "parentNode");
    const parentElement = Object.getOwnPropertyDescriptor(Node.prototype, "parentElement");
    const getRootNode = Node.prototype.getRootNode;
    uDark.lateConnectionNativeParentNode = parentNode.get;
    uDark.lateConnectionNativeParentElement = parentElement.get;
    uDark.lateConnectionNativeGetRootNode = getRootNode;
    uDark.lateConnectionNativeAppendChild = Node.prototype.appendChild;

    Object.defineProperty(Node.prototype, "parentNode", {
      ...parentNode,
      get() {
        if (uDark.image_element_is_actively_staged_root(this)) {
          return null;
        }
        return parentNode.get.call(this);
      },
    });
    Object.defineProperty(Node.prototype, "parentElement", {
      ...parentElement,
      get() {
        if (uDark.image_element_is_actively_staged_root(this)) {
          return null;
        }
        return parentElement.get.call(this);
      },
    });
    Node.prototype.getRootNode = function (...args) {
      const nativeRoot = getRootNode.apply(this, args);
      return uDark.lateConnectionStageByHost.get(nativeRoot)?.root || nativeRoot;
    };

    ["remove", "before", "after", "replaceWith"].forEach(methodName => {
      const prototype = Element.prototype;
      const nativeMethod = prototype[methodName];
      if (typeof nativeMethod !== "function") {
        return;
      }
      Object.defineProperty(prototype, methodName, {
        configurable: true,
        writable: true,
        value: function (...args) {
          if (uDark.image_element_is_actively_staged_root(this)) {
            return undefined;
          }
          return nativeMethod.apply(this, args);
        },
      });
    });
  }
  image_element_is_actively_staged_root(element) {
    const stage = uDark.lateConnectionStageByRoot.get(element);
    return Boolean(
      stage &&
      uDark.lateConnectionNativeParentNode.call(element) === stage.host
    );
  }
  image_element_native_root(element) {
    return uDark.lateConnectionNativeGetRootNode.call(element, { composed: true });
  }
  image_element_cleanup_stage(stage) {
    if (!stage) {
      return;
    }
    uDark.lateConnectionStageByHost.delete(stage.host);
    if (stage.root) {
      uDark.lateConnectionStageByRoot.delete(stage.root);
    }
    uDark.lateConnectionActiveStages.delete(stage);
    stage.elements.forEach(element => {
      const state = uDark.lateConnectionStates.get(element);
      if (state?.stage === stage) {
        state.stage = null;
      }
    });
    stage.elements.clear();
  }
  image_element_poll_unstageable_late_connection(element) {
    const state = uDark.lateConnectionStates.get(element);
    if (!state || state.pollingConnection) {
      return;
    }
    state.pollingConnection = true;
    const reference = new WeakRef(element);
    const inspect = () => {
      const currentElement = reference.deref();
      const currentState = currentElement && uDark.lateConnectionStates.get(currentElement);
      if (!currentElement || !currentState) {
        return;
      }
      if (currentElement.isConnected) {
        currentState.pollingConnection = false;
        uDark.image_element_recover_late_connection(currentElement);
        return;
      }
      const root = uDark.image_element_native_root(currentElement);
      if (!(root instanceof DocumentFragment) || root instanceof ShadowRoot) {
        currentState.pollingConnection = false;
        uDark.image_element_stage_late_connection(currentElement);
        return;
      }
      requestAnimationFrame(inspect);
    };
    requestAnimationFrame(inspect);
  }
  image_element_stage_late_connection(element) {
    const state = uDark.lateConnectionStates.get(element);
    if (!state || element.isConnected) {
      if (element.isConnected && state?.failureCaught) {
        uDark.image_element_recover_late_connection(element);
      }
      return;
    }

    const nativeRoot = uDark.image_element_native_root(element);
    const existingStage = uDark.lateConnectionStageByHost.get(nativeRoot);
    if (existingStage) {
      existingStage.elements.add(element);
      state.stage = existingStage;
      return;
    }
    if (nativeRoot instanceof DocumentFragment) {
      uDark.image_element_poll_unstageable_late_connection(element);
      return;
    }
    if (!(nativeRoot instanceof Element)) {
      return;
    }

    const host = document.createElement("udark-image-stage");
    const shadowRoot = host.attachShadow({ mode: "closed" });
    const slot = document.createElement("slot");
    const stage = {
      host,
      slot,
      root: nativeRoot,
      elements: new Set([element]),
      handling: false,
    };
    shadowRoot.appendChild(slot);
    uDark.lateConnectionStageByHost.set(host, stage);
    uDark.lateConnectionStageByRoot.set(nativeRoot, stage);
    uDark.lateConnectionActiveStages.add(stage);
    state.stage = stage;
    slot.addEventListener("slotchange", () => {
      if (stage.handling) {
        return;
      }
      const actualParent = uDark.lateConnectionNativeParentNode.call(stage.root);
      if (actualParent === stage.host) {
        return;
      }
      stage.handling = true;
      const elements = [...stage.elements];
      uDark.image_element_cleanup_stage(stage);
      elements.forEach(lateElement => {
        const lateState = uDark.lateConnectionStates.get(lateElement);
        if (!lateState) {
          return;
        }
        const group = uDark.image_element_late_connection_group(lateElement);
        if (group.image) {
          uDark.image_element_install_decode_waiter(group.image);
          uDark.image_element_install_late_connection_error(group.image);
        }
        if (lateElement.isConnected) {
          if (lateState.failureCaught) {
            uDark.image_element_recover_late_connection(group.image || lateElement);
          }
        } else {
          uDark.image_element_stage_late_connection(lateElement);
        }
      });
    });
    uDark.lateConnectionNativeAppendChild.call(host, nativeRoot);
  }
  image_element_install_decode_waiter(image) {
    if (!(image instanceof HTMLImageElement)) {
      return;
    }

    let state = uDark.lateConnectionStates.get(image);
    if (!state) {
      state = {
        options: {},
        failureCaught: false,
        recovering: false,
        decodeWaiters: [],
        originalOwnDecode: Object.getOwnPropertyDescriptor(image, "decode"),
        originalOwnDecodeCaptured: true,
      };
      uDark.lateConnectionStates.set(image, state);
    }
    if (!state.originalOwnDecodeCaptured) {
      state.originalOwnDecode = Object.getOwnPropertyDescriptor(image, "decode");
      state.originalOwnDecodeCaptured = true;
    }
    if (state.decodeInstalled) {
      return;
    }

    state.decodeInstalled = true;
    Object.defineProperty(image, "decode", {
      configurable: true,
      writable: true,
      value: () => new Promise((resolve, reject) => {
        state.decodeWaiters.push({ resolve, reject });
      }),
    });
  }
  image_element_restore_decode(image, state) {
    if (!(image instanceof HTMLImageElement) || !state?.decodeInstalled) {
      return;
    }

    if (state.originalOwnDecode) {
      Object.defineProperty(image, "decode", state.originalOwnDecode);
    } else {
      delete image.decode;
    }
    state.decodeInstalled = false;

    if (!state.decodeWaiters.length) {
      return;
    }

    let decodeResult;
    try {
      decodeResult = HTMLImageElement.prototype.decode.call(image);
    } catch (error) {
      state.decodeWaiters.splice(0).forEach(waiter => waiter.reject(error));
      return;
    }

    Promise.resolve(decodeResult).then(
      value => state.decodeWaiters.splice(0).forEach(waiter => waiter.resolve(value)),
      error => state.decodeWaiters.splice(0).forEach(waiter => waiter.reject(error))
    );
  }
  image_element_register_late_connection(element, options = {}) {
    let state = uDark.lateConnectionStates.get(element);
    if (!state) {
      state = {
        options,
        failureCaught: false,
        recovering: false,
        decodeWaiters: [],
        originalOwnDecodeCaptured: false,
      };
      uDark.lateConnectionStates.set(element, state);
    } else {
      // A detached preloader can be reused for another URL after its first
      // native load. Start a fresh marker/error/release cycle for that URL.
      if (state.releasedDetached) {
        state.failureCaught = false;
        state.recovering = false;
        state.releasedDetached = false;
        state.originalAttributes = undefined;
      }
      state.options = options;
    }

    uDark.image_element_track_late_connection(element);
    element.setAttribute("ud-non-connected", "1");
    uDark.image_element_stage_late_connection(element);

    const group = uDark.image_element_late_connection_group(element);
    if (group.image) {
      uDark.image_element_install_decode_waiter(group.image);
      uDark.image_element_install_late_connection_error(group.image);
    }
    uDark.image_element_ensure_late_connection_error_capture();
  }
  image_element_install_late_connection_error(image) {
    if (!(image instanceof HTMLImageElement) || uDark.lateConnectionErrorTargets.has(image)) {
      return;
    }

    uDark.lateConnectionErrorTargets.add(image);
    image.addEventListener("error", event => {
      uDark.image_element_handle_late_connection_error(event);
    }, { capture: true });
    image.addEventListener("load", event => {
      const state = uDark.lateConnectionStates.get(image);
      if (!state?.suppressContextualLoad) {
        return;
      }
      // The website already received the native detached preload. Rewriting
      // the now-connected URL with UltimaDark context can produce another
      // native load, which is an internal implementation detail.
      event.stopPropagation();
      event.stopImmediatePropagation();
      state.suppressContextualLoad = false;
      uDark.lateConnectionStates.delete(image);
    }, { capture: true });
  }
  image_element_handle_late_connection_error(event) {
    const image = event.target instanceof HTMLImageElement
      ? event.target
      : event.currentTarget instanceof HTMLImageElement
        ? event.currentTarget
        : null;
    if (!image) {
      return;
    }

    const group = uDark.image_element_late_connection_group(image);
    if (!group.elements.some(uDark.image_element_has_late_connection_marker)) {
      return;
    }

    event.stopPropagation();
    event.stopImmediatePropagation();

    group.elements.forEach(element => {
      const state = uDark.lateConnectionStates.get(element) || {
        options: {},
        decodeWaiters: [],
      };
      state.failureCaught = true;
      uDark.lateConnectionStates.set(element, state);
      uDark.image_element_track_late_connection(element);
    });

    if (image.isConnected) {
      uDark.image_element_recover_late_connection(image);
    } else {
      uDark.image_element_release_detached_late_connection(image);
    }
  }
  image_element_release_detached_late_connection(element) {
    const group = uDark.image_element_late_connection_group(element);
    const elements = group.elements.length ? group.elements : [element];
    const states = elements.map(groupElement => uDark.lateConnectionStates.get(groupElement));
    if (states.some(state => state?.recovering || state?.releasedDetached)) {
      return;
    }

    const releaseAttribute = (groupElement, attribute) => {
      const value = groupElement.getAttribute?.(attribute);
      if (!value?.includes(uDark.lateConnectionModifier)) {
        return;
      }
      const state = uDark.lateConnectionStates.get(groupElement);
      const originalValue = uDark.image_element_strip_late_connection(value);
      state.originalAttributes ||= {};
      state.originalAttributes[attribute] = originalValue;
      state.releasedDetached = true;
      // Deliberately bypass the patched property setter. The website must
      // receive a genuine native load/decode before it decides to insert the
      // image; contextual UltimaDark processing happens at insertion.
      groupElement.setAttribute(attribute, originalValue);
    };

    elements.filter(groupElement => groupElement instanceof HTMLSourceElement)
      .forEach(source => releaseAttribute(source, "srcset"));
    if (group.image) {
      releaseAttribute(group.image, "srcset");
      releaseAttribute(group.image, "src");
      uDark.image_element_restore_decode(
        group.image,
        uDark.lateConnectionStates.get(group.image)
      );
    } else {
      elements.forEach(groupElement => {
        releaseAttribute(groupElement, "srcset");
        releaseAttribute(groupElement, "src");
      });
    }
  }
  image_element_ensure_late_connection_error_capture() {
    if (!document?.documentElement) {
      return;
    }

    if (!uDark.lateConnectionErrorCaptureInstalled) {
      uDark.lateConnectionErrorCaptureInstalled = true;
      document.addEventListener("error", event => {
        uDark.image_element_handle_late_connection_error(event);
      }, true);
    }
  }
  image_element_recover_late_connection(element) {
    const group = uDark.image_element_late_connection_group(element);
    const elements = group.elements.length ? group.elements : [element];
    const states = elements.map(groupElement => uDark.lateConnectionStates.get(groupElement));

    if (states.some(state => state?.recovering)) {
      return;
    }
    states.forEach(state => {
      if (state) state.recovering = true;
    });

    new Set(states.map(state => state?.stage).filter(Boolean))
      .forEach(stage => uDark.image_element_cleanup_stage(stage));

    elements.forEach(groupElement => {
      groupElement.removeAttribute?.("ud-non-connected");
    });

    try {
      const imageState = group.image
        ? uDark.lateConnectionStates.get(group.image)
        : null;
      if (imageState?.releasedDetached) {
        imageState.suppressContextualLoad = true;
      }

      const restoreAttribute = (groupElement, attribute) => {
        const currentValue = groupElement.getAttribute?.(attribute);
        const state = uDark.lateConnectionStates.get(groupElement);
        const cleanValue = currentValue?.includes(uDark.lateConnectionModifier)
          ? uDark.image_element_strip_late_connection(currentValue)
          : state?.releasedDetached
            ? state.originalAttributes?.[attribute]
            : null;
        if (!cleanValue) {
          return;
        }

        const options = {
          ...(state?.options || {}),
          dontEditNonConnected: true,
        };
        const preparedValue = attribute === "srcset"
          ? uDark.image_element_prepare_srcset(groupElement, cleanValue, options)
          : uDark.image_element_prepare_href(groupElement, cleanValue, options);
        groupElement.setAttribute(attribute, preparedValue);
      };

      // In a picture element, responsive sources must be valid before the img
      // fallback is restored, otherwise Firefox can retain the fallback preview.
      elements.filter(groupElement => groupElement instanceof HTMLSourceElement)
        .forEach(source => restoreAttribute(source, "srcset"));
      if (group.image) {
        restoreAttribute(group.image, "srcset");
        restoreAttribute(group.image, "src");
      } else {
        elements.forEach(groupElement => {
          restoreAttribute(groupElement, "srcset");
          restoreAttribute(groupElement, "src");
        });
      }
    } finally {
      elements.forEach(groupElement => {
        uDark.image_element_untrack_late_connection(groupElement);
        const state = uDark.lateConnectionStates.get(groupElement);
        if (groupElement === group.image) {
          uDark.image_element_restore_decode(groupElement, state);
        }
        if (!(groupElement === group.image && state?.suppressContextualLoad)) {
          uDark.lateConnectionStates.delete(groupElement);
        }
      });
    }
  }
  elements_or_ancestor_parents_is_tagNames(tagNames, elements) {
    return elements.some(element => {
      let parent = element;
      console.log(parent);
      while (parent) {
        console.log(parent.tagName.toLowerCase(), tagNames, tagNames.has(parent.tagName.toLowerCase()));
        if (tagNames.has(parent.tagName.toLowerCase())) {
          return true;
        }
        parent = parent.parentNode;
      }
    })
  }
  image_element_prepare_href(image, src_override, options = {}) // Adds notable infos to the image element href, used by the image edition feature
  {
    // Do not parse url preventing adding context to it or interpreting it as a relative url or correcting its content by any way
    let imageTrueSrc = src_override || image.getAttribute("src")

    imageTrueSrc = imageTrueSrc?.trim();

    if (!uDark.userSettings.imageEditionEnabled || !imageTrueSrc) {

      return imageTrueSrc;
    }

    if (!image.hasAttribute("data-ud-selector")) {
      image.setAttribute("data-ud-selector", Math.random());
    }
    let selectorText = image.tagName + `[data-ud-selector='${image.getAttribute("data-ud-selector")}']`;


    let notableInfos = options.notableInfos || {};
    for (const attribute of image.attributes) {
      if (attribute.value.length > 0 && !(/[.\/]/i).test(attribute.value) && !(["src", "data", "data-ud-selector"]).includes(attribute.name)) {
        notableInfos[attribute.name] = attribute.value;
      }
    }
    if (imageTrueSrc.includes(uDark.imageSrcInfoMarker)) {
      return imageTrueSrc;
    }
    if (!image.isConnected && !options.dontEditNonConnected) {
      // console.warn("UltimaDark: Image is not connected to DOM, delaying its processing until it is connected", image,`${modifer}${imageTrueSrc}`,new Error());
      uDark.image_element_register_late_connection(image, options);
      return `${uDark.lateConnectionModifier}${imageTrueSrc}`; // Wait for the captured error and DOM connection before processing with full context
    }
    if (uDark.search_clickable_parent(image.getRootNode(), selectorText)) {
      notableInfos.inside_clickable = true;
    }
    // console.log("Searching logo for ", image, selectorText);
    if (uDark.search_logo_match(image.getRootNode(), selectorText)) {
      notableInfos.logo_match = true;
    }
    if (uDark.search_container_logo(image, notableInfos)) {
      notableInfos.logo_match = true;
    }
    let usedChar = uDark.imageSrcInfoMarker;
    if (!imageTrueSrc.includes("#")) {
      usedChar = "#" + usedChar;
    }
    imageTrueSrc = uDark.send_data_image_to_parser(imageTrueSrc, false, {
      ...options,
      notableInfos,
      image
    });

    return imageTrueSrc + usedChar + new URLSearchParams(notableInfos).toString();
  }
  valuePrototypeEditor(leType, atName, setter = false, conditon = false, aftermath = false, getter = false) {

    uDark.info("Editing property :", leType, atName)

    if (leType.concat) {
      return leType.forEach(aType => uDark.valuePrototypeEditor(aType, atName, setter, conditon, aftermath, getter))
    }

    if (leType.wrappedJSObject) { // Cross compatibilty with content script
      leType = leType.wrappedJSObject;
    }

    var originalProperty = Object.getOwnPropertyDescriptor(leType.prototype, atName);
    if (!originalProperty) {
      console.error("No existing property for '", atName, "'", leType, leType.name, leType.prototype)
      return;
    }

    Object.defineProperty(leType.prototype, "o_ud_" + atName, originalProperty);
    let override_get_set = {};
    if (setter) {
      override_get_set.set = uDark.exportFunction(function (value) { // getters must be exported like regular functions
        if (value instanceof Error && value.message === "CancelledCall") {
          return originalProperty.get.call(this); // Return the original value without modification if the call was cancelled
        }
        var new_value = (!conditon || conditon(this, value) === true) ? setter(this, value) : value;
        let call_result = originalProperty.set.call(this, new_value || value);
        aftermath && aftermath(this, value, new_value);
        return call_result;
      }, window);
    }
    if (getter) {
      override_get_set.get = uDark.exportFunction(function () { // getters must be exported like regular functions
        let call_result = originalProperty.get.call(this);
        return getter(this, call_result);
      }, window);
    }
    // uDark.general_cache["o_ud_"+atName]=originalSet
    Object.defineProperty(leType.prototype, atName, override_get_set);
  }

  functionWrapper(leType, laFonction, fName, watcher = x => x, conditon = true, result_editor = x => x) {
    uDark.info("Wrapping function :", leType, laFonction, fName)
    let originalFunction = leType.prototype["o_ud_wrap_" + fName] = laFonction;
    leType.prototype[fName] = function (...args) {
      if (conditon === true || conditon(this, arguments) === true) {
        let watcher_result = watcher(this, arguments);
        let result = originalFunction.apply(...watcher_result)
        return result_editor(result, this, watcher_result);
      } else {
        return (originalFunction.apply(this, arguments));
      }
    }
  }
  repairFunctionNames(proto, aFunction) {
    if (aFunction && typeof aFunction.name === "string" && aFunction.name !== "") {
      return aFunction.name;
    }
    /*
    UltimaDark patches browser prototypes early, but other extensions may run
    first and modify the same APIs. Some (e.g., SingleFile) override the
    "name" property on native methods so that .name becomes "", while the
    function itself is still native. This can break UltimaDark logic that
    relies on correct function names. This helper restores the proper names
    without replacing the functions or touching the prototype chain.
    */
    const keys = Object.getOwnPropertyNames(proto);
    for (const key of keys) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc?.get || desc?.set) continue;
      const fn = desc.value;
      if (typeof fn !== "function") continue;
      const nameDesc = Object.getOwnPropertyDescriptor(fn, "name");
      if (!nameDesc) continue;
      if (nameDesc.value !== "" || !nameDesc.configurable) continue;
      delete fn.name;
      if (fn.name === "") {
        Object.defineProperty(fn, "name", { value: key, configurable: true });
      }
    }
    return aFunction.name;
  }


  functionPrototypeEditor(leType, laFonction, watcher = x => x, conditon = x => x, result_editor = x => x) {
    if (laFonction.concat) {
      return laFonction.forEach(aFonction => {
        uDark.functionPrototypeEditor(leType, aFonction, watcher, conditon, result_editor)
      })
    }
    if (leType.wrappedJSObject) { // Cross compatibilty with content script
      leType = leType.wrappedJSObject;
    }
    uDark.info("Editing function :", leType, laFonction)

    uDark.repairFunctionNames(leType.prototype, laFonction);

    leType.prototype.count = (leType.prototype.count || 0) + 1;
    if (!Object.getOwnPropertyDescriptor(leType.prototype, laFonction.name)) {
      uDark.error("No getter for '", leType, laFonction, new Error(), leType.prototype.count, document.location.href)
      return;
    }
    let originalFunctionKey = "o_ud_" + laFonction.name
    var originalFunction = uDark.exportFunction(Object.getOwnPropertyDescriptor(leType.prototype, laFonction.name).value, window);

    // store original function
    Object.defineProperty(leType.prototype, originalFunctionKey, {
      value: originalFunction,
      writable: true
    });

    // create a named wrapper
    const wrappedFunction = uDark.exportFunction(function wrapper() {

      if (conditon === true || conditon.apply(this, arguments)) {
        const watcher_result = watcher(this, arguments);

        if (watcher_result[0] instanceof Error && watcher_result[0].message === "CancelledCall") {

          return originalFunction.apply(this, arguments[0].altArgs); // Return the original value without modification if the call was cancelled
        }
        const result = originalFunction.apply(this, watcher_result);
        return result_editor(result, this, arguments, watcher_result, originalFunction);
      }
      return originalFunction.apply(this, arguments);
    }, window);

    // now **set the visible name**
    Object.defineProperty(wrappedFunction, "name", {
      value: laFonction.name,
      configurable: true
    });

    // install it
    Object.defineProperty(leType.prototype, laFonction.name, {
      value: {
        [laFonction.name]: wrappedFunction
      }[laFonction.name]
    });
  }

  edit_str_restore_imports_all_way(str, rules) {
    // This regexp seems a bit complex
    // because @import url("") can includes ";" which is also the css instruction separator like in following example
    // @charset "UTF-8";@import url("https://use.typekit.net/lls1fmf.css");
    // @import url("https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap");
    // .primary-1{ color: rgb(133, 175, 255); }

    // This code is sensible to some edge cases, like @rules put in a comment, or in a string, and this is why i now use the protect system
    // It was breaking https://www.pascalgamedevelopment.com/content.php .
    // It would be possible to fix this by adding a condition to the regex to avoid matching @rules in comments or strings, but it would be a bit more complex
    // Or even protecting the @rules individually wit a numbered css class, but it would be a bit more complex too regarding the occurences of the @rules in strings or comments

    let imports = str.match(uDark.cssAtRulesRegex) || [];
    rules.unshift(...imports);

  }
  send_data_image_to_parser(str, details, options) {

    // uDark.disable_data_image_edition=true;
    if (str.trim().toLowerCase().startsWith('data:') && uDark.userSettings.imageEditionEnabled && !uDark.disable_data_image_edition) {
      let {
        b64,
        dataHeader,
        data,
        failure
      } = options.cut || uDark.decodeBase64DataURIifIsDataURI(str);
      let imageData = data;
      options.changed = true; // We have changed the image, notify calle, like edit_css_url action
      options.is_data_image = true;

      if (!failure && dataHeader.includes('svg')) // Synchronous edit for data SVGs images, we have some nice context and functions to work with
      { // This avoids loosing svg data including the size of the image, and the tags in the image
        uDark.disable_svg_data_url_edition = false;
        options.svgImage = true;
        options.svgDataImage = true;
        if (uDark.disable_svg_data_url_edition) {
          return str;
        }

        if (!b64) {

          // This replaces searches for unencoded % in image data, and replaces them by the equivalent %25.
          // Some websites uses % in their svg data eg for percentage value, while not encoding them.
          // This results in a probalby broken image, since we are in a dataURL image.
          // I dont care too much about this,but it can lead to decodeURI errors. and therefore to a broken page. 
          imageData = imageData.replace(/(%[0-9a-z]{2}){1,3}/gi, (match) => {
            try {
              return decodeURIComponent(match);
            }
            catch {
              return "%25" + match.slice(1);  // Would still break on a str like %RE%RE ( two invalid percent encodings in a row)
            }
          });
        };
        imageData = uDark.frontEditHTML(false, imageData, details, options);

        let encoded = undefined;
        // uDark.disable_reencode_data_svg_to_base64=true;
        if (uDark.disable_reencode_data_svg_to_base64) {
          if (b64) {
            dataHeader = dataHeader.replace("base64", "")
          };
          encoded = dataHeader + encodeURIComponent(imageData)
        } else if (uDark.respect_site_svgs_dataurls) {
          if (!b64) {
            imageData = encodeURIComponent(imageData);
          }
          let encoded = uDark.rencodeToURI(imageData, dataHeader, b64);
          if (encoded.message) {
            console.warn(encoded)
            encoded = encodeURIComponent(imageData);
          }
          str = encoded;
        } else {
          if (!b64) {
            encoded = uDark.rencodeToURI(imageData, dataHeader.split(",").join(";base64,"), true);
          } else {
            encoded = uDark.rencodeToURI(imageData, dataHeader, true);
          }
          if (encoded.message) {
            encoded = encodeURIComponent(imageData);
            encoded = uDark.rencodeToURI(encoded, dataHeader.replace("base64", ""), false);
          }

        }

        str = encoded;
      } else {
        str = "https://data-image?base64IMG=" + str; // Sending other images to the parser via the worker,
        if (options.image) {
          options.image.removeAttribute("crossorigin"); // data images are not CORS with this domain, so we remove the attribute to avoid CORS errors
        }
      }
    }
    return str;
  }
  get_fill_for_svg_elem(fillElem, override_value = false, options = {}, class_name = "udark-fill", transform = true) {
    let fillValue = override_value || fillElem.getAttribute("fill");
    if (override_value == "none" || !uDark.is_color(fillValue)) {
      fillValue = "#000000";
    }
    if (["animate"].includes(fillElem.tagName)) {
      return fillValue
    } // fill has another meaning for animate
    let is_text = options.notableInfos.guessed_type == "logo" || ["text", "tspan"].includes(fillElem.tagName);

    if (!is_text && ["path"].includes(fillElem.tagName)) {
      let draw_path = fillElem.getAttribute("d");
      // Lot of stop path in in path, it's probably a text
      is_text = draw_path && ([...draw_path.matchAll(/Z/ig)].length >= 2 || draw_path.length > 170)

    }
    fillElem.setAttribute("udark-edit", true);
    fillElem.setAttribute(class_name, `${options.notableInfos.guessed_type}${is_text ? "-text" : ""}`);

    if (transform) {
      // Wont work with new mthod, will need to be updated
      let edit_result = uDark.eget_color(fillValue, is_text ? uDark.revert_rgba : uDark.rgba, false, true)
      return edit_result;
    }
    return "UDark : Not implemented";
  }
  frontEditSVG(svg, details, options = {}) {
    if (!uDark.userSettings.imageEditionEnabled) {
      return;
    }
    uDark.edit_styles_attributes(svg, details, options);
    uDark.edit_styles_elements(svg, details, "ud-edited-background", options);
    options = {
      ...options, // Do not edit the original object, it may be used by other functions by reference
      notableInfos: options.notableInfos || {},
      lighten: uDark.rgba,
      darken: uDark.revert_rgba,
    }
    svg.setAttribute("udark-fill", true);
    svg.setAttribute("udark-id", Math.random());
    let svgUdarkId = svg.getAttribute("udark-id"); // Toto use XPATH istead of CSS to search parent elements and stuff
    if (!options.notableInfos.inside_clickable) {
      if (uDark.search_clickable_parent(svg.getRootNode(), `svg[udark-id='${svgUdarkId}']`)) {
        options.notableInfos.inside_clickable = true;
      }
    }

    if (!options.notableInfos.logo_match) {
      if (uDark.search_container_logo(svg, options.notableInfos)) {
        options.notableInfos.logo_match = true;
      }
    }
    if (options.notableInfos.logo_match || options.notableInfos.inside_clickable) {
      options.notableInfos.guessed_type = "logo";
    }

    if (options.notableInfos.guessed_type == "logo") {

      svg.setAttribute("fill", "white");
      // svg.removeAttribute("fill");
      // svg.setAttribute("fill", "currentColor");

      if (options.remoteSVG || options.svgDataImage) // If there is no style element, we don't need to create one
      {
        let styleElem = svg.getRootNode().createElement("style");
        styleElem.id = "udark-styled";
        styleElem.append(svg.getRootNode().createTextNode(uDark.inject_css_override))
        styleElem.append(svg.getRootNode().createTextNode("svg{color:white}")) // Allows "currentColor" to take effect

        svg.append(styleElem);
      }

    }
    svg.querySelectorAll("[fill]:not([udark-fill])").forEach(fillElem => {
      fillElem.setAttribute("fill", uDark.get_fill_for_svg_elem(fillElem, false, options))
    })
    svg.querySelectorAll("[stroke]:not([udark-stroke])").forEach(fillElem => {
      fillElem.setAttribute("stroke", uDark.get_fill_for_svg_elem(fillElem, fillElem.getAttribute("stroke"), options).replace(/currentColor/i, "white"), "udark-stroke")
    })

    svg.setAttribute("udark-guess", options.notableInfos.guessed_type);
    svg.setAttribute("udark-infos", new URLSearchParams(options.notableInfos).toString());

  }
  edit_styles_elements(
    parentElement,
    details,
    add_class = "ud-edited-background",
    options = {}
  ) {

    const styles = parentElement.querySelectorAll(
      `style:not(.${add_class})`
    );


    styles.forEach(astyle => {
      const rawInnerHTML = astyle.innerHTML;
      const original = rawInnerHTML.unprotect_simple(
        "ud-tag-ptd-"
      );
      const edited = uDark.edit_str(
        original,
        false,
        false,
        details,
        false,
        options
      );

      if (edited === original) {
        if (edited !== rawInnerHTML) {
          astyle.p_ud_innerHTML = edited;
        }
        return;
      }

      if (!details || details.hasHashCSP) {
        if (!astyle.nonce) {
          astyle.setAttribute("nonce", uDark.byPassCSPNonce);
        }
      }

      astyle.p_ud_innerHTML = edited;

      astyle.classList.add(add_class);
    });
  }

  setDocType(html, parsedDocument, details) {



    /*
    /*
    ===============================================================================
    HTML document prolog parsing – exact-fidelity rationale
    ===============================================================================
    
    Purpose
    -------
    Extract and preserve the document prolog exactly as found in the original
    source, up to (and including) the DOCTYPE if present. This logic is explicitly
    non-normalizing: malformed constructs are preserved verbatim to avoid silently
    changing the document mode (e.g. quirks → standards).
    
    Normative reference:
    https://www.w3.org/TR/2021/NOTE-html53-20210128/syntax.html#writing-html-documents
    
    Per spec, before the <html> element a document may contain, in order:
    an optional BOM, arbitrary whitespace and comments, a DOCTYPE, then again
    arbitrary whitespace and comments.
    
    -------------------------------------------------------------------------------
    Whitespace
    ----------
    Whitespace is not limited to literal characters. TAB, LF, FF, CR and SPACE
    (U+0009, U+000A, U+000C, U+000D, U+0020) may appear either directly or encoded
    as numeric character references (decimal or hexadecimal). The regex therefore
    accepts both literal and entity-encoded forms to prevent premature termination
    before the DOCTYPE.
    
    -------------------------------------------------------------------------------
    Comments and bogus constructs
    -----------------------------
    Valid comments include <!-- ... --> and <!-- ... --!>. In addition, the HTML
    tokenizer may emit bogus comment tokens for malformed markup encountered before
    the document element.
    
    Bogus comment state can be entered from the tag-open state when encountering:
    "/" followed by anything other than an ASCII letter, '>' or EOF
    OR (by entering into Markup declaration open state with "!" if not followed by "DOCTYPE" or --)
    OR "?". Toeknizer will repair this into a comment, but thats none of our business
    
    -------------------------------------------------------------------------------
    Interference minimization rationale
    -----------------------------------
    Although this proxy actively parses and rewrites parts of the document, the
    prolog is treated as a pass-through region where interference must be minimized.
    All constructs that the origin server emitted before <html> are preserved,
    including semantically inert or malformed ones, to ensure that the client
    receives content as close as possible to what the website intended after proxy
    processing.
    
    Dropping, normalizing or reordering these constructs could subtly alter parsing
    behavior, document mode, or downstream client expectations. Preservation here is
    therefore intentional and defensive, not an attempt at validation or cleanup.
    // Stray </...> tags are kept to preserve origin fidelity; they also happen to
    // match the bogus-construct branch cleanly, which simplifies handling.
    -------------------------------------------------------------------------------
    Regex intent
    ------------
    The regex greedily consumes everything that the HTML parser allows before the
    document element: whitespace (literal or entity-encoded), valid comments, bogus
    comments, processing instructions, invalid or removed closing tags, and the
    DOCTYPE itself. Consumption stops at the first construct that returns the
    tokenizer to normal data-state element parsing (typically <html>).

    If no DOCTYPE is present, ud_doctype is left empty to avoid introducing or
    normalizing a DOCTYPE and accidentally altering the rendering mode.
    ===============================================================================
    */

    /*
    

    This regexp ^(  … )* greedily matches everything that is permitted to appear at the
    start of an HTML document *before normal element parsing begins*, stopping
    as soon as the tokenizer would re-enter the DATA state for real markup
    (typically at <html>).

    Each alternative corresponds to a construct that is legal or tolerated by the
    HTML tokenizer in the document prolog:
    1) \s and \0x00
    Matches literal ASCII whitespace and BOM at start (Specific to javascript).

    2) &#0*?(9|10|12|13|32)(?![0-9])
    Matches decimal numeric character references for TAB, LF, FF, CR and SPACE.
    The negative lookahead prevents over-consuming longer numeric entities.

    3) &#x0*?(9|A|C|D|20)(?![0-9A-F])
    Same as above, but for hexadecimal numeric character references.
    3.5) 0*? accepts leading-zero numeric references (&#09;, &#x000A) while staying minimally greedy.
    4) <!--.*?(--!?>|$)
    Matches valid HTML comments, including the non-standard but tolerated
    “comment end bang” form (--!>). Also tolerates unterminated comments to
    preserve malformed input verbatim.
    // Real HTML comments must consume until '-->' or '--!>'; placing this branch
    // first avoids treating them as generic '<!' constructs that stop at '>'.

    5) <[\/!\?].*?(>|$)
    Matches any '<' followed by '/', '!' or '?', covering:
    - removed or invalid closing tags (</...>)
    - DOCTYPE declarations (<!DOCTYPE ...>)
    - comments not caught above
    - processing instructions (<?...?>)
    These forms may legitimately lead the tokenizer into the bogus comment
    state and must be preserved.
    */
    let usedRegex =
      /^(\x00|\s|&#0*?(?:9|10|12|13|32)(?![0-9])|&#x0*?(?:9|A|C|D|20)(?![0-9A-F])|<!--.*?(--!?>|$)|<[\/!\?].*?(>|$))*/si
    const fullmatch = html.match(usedRegex);
    parsedDocument.ud_doctype = fullmatch ? fullmatch[0] : ""; // Do not return doctype if not found, to avoid transforming a quirk to Standard
  }
  workAroundUnspecifiedCharset(aDocument, details) {
    // As we seen document.characterSet will default <meta http-equiv> we need to account the meta tag charset and re decode the document properly
    // It Falbacks from http header charset to meta tag charset, then to http-equiv charset then to OS charset.
    // We can use queryselector safely as it takes the first meta tag it finds
    let metaContentType = aDocument.querySelector("meta[charset],meta[http-equiv='Content-Type']");
    // If both charset and http-equiv attributes are set in the same tag , charset wins

    if (metaContentType) {
      let usedContentType = metaContentType.getAttribute("content");
      if (metaContentType.hasAttribute("charset")) {
        let usedCharset = metaContentType.getAttribute("charset");
        usedContentType = (details.XHTML ? `application/xhtml+xml;` : `text/html;`) + ` charset=${usedCharset}`;
      }
      let metaDetails = {
        responseHeaders: [{
          name: "Content-Type",
          value: usedContentType
        }]
      }
      uDark.extractCharsetFromHeaders(metaDetails);
      if (metaDetails.charset != "utf-8") {
        details.metaContentType = usedContentType;
        details.unspecifiedCharset = false;
        details.charset = metaDetails.charset;
        const redDecoded = uDarkDecode(metaDetails.charset, details.writeEnd, {
          stream: true
        });
        return uDark.parseAndEditHtmlContentBackend4(redDecoded, details);
      }
    }
    return false; // No workaround applied
  }
  createInclusiveDOMQueryScope(root, excludedSubtrees = false) {
    if (!root || typeof root.querySelectorAll !== "function") {
      return false;
    }

    // Backend documents and parsed DocumentFragments keep their native query
    // methods. Only an Element root needs an inclusive/filtered facade.
    if (!excludedSubtrees && !(root instanceof Element)) {
      return root;
    }

    const isExcluded = node => {
      if (!excludedSubtrees) {
        return false;
      }

      for (let current = node; current; current = current.parentNode) {
        if (excludedSubtrees.has(current)) {
          return true;
        }
        if (current === root) {
          break;
        }
      }

      return false;
    };

    const querySelectorAll = selector => {
      const nodes = [];

      if (
        root instanceof Element &&
        root.matches(selector) &&
        !isExcluded(root)
      ) {
        nodes.push(root);
      }

      for (const node of root.querySelectorAll(selector)) {
        if (!isExcluded(node)) {
          nodes.push(node);
        }
      }

      return nodes;
    };

    return {
      querySelectorAll,
      querySelector(selector) {
        return querySelectorAll(selector)[0] || null;
      }
    };
  }
  transformDOMSubtree(root, details, options = {}) {
    const {
      excludedSubtrees = false,
      deferSvgRestore = false,
      deferIntegrityRestore = false,
      fromDocumentWrite: _fromDocumentWrite = false,
      ...editOptions
    } = options;

    const scope = uDark.createInclusiveDOMQueryScope(
      root,
      excludedSubtrees
    );



    const result = { svgElements: [] };

    if (!scope) {
      return result;
    }

    if (root instanceof SVGElement) {
      uDark.frontEditSVG(root, details, editOptions);
      return result;
    }

    let completed = false;
    try {
      result.svgElements = uDark.processSvgElements(scope, details);
      uDark.edit_styles_attributes(scope, details, editOptions);
      uDark.edit_styles_elements(
        scope,
        details,
        "ud-edited-background",
        editOptions
      );
      uDark.processLinks(scope);
      uDark.processImages(scope);
      uDark.processIframes(scope, details, editOptions);
      uDark.processColoredItems(scope);
      completed = true;
      return result;
    } finally {
      // Deferred restoration is part of the successful backend pipeline only.
      // Never leave temporary SVG placeholders behind after an exception.
      if (!deferSvgRestore || !completed) {
        uDark.restoreSvgElements(result.svgElements);
      }
      if (!deferIntegrityRestore) {
        uDark.restoreIntegrityAttributes(scope);
      }
    }
  }
  transformADocumentBackend(aDocument, parsedDocument, details) {

    aDocument.querySelectorAll("meta[http-equiv=content-security-policy]").forEach(meta => {
      let item = { value: meta.getAttribute("content") };
      if (item.value && item.value.trim().length) {
        uDark.headersDo["content-security-policy"](item, details, 1);
        meta.setAttribute("content", item.value);
      }

    }
    );

    if (!details.debugParsing) {

      const subtreeRoot =
        aDocument === parsedDocument.documentElement
          ? parsedDocument
          : aDocument;

      const transformedSubtree = uDark.transformDOMSubtree(
        subtreeRoot,
        details,
        {
          deferSvgRestore: true,
          deferIntegrityRestore: true
        }
      );

      if (subtreeRoot === parsedDocument) {
        // 12. Inject custom CSS and dark color scheme if required (only for the first data load)
        uDark.injectStylesIfNeeded(parsedDocument, details); // Only benefit of this ; avoids page being white on uDark refresh
      }

      // 13. Restore the original SVG elements that were temporarily replaced
      uDark.restoreSvgElements(transformedSubtree.svgElements);

      if (subtreeRoot === parsedDocument) {
        uDark.markUnclosedForms(parsedDocument);
      }

    }

    // 15. Remove the integrity attribute from elements and replace it with a custom attribute
    uDark.restoreIntegrityAttributes(aDocument);

    aDocument.querySelectorAll("template").forEach(template => {
      if (template.content instanceof DocumentFragment) {
        uDark.transformADocumentBackend(template.content, parsedDocument, details);
      }
    });

  }
  reparseDocumentWithNoScript(parsedDocument, strO, details) {
    /**
    * Re-parses a document so that <noscript> is treated as an opaque element.
    *
    * DOMParser runs with "scripting = off", which means <noscript> contents are
    * parsed as normal DOM instead of being treated as raw/opaque text. This function
    * reconstructs the document structure so that:
    *
    *  • Elements that are valid inside <head> stay in <head>
    *  • Elements that belong in <body> are moved there
    *  • <noscript> is preserved in the same structural position the browser
    *    would have used when scripting is ON
    *
    * The parser tokenization behavior is still relied upon — we simply correct
    * structural placement afterwards.
    */

    let allowedHead = new Set([
      "title", "base", "link", "style",
      "meta", "script", "noscript", "template"
    ]);
    // These are the elements HTML defines as valid children of <head>.

    let html = parsedDocument.ud_doctype + '<br ud-before-any>' + strO.slice(parsedDocument.ud_doctype.length);

    html = html.replace(new RegExp("<head(?![\\w-])", "i"), "<ud-tag-ptd-head");
    html = html.replace(new RegExp("</head(?![\\w-])", "i"), "</ud-tag-ptd-head");
    let retParsedDocument = uDark.createDocumentFromHtml(html, details.XHTML ? "application/xhtml+xml" : "text/html");

    retParsedDocument.needRestorePTDHead = true;
    retParsedDocument.ud_doctype = parsedDocument.ud_doctype;


    let fnNodeStart = node => {
      retParsedDocument.documentElement.insertBefore(node, retParsedDocument.head);
    }
    let fnNode = fnNodeStart
    let fnNodeHead = node => {
      retParsedDocument.head.append(node);
    };
    let fnNodeAfterHead = (node, infos) => {
      if (!infos.isComment) {
        // Only comment nodes are allowed directly after <head>.
        // Any other type of node found here will be moved into <body>
        // (which will be created if it does not already exist).
        //
        // Note that <script> elements still execute even if <body> has not
        // yet been parsed. If such a script depends on <body> already existing,
        // this relocation could break the page.
        //
        // As a result, a page that has a <head> but no <body> will end up being
        // wrapped — but it's difficult to imagine a real-world case where a
        // script intentionally relies on <body> NOT existing.
        //
        // By doing this, we are also deliberately relocating any elements that
        // originally appeared immediately after <head> into <body>. In practice,
        // the browser would have moved those elements there eventually anyway;
        // we’re simply making that behavior explicit and deterministic.
        //
        // One possible mitigation would be to only return false for <script>
        // nodes instead of all non-comment nodes — but for now this additional
        // check doesn’t seem necessary.

        return false;
      }

      retParsedDocument.documentElement.insertBefore(
        node,
        retParsedDocument.body
      );
    };
    for (let node of [...retParsedDocument.body.childNodes]) { // Use ... to clone the list as we will modify the DOM while iterating

      if (node.nodeType === Node.ELEMENT_NODE && node.hasAttribute("ud-before-any")) {
        node.remove();
        continue;
      }
      let isPTDHead = node.nodeType === Node.ELEMENT_NODE && node.tagName.toLowerCase() === "ud-tag-ptd-head"
      if (isPTDHead) {

        retParsedDocument.needRestorePTDHead = false;
        [...node.childNodes].forEach(childNode => { // Use ... to clone the list as we will modify the DOM while iterating
          fnNodeHead(childNode);
        });
        node.getAttributeNames().forEach(attrName => {
          retParsedDocument.head.setAttribute(attrName, node.getAttribute(attrName));
        });
        node.remove();
        fnNode = fnNodeAfterHead;
        continue;
      }

      let isEmptyText = node.nodeType === Node.TEXT_NODE && !node.textContent.trim().length
      let isComment = node.nodeType === Node.COMMENT_NODE
      let isValidElement = node.nodeType === Node.ELEMENT_NODE && allowedHead.has(node.tagName.toLowerCase())





      if (isValidElement && fnNode === fnNodeStart) {

        // Once we encounter the first valid <head> element,
        // all subsequent valid nodes are assumed to belong inside <head>
        // until we exit the head context.
        fnNode = fnNodeHead
      }





      if (
        isComment
        || isEmptyText
        || isValidElement

      ) {
        let fnResult = fnNode(node, { isEmptyText, isComment, isValidElement });
        if (fnResult === false) {
          break;
        }
      }
      else {
        break; // stop at first non-head node
      }

    }

    return retParsedDocument;

  }
  parseAndEditHtmlContentBackend4(strO, details) {
    // return strO;

    let str = strO;
    if (!str || !str.trim().length) {
      return str;
    }

    details.XHTML = details.contentType.includes("application/xhtml+xml");


    let parsedDocument = uDark.createDocumentFromHtml(str, details.XHTML ? "application/xhtml+xml" : "text/html");
    let aDocument = parsedDocument.documentElement;

    uDark.setDocType(strO, parsedDocument, details);

    if (parsedDocument.head.querySelector("noscript")) {
      uDark.info("Reparsing document to handle <noscript> in <head> for", details.url);
      parsedDocument = uDark.reparseDocumentWithNoScript(parsedDocument, strO, details);
      aDocument = parsedDocument.documentElement;
    }

    if (details.unspecifiedCharset) {
      let workAroundResult = uDark.workAroundUnspecifiedCharset(aDocument, details);
      if (workAroundResult) {
        return workAroundResult;
      }
    }
    uDark.transformADocumentBackend(aDocument, parsedDocument, details);
    // 16. Return the final edited HTML
    let will_return = parsedDocument.ud_doctype + aDocument.outerHTML
    if (parsedDocument.hasUnclosedForms) {
      // Our parsing repaired thes unclosed forms but we are able to detect them
      // But in HTML an unclosed form attaches following elements to the form.
      // If we send the repaired version with closing </form> the main page will see a closed form and not attach following elements to it.
      will_return = will_return.replaceAll("</form><!--unclosed-form-->", "");
    }
    if (parsedDocument.needRestorePTDHead) {
      will_return = will_return.replace("<ud-tag-ptd-head", "<head").replace("</ud-tag-ptd-head", "</head");
    }
    return will_return;

  }

  frontEditHTML(elem, strO, details, options = {}) {
    // 0. Return the original value if it's not a string
    if (!(strO instanceof String || typeof strO === "string")) {
      return strO;
    }
    // 1. Ignore <script> elements to prevent unintended modifications to JavaScript
    let str = strO;
    if (elem instanceof HTMLScriptElement) {
      return strO;
    }
    // 2. Special handling for <style> and <svg> style elements (returns edited value directly)
    if (elem instanceof HTMLStyleElement || elem instanceof SVGStyleElement) {
      return uDark.edit_str(str, false, false, undefined, false, options);
    }

    let parsedDocument, aDocument;
    if (options.STRICT_XML) {
      parsedDocument = uDark.createDocumentFromHtml(str, options.STRICT_XML);
      aDocument = parsedDocument;
    }
    else { /*We could do all the stuff the backend does to be sure to perfectly parse
      the document prologue intact <!doctype> and </closing> tags but aside iframe srcdoc frontEditHTML overrides only some innerHTML or inserAdjacentHTML
      that would have no benefits in having the intact prologue. */

      // Cant use \b because of the possibility of a - next to the identifier, it's a word character
      str = str.protect_simple(uDark.tagsToProtectRegex, "$1ud-tag-ptd-$2"); // But for noscripts il will become mandatory some day

      parsedDocument = uDark.createDocumentFromHtml("<html><head>" + str); // Encapsulate in a full HTML document to be able to parse fragments properly

      options.ptd_head = parsedDocument.getElementsByTagName("ud-tag-ptd-head")[0];
      if (options.ptd_head) { // Allows to keep a head with all its forbidden tags and also to know its a full HTML document that was submited
        parsedDocument.head.p_ud_innerHTML = parsedDocument.head.p_ud_innerHTML + options.ptd_head.innerHTML;
        options.ptd_head.remove();
      }
      aDocument = parsedDocument;
    }
    uDark.transformDOMSubtree(aDocument, details, options);

    // 18. After all the edits, return the final HTML output

    let resultEdited;
    if (options.STRICT_XML) {
      resultEdited = aDocument.documentElement.outerHTML.trim();
    }
    else {
      // if a head was found we need to return whole outerHTML
      if (options.ptd_head) {
        resultEdited = aDocument.documentElement.outerHTML.trim();
      } else { // Else we just got encapsulated
        resultEdited = aDocument.head.innerHTML + aDocument.body.innerHTML.trim();
      }
    }
    let will_return = resultEdited.unprotect_simple("ud-tag-ptd-");
    return will_return;
  }
  createDocumentFromHtml(html, type = "text/html") {
    const parser = new uDark.DOMParser();

    // Convert extension-generated strings to TrustedHTML before passing them
    // to a Trusted Types-protected DOM sink, when a policy is available.
    return parser.p_ud_parseFromString(
      uDark.domParserPolicy
        ? uDark.domParserPolicy.createHTML(html)
        : html,
      type
    );
  }

  processSvgElements(documentElement, details) {
    let svgElements = [];
    // Temporarily replace all SVG elements to avoid accidental style modifications
    documentElement.querySelectorAll("svg").forEach(svg => {
      const tempReplace = document.createElement("svg_secured");
      svgElements.push([svg, tempReplace]);
      svg.replaceWith(tempReplace);
      // Edit SVG styles separately, before main style editing
      uDark.frontEditSVG(svg, details);
    });
    return svgElements;
  }

  processMetaTags(documentElement) {
    // Ensure that content-type meta tags are properly set to avoid charset issues
    documentElement.querySelectorAll("meta[http-equiv]").forEach(m => {
      if (m.httpEquiv && m.httpEquiv.toLowerCase().trim() === "content-type" && m.content.includes("charset")) {
        m.content = "text/html; charset=utf-8";
      }
    });
  }

  edit_styles_attributes(parentElement, details, options = {}) {
    parentElement.querySelectorAll("[style]").forEach(astyle => {
      const rawStyle = astyle.getAttribute("style");
      const original = rawStyle.unprotect_simple("ud-tag-ptd-");
      const edited = uDark.edit_str(original, false, false, details, false, {
        ...options,
        nochunk: true
      });
      if (edited !== rawStyle) {
        astyle.setAttribute("style", edited);
      }
    });

  }

  processLinks(documentElement) {
    // Append a custom identifier to favicon links to manage cache more effectively
    documentElement.querySelectorAll("link[rel*='icon' i][href]").forEach(link => {
      link.setAttribute("href", link.getAttribute("href") + "#ud_favicon");
    });
  }
  decodeBase64DataURIifIsDataURI(maybeBase64DataURI) {
    maybeBase64DataURI = maybeBase64DataURI.trim();
    if (!maybeBase64DataURI.startsWith("data:")) {
      return {
        b64: false,
        dataHeader: false,
        data: maybeBase64DataURI
      };
    }
    let commaIndex = maybeBase64DataURI.indexOf(","); // String.split is broken: It limits the number of elems in returned array instead of limiting the number of splits
    let [dataHeader, data] = [maybeBase64DataURI.substring(0, commaIndex + 1).toLowerCase().trim(), maybeBase64DataURI.substring(commaIndex + 1)]
    if (!dataHeader.includes("base64")) {
      return {
        b64: false,
        dataHeader,
        data
      }
    }
    try {
      return {
        b64: true,
        dataHeader,
        data: atob(data)
      }
    } catch {
      console.warn("Error decoding base64 data URI", maybeBase64DataURI)
      return {
        b64: true,
        dataHeader: false,
        data: false,
        failure: true
      }
    }
  }
  rencodeToURI(data, dataHeader, base64 = false) {
    if (!dataHeader) {
      return data;
    }
    if (base64) {
      try {
        return dataHeader + btoa(data);
      } catch {
        return new Error("Error encoding base64 data URI", data)
      }
    }
    return dataHeader + data;
  }
  processSRCset(sourceSRCSET) {
    sourceSRCSET = sourceSRCSET.trim().replaceAll("\n", " ");
    sourceSRCSET = sourceSRCSET.replace(/\s+/g, " ");

    const srcSourceArray = sourceSRCSET.split(/ ,|, /);
    const arrayResult = [];

    srcSourceArray.forEach(srcSource => {
      let breaker1 = " ", breaker2 = ",";
      let link = "", desc = "";
      srcSource = srcSource.trim();

      for (let i = 0, n = srcSource.length; i < n; i++) {
        const ch = srcSource.charAt(i);

        if ((ch === breaker1 || i === n - 1)) {
          if (i === n - 1 && ch !== breaker1)
            breaker1 === " " ? (link += ch) : (desc += ch);

          if (breaker1 === "," || i === n - 1) {
            arrayResult.push([link.trim(), desc.trim()]);
            link = ""; desc = "";
          }

          [breaker1, breaker2] = [breaker2, breaker1];
        } else if (breaker1 === " ")
          link += ch;
        else
          desc += ch;
      }
    });

    return arrayResult;
  }

  processImages(documentElement) {
    // Process image sources to prepare them for custom modifications
    documentElement.querySelectorAll("img[src]").forEach(image => {
      image.setAttribute("src", uDark.image_element_prepare_href(image));
    });
    documentElement.querySelectorAll("img[srcset],picture source[srcset]").forEach(image => {
      let srcSourceArray = uDark.processSRCset(image.getAttribute("srcset")).map(
        ([srcSource, descriptor]) => uDark.image_element_prepare_href(image, srcSource) + " " + descriptor
      );
      image.setAttribute("srcset", srcSourceArray.join(", "));
    });
  }

  frontEditHTMLPossibleDataURL(elem, value, details, options) {

    let {
      b64,
      dataHeader,
      data,
      failure
    } = uDark.decodeBase64DataURIifIsDataURI(value || ""); // Value can be null
    if (!failure && dataHeader) {
      if (dataHeader.includes("image")) {
        return uDark.image_element_prepare_href(elem, value, {
          ...options,
          cut: {
            b64,
            dataHeader,
            data
          }
        });
      } else if (dataHeader.includes("html")) {
        data = uDark.frontEditHTML(elem, data, details, options)
        return uDark.rencodeToURI(data, dataHeader, b64);
      }
    }
    return value;
  }
  processIframes(documentElement, details, options) {
    // Recursively process iframes that use the "srcdoc" attribute by applying the same HTML processing function
    documentElement.querySelectorAll("iframe[srcdoc]").forEach(iframe => {
      iframe.setAttribute("srcdoc", uDark.frontEditHTML(false, iframe.srcdoc, details));
    });

    documentElement.querySelectorAll("object[data],embed[src],iframe[src]").forEach(object => {
      // Use GetAttribute to get the original value, as the src attribute may be changed by the context
      let src = object.getAttribute("src");
      let usedData = src ? src : object.getAttribute("data");

      object.setAttribute(src ? "src" : "data", uDark.frontEditHTMLPossibleDataURL(object, usedData, details, options, documentElement));
    });
  }

  processColoredItems(documentElement) {
    // Process elements with color or bgcolor attributes and ensure proper color handling
    documentElement.querySelectorAll("[color],[bgcolor]").forEach(coloredItem => {
      for (let [key, afunction] of Object.entries(uDark.attributes_function_map)) {
        if (typeof afunction === "string") {
          afunction = uDark.attributes_function_map[afunction];
        }
        let attributeValue = coloredItem.getAttribute(key);
        if (attributeValue && attributeValue.startsWith("#") && attributeValue.length === 6) {
          attributeValue += "0"; // Ensure colors are properly formatted
        }
        const possibleColor = uDark.is_color(attributeValue, true, true);

        if (possibleColor) {
          let callResult = afunction(...possibleColor, uDark.hex_val /* this kind of html4 attributes does not fully supports rgba vals, prefer use hex vals  */, coloredItem);

          if (callResult) {
            coloredItem.setAttribute(key, callResult);
          }
        }
      }
    });
  }

  injectStylesIfNeeded(aDocument, details) {

    // Inject custom CSS and the dark color scheme meta tag if this is the first data load
    if (details.dataCount === 1) {

      // Stopped using inject_css_suggested as direct inection, as it was causing issues with some websites, like react ones that starts with a minimal body

      const udMetaDark = aDocument.querySelector("meta[name='color-scheme']") || document.createElement("meta");
      udMetaDark.id = "ud-meta-dark";
      udMetaDark.name = "color-scheme";
      udMetaDark.content = "dark";
      // Note : looking for a head first is not a problem since aDocument, in the last iteration of parsing is a body.
      if (!udMetaDark.isConnected) {
        let headElem = aDocument.head;
        headElem.prepend(udMetaDark);
      }
    }
  }
  markUnclosedForms(parsedDocument) {
    [...parsedDocument.forms].forEach(form => {
      for (let elem of [...form.elements]) {
        if (!elem.hasAttribute("form")) {
          if (!form.contains(elem)) {
            form.insertAdjacentHTML("afterend", "<!--unclosed-form-->");
            console.warn("Detected unclosed form", form, elem);
            parsedDocument.hasUnclosedForms = true;
            return;
          }
        }
      }
    });
  }
  restoreSvgElements(svgElements) {
    // Restore the original SVG elements that were temporarily replaced
    svgElements.forEach(([svg, tempReplace]) => {
      tempReplace.replaceWith(svg);
    });
  }
  restoreNoscriptElements(aDocument) {
    // Restore <noscript> elements that were converted to <script>
    aDocument.querySelectorAll("script[secnoscript]").forEach(script => {
      let noScript = document.createElement("noscript");
      for (let node of script.attributes) {
        noScript.setAttribute(node.name, node.value)
      }
      let template = aDocument.createElement('template');
      template.innerHTML = script.innerHTML;
      noScript.append(template.content); // We cant put innerHTML directly in a noscript element, it would be html encoded. The template element is used to avoid this, it parse elements for us.
      script.replaceWith(noScript);

    });
  }
  restoreTemplateElements(aDocument) {
    // Restore <noscript> elements that were converted to <template>

    // Using replaceWith() instead of innerHTML to avoid issues with nested elements wich were HTMLencoded
    aDocument.querySelectorAll("template[secnoscript]").forEach(template => {
      let noScript = document.createElement("noscript");
      for (let node of template.attributes) {
        noScript.setAttribute(node.name, node.value)
      }
      noScript.append(template.content);
      template.replaceWith(noScript);
    });
  }

  restoreIntegrityAttributes(aDocument) {
    // Remove the integrity attribute from elements and store it as a custom attribute
    aDocument.querySelectorAll("link[integrity]").forEach(integrityElem => {
      integrityElem.setAttribute("data-no-integ", integrityElem.getAttribute("integrity"));
      integrityElem.removeAttribute("integrity");
    });
  }

  linkIntegrityErrorEvent(elem) {
    // This fix is needed for some websites that use link integrity, i don't know why but sometime even removing the integrity earlier in the code does not work
    uDark.info("Link integrity error", elem, "lead to a reload of this script");
    let href = elem.getAttribute("href");
    href && elem.setAttribute("href", uDark.addNocacheToStrLink(href));
    elem.removeAttribute("onerror");

  }
  str_protect_simple(str, regex, protectWith, condition = true) {
    if (condition) {
      str = str.replaceAll(regex, protectWith)
    }
    return str;
  }
  str_unprotect_simple(str, protectedWith, condition = true, $repl = "") {
    if (condition) {
      str = str.replaceAll(protectedWith, $repl)
    }
    return str;
  }

  edit_str_nochunk(strO) {
    if (strO?.join) {
      strO = strO.join("");
    }
    return uDark.edit_str(strO, false, false, undefined, false, {
      nochunk: true
    });
  }



  edit_str(strO, cssStyleSheet, verifyIntegrity = false, details, options = {}) {
    if (!options || typeof options !== "object") {
      options = {};
    } else {
      options = { ...options };
    }
    options.didEdit = false;
    if (!(typeof strO === "string" || strO instanceof String)) {
      return strO; // Do not edit non string values to avoid errors, web is wide and wild
    }

    let str = strO;



    // Protection of imports
    // Unfortunately, this could lead to a reparation of a broken css if the chunking splits the @import in two parts
    // We might someday encounter this very improbable case, and have to check if the last rule is an unclosed @rule, while having some rules before it and reject the CSS chunk
    // In the end the chunk would eventualy come back contatenated with the next chunk, and then we could edit it properly.

    let import_protection = strO.protect_numbered(uDark.cssAtRulesRegex, 'udarkAtRuleProtect { content: "{index}"; }', uDark.exactAtRuleProtect)

    str = import_protection.str;
    str = str.protect_simple(uDark.shortHandRegex, "--ud-ptd-$1:");
    if (uDark.userSettings.preserve_comments) {
      const commentAnchors = new uDark.CSSCommentAnchors(str);
      str = commentAnchors.cleanCss;
      options.commentAnchors = commentAnchors;
    }
    if (!cssStyleSheet) {
      cssStyleSheet = new CSSStyleSheet()
      if (!options.nochunk) { // Avoiding a warning in the console when we know we are not chunking
        let valueReplace = str + (verifyIntegrity ? "\n.integrity_rule{}" : "");
        cssStyleSheet.p_ud_replaceSync(valueReplace);
      }
    } else if (!cssStyleSheet.rules.length) {
      return strO; // Empty styles from domparser can't be edited as they are not "constructed"
    }

    let rejected_str = false;

    // Protection of CSS shorthand properties, 
    // let protected_comments=str.protect(uDark.matchAllCssCommentsRegex,"");
    // str=protected_comments.str;

    let nochunk = options.nochunk || !verifyIntegrity && !cssStyleSheet.cssRules.length // if we want to check integrity, it means we have a chunked css

    if (nochunk) {

      // Here if :
      // - We only have properties like background: white; 
      if (import_protection.values) {
        return strO;
      }
      str = `z{${str}}`;
      cssStyleSheet.p_ud_replaceSync(str);
      uDark.edit_css(cssStyleSheet, details, options);
      if (!options.didEdit) {
        return strO;
      }
      str = cssStyleSheet.cssRules[0].cssText.slice(4, -2);
    } else {

      /* This does not exist anymore, as we are repairing import locations in the CSS with the import protection, integrity will allways be verifiable.
      // Exists the rare case where css only do imports, no rules with {} and integrity cant be verified because it does not close the import with a ";"
      let returnAsIs = (!cssStyleSheet.cssRules.length && !strO.includes("{")); // More reliable than checking if it starts with an a @ at it may starts with a comment 
      // let returnAsIs = (!cssStyleSheet.cssRules.length && import_protection.values); // More reliable than checking if it starts with an a @ at it may starts with a comment 
      
      if (returnAsIs) {
      uDark.info("Returning as is", strO);
      return strO; //don't even try to edit it .
      // Fortunately it is not a common case, easy to detect with zero cssRules, and it mostly are short strings testables with includes
      };
      */

      if (verifyIntegrity) {

        let last_rule = cssStyleSheet.cssRules[cssStyleSheet.cssRules.length - 1];
        let antp_ult_rule = cssStyleSheet.cssRules[cssStyleSheet.cssRules.length - 2];
        let is_rejected = !last_rule || last_rule.selectorText != ".integrity_rule"; // It must ne an exact match to avoid reparations of broken CSS in the middle of a css identifier
        let is_rejected_at_rule = !is_rejected && antp_ult_rule && antp_ult_rule.selectorText == "udarkAtRuleProtect"; // Our protection of @rules might have repaired a half cut @rule, we have to reject it if the last known rule is an @rule
        if (is_rejected || is_rejected_at_rule) {
          //
          let can_iterate = !is_rejected_at_rule && cssStyleSheet.cssRules.length > 1; // If there is only one rule, and it's rejected, we dont'have to find the previous one
          if (can_iterate && !uDark.disable_live_chunk_repair) // We accept CSS until it breaks, and cut it from there
          {
            rejected_str = ""; // Pass from false to empty string
            let max_iterations = 10; // Fix a limit for timing reasons
            for (let i = 1; i <= max_iterations; i++) {

              // Lets find the last significant bracket.
              // If we are in any part of the string we don't care about the last char as it is either not a bracket or not one that will permit us
              // to fix the CSS. ( As it is in a broken state already)
              let last_bracket_index = str.lastIndexOf("}", str.length - 2); // Doing what said above 

              // Reject CSS as a whole if we can't find a bracket for whaterver messed up CSS we have
              if (last_bracket_index == -1) {
                return new Error("Rejected integrity rule from live chunk repair")
              }

              // Now we have two parts, the one we keep and the one we reject
              rejected_str = str.substring(last_bracket_index + 1) + rejected_str;

              str = str.substring(0, last_bracket_index + 1)

              // Do we have a valid CSS now ? lets add an integrity rule to check it
              let valueReplace = str + "\n.integrity_rule{}";
              cssStyleSheet.p_ud_replaceSync(valueReplace); // Asumig only background script will edit CSS with integrity verification, using replaceSync is ok
              let last_rule = cssStyleSheet.cssRules[cssStyleSheet.cssRules.length - 1];
              if (last_rule && last_rule.selectorText == ".integrity_rule") // We found our rule again, no need to iterate more, this means we have a valid CSS in str
              {
                break;
              } else if (i == max_iterations) {
                return new Error("Rejected integrity rule from live chunk repair, max iterations reached")
              }
            }
          } else { // We reject the whole CSS if it broken for any reason.( @media cut in midle of name like @medi.integrity rule), str sarting with a bracket, etc.
            // Reasons are endless and if Firefox said the CSS is broken, we trust it.
            return new Error("Rejected integrity rule as a whole");
          }
        }
        cssStyleSheet.deleteRule(cssStyleSheet.cssRules.length - 1);
      }

      uDark.edit_css(cssStyleSheet, details, options);

      if (!rejected_str && !options.didEdit) {
        return strO;
      }

      let rules = [...cssStyleSheet.cssRules];

      if (uDark.userSettings.preserve_comments && options.commentAnchors) {
        rules = options.commentAnchors.mergeWithCssRules(rules);
      }

      str = rules.map(r => r.cssText).join("\n");

    }
    str = str.unprotect_simple("--ud-ptd-").unprotect_numbered(import_protection, uDark.exactAtRuleProtect)
    if (rejected_str) {
      str = {
        str: str,
        rejected: rejected_str,
      }
    }


    return (str || strO); // It's essential to return the original value if the CSS is broken, if e did not knew what to do with it, we should not have edited it. This is demostrated on hub.docker.com that looks into a comment only css
  }
  rgba_val(r, g, b, a) {
    a = typeof a == "number" ? a : 1;
    return "rgba(" + (r) + "," + (g) + "," + (b) + "," + (a) + ")";
  } // https://perf.link : Concatenation is better than foramting
  hsla_val(h, s, l, a) {
    a = typeof a == "number" ? a : 1;
    return "hsla(" + (h * 360) + " " + (s * 100) + "% " + (l * 100) + "% / " + (a) + ")";
  }
  hex_val(r, g, b, a) {
    a = typeof a == "number" ? a : 1
    return "#" +
      r.toString(16).padStart(2, "0") +
      g.toString(16).padStart(2, "0") +
      b.toString(16).padStart(2, "0") +
      (a == 1 ? "" : (a * 255).toString(16).padStart(2, "0"))
  }

  hslToRgb(h, s, l) {
    let r, g, b;

    if (s === 0) {
      r = g = b = l; // achromatic
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = uDark.hueToRgb(p, q, h + 1 / 3);
      g = uDark.hueToRgb(p, q, h);
      b = uDark.hueToRgb(p, q, h - 1 / 3);
    }

    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  hueToRgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }
  rgbToHsl_linear(r, g, b) {
    (r /= 255), (g /= 255), (b /= 255);
    const vmax = Math.max(r, g, b),
      vmin = Math.min(r, g, b);
    let h, s, l = (vmax + vmin) / 2;

    if (vmax === vmin) {
      return [0, 0, l]; // achromatic
    }

    const d = vmax - vmin;
    s = l > 0.5 ? d / (2 - vmax - vmin) : d / (vmax + vmin);
    if (vmax === r) h = (g - b) / d + (g < b ? 6 : 0);
    if (vmax === g) h = (b - r) / d + 2;
    if (vmax === b) h = (r - g) / d + 4;
    h /= 6;

    return [h, s, l];
  }

  rgbToHsl(r, g, b) {

    let l = uDark.getPerceivedLightness(r, g, b);
    (r /= 255), (g /= 255), (b /= 255), (l /= 100);
    const vmax = Math.max(r, g, b),
      vmin = Math.min(r, g, b);
    if (vmax === vmin) {
      return [0, 0, l]; // achromatic
    }
    let h;

    const d = vmax - vmin;
    let s = l > 0.5 ? d / (2 - vmax - vmin) : d / (vmax + vmin);
    if (vmax === r) h = (g - b) / d + (g < b ? 6 : 0);
    if (vmax === g) h = (b - r) / d + 2;
    if (vmax === b) h = (r - g) / d + 4;
    h /= 6;

    return [h, s, l];
  }
  RGBToLinearLightness(r, g, b) {
    return (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
  }


  eget_color(anycolor, editColorF = false, cssRule = false, no_color = false, fill = false) {
    if (!anycolor || !(anycolor = anycolor.trim())) { // Trying to trim sometime undefiend values was as source of problem in lot of sites
      return anycolor;
    }
    if (!cssRule) { // Cant have matched these values if we are  in a cssRule edit
      if (["unset", "inherit", "none"].includes(anycolor.toLowerCase())) {
        return anycolor
      }
    }
    let theColor = uDark.is_color(anycolor, true, fill, cssRule)
    if (!theColor) {

      // otherwise if it is not a color, we should warn as its a bug in regexpes
      // or frontend does not define a color correctly
      console.info(anycolor, " is not a color (It's ok if frontent does not define a color correctly)",
        // new Error()
      )
      if (no_color) {
        if (no_color === true) return anycolor;
        return no_color;
      }
      return editColorF ? editColorF(...[0, 0, 0, 1]) : [0, 0, 0, 1];
    }
    if (editColorF) {
      // Caller asks us to apply a transformation, probably rgba, hex or revert_rgba
      return editColorF(...theColor)
    }
    return theColor

  }
  is_color(possiblecolor, as_float = true, fill = false, cssRule, spanp = false) {
    let cache_key = `${possiblecolor}${as_float}${fill}`
    if (uDark.userSettings.cacheEnabled && !spanp && uDark.general_cache.has(cache_key)) { // See https://jsben.ch/aXxCT for cache effect on performance
      return uDark.general_cache.get(cache_key);
    }
    if (!possiblecolor || possiblecolor === "none") { // none is not a color, and it not usefull to create a style element for it
      return false
    }
    if (!uDark.is_background && possiblecolor.includes("var(")) {
      return uDark.is_color_var(possiblecolor, as_float, fill, cssRule, spanp)
    }

    let nonColor = "rgba(0, 0, 1, 0.11)"; // Spaces are important, we are looking for an exact match
    uDark.colorWork.canvasContext.fillStyle = nonColor;
    uDark.colorWork.canvasContext.fillStyle = possiblecolor;
    let result = uDark.colorWork.canvasContext.fillStyle;
    if (result == nonColor) {
      return false;
    }
    if (as_float) {
      if (result.startsWith("#")) {
        let hexColor = "0x" + result.slice(1);
        result = [(hexColor >> 16) & 0xFF, (hexColor >> 8) & 0xFF, hexColor & 0xFF]
      } else {
        {
          result = result.match(/[0-9\.]+/g).map(parseFloat)
        }
      }

      if (fill) {
        result = result.concat(Array(4 - result.length).fill(1))
      }

      if (uDark.userSettings.cacheEnabled) {
        uDark.general_cache.set(cache_key, result);
      }
      return result;

    }

  }
  is_color_var(possiblecolor, as_float = true, fill = false, cssRule, spanp = false, use_cache = true) {
    // Must restore spanp feature and use it in frontend capture with flood-color css attribute
    // to catch correctly assignments like style.color=rgba(var(--flood-color),0.5) instead of returning [0,0,0,0]

    // Helped by is_color_var and regexpes, we should not need this block
    if (!possiblecolor || possiblecolor === "none") { // none is not a color, and it not usefull to create a style element for it
      return false
    }

    let cache_key = `${possiblecolor}${as_float}${fill}`
    if (uDark.userSettings.cacheEnabled && !spanp && use_cache && uDark.general_cache.has(cache_key)) { // See https://jsben.ch/aXxCT for cache effect on performance
      return uDark.general_cache.get(cache_key);
    }
    possiblecolor = possiblecolor.trim().toLowerCase();
    let option = new Option();
    let style = option.style;
    if (cssRule) {
      // apply specific class variables to style
      Object.values(cssRule.style).filter(x => x.startsWith("--")).forEach(x => {
        style.p_ud_setProperty(x, cssRule.style.getPropertyValue(x))
      })
    }

    style.floodColor = possiblecolor;

    let result = style.floodColor; // Must be done in 2 steps to avoid same value as possiblecolor

    if (!style.floodColor) {
      // Impossible color : browser said so
      return false;
    }
    if (possiblecolor.replace(/\)+$/, "") == style.floodColor.replace(/\)+$/, "")) {
      // Browser has a tendancy of repairing colors: var(--flood-color => var(--flood-color)
      // rgb => rgba(0,0,0,1) // rgba => rgba(0,0,0,1)
      // rgb(55,55,55,calc(1*1 => rgba(55,55,55,1)
      // rgb(55,55,55,var(--test, var(--test => rgb(55,55,55,var(--test, var(--test))
      // I D K how much else it can repair colors, but it is a good thing to know
      // Best solution i ffound i to remove the rightiests parenthesis and compare them
      // It does not affects spaces, it only appends parenthesis at the end of the string as far as I know

      // Browser said it is a color but doubt it is a valid one, we need a further check.
      document.head.appendChild(option);

      style.p_ud_backgroundColor = possiblecolor;

      let computedStyle = getComputedStyle(option); // On invalid colors, background will be none here
      result = computedStyle.floodColor || possiblecolor; // Sometimes on frontend, computedStyle is empty, i d k why. Looks like a bug in browser 

      if (computedStyle.floodColor != computedStyle.backgroundColor) // Probably an invalid color
      { // backgroundColor is the only poperty wich returns rgba(0, 0, 0, 0) an alpha value on unresolved vars/invalid 
        result = false;
      }

      option.remove();
    }
    if (result) {

      if (as_float) {
        result = result.match(/[0-9\.]+/g).map(parseFloat)
        if (fill) {
          result = result.concat(Array(4 - result.length).fill(1))
        }
      }

      if (uDark.userSettings.cacheEnabled && use_cache) {
        uDark.general_cache.set(cache_key, result);
      }
    }
    return result;
  }
  revert_rgba_rgb_raw(r, g, b, a, render = false) {
    render = (render || uDark.rgba_val)
    let lightenUnder = 0.196;
    let edit_under = 15.6;
    let plightness = uDark.getPerceivedLightness(r, g, b); // Adding perceived lightness for svg:
    let edit_under_perceived = 35;
    if (plightness < edit_under_perceived && plightness < lightenUnder && plightness < edit_under) {
      [r, g, b] = [r, g, b].map((x) => {
        x = x + Math.pow(
          // Very important to report lighenUnder here, to get the correct calculation
          (lightenUnder - plightness) // The less the lightness the more the color is lightened
          , 1.11); // Increase the lightening effect a bit
        return x;

      });
    }

    return render(...[r, g, b], a);
  }
  rgba_rgb_raw = function (r, g, b, a, render = false) {
    render = (render || uDark.rgba_val)
    a = typeof a == "number" ? a : 1
    let lightness = uDark.getPerceivedLightness(r, g, b);
    let factor = Math.pow(100 / (lightness + 50), lightness / 50 * 2.8)
    if (lightness > 50) {
      r = r * factor;
      g = g * factor;
      b = b * factor;
    }
    return [r, g, b, a];
  };

  ensureBestRGBAFuncRef() { // Ensure the best rgba function is used, depending on user settings
    // this is thefasterst, once its set, it will not change, no need for test each time
    uDark.simple_rgba = uDark.simple_rgba || uDark.rgba;
    let use_oled = uDark.userSettings.fg_negative_modifier !== 0 || uDark.userSettings.bg_negative_modifier != 0
    uDark.rgba = use_oled ? uDark.rgba_oled : uDark.simple_rgba;
  }
  rgba(r, g, b, a, render = false) {
    // return uDark.rgba_oled(r, g, b, a, render);
    // Lets remove any brightness from the color
    render = (render || uDark.rgba_val)
    a = typeof a == "number" ? a : 1

    let [h, s, l] = uDark.rgbToHsl(r, g, b);
    // This whole function could be combined in one line
    if (l > uDark.userSettings.min_bright_bg_trigger) {

      let A = uDark.userSettings.max_bright_bg;
      let B = uDark.userSettings.min_bright_bg;

      // // https://www.desmos.com/calculator/2prydrxwbf
      // l=Math.min(2*A*l,A+2*(B-A)*(l-0.5));
      // Same; Use a ternary operator to avoid calc twice the value of l line in min for comparison
      l = (l < 0.5) ? (2 * A * l) : (A + 2 * (B - A) * (l - 0.5));

      // with l on a scale of 100 : in CSS relative colors
      // l = l<50? (2*A*l): ( 2 * (B - A) * l + 100 * (2 * A - B));

      // 2 * (B - A) * l + 100 * (2 * A - B)
      // Old way to do it, but accuracy is not as good as the above one
      // https://www.desmos.com/calculator/oqqi9nzonh
      // if (l > 0.5) {
      //   l = 1 - l; // Invert the lightness for bightest colors
      // }
      // l = Math.min(2 * l, -2 * l + 2) * (A - B) + B;
      [r, g, b] = uDark.hslToRgb(h, s, l);
    }

    return render(...[r, g, b], a);
  }
  rgba_oled(r, g, b, a, render = false) {
    // Lets remove any brightness from the color
    render = (render || uDark.rgba_val)
    a = typeof a == "number" ? a : 1

    let [h, s, l] = uDark.rgbToHsl(r, g, b);
    // This whole function could be combined in one line
    if (l > uDark.userSettings.min_bright_bg_trigger) {

      const O2 = uDark.userSettings.fg_negative_modifier;
      const B = uDark.userSettings.min_bright_bg - O2;
      const A = uDark.userSettings.max_bright_bg;
      const O1 = uDark.userSettings.bg_negative_modifier;


      // // https://www.desmos.com/calculator/2prydrxwbf
      // l=Math.min(2*(A+O1)*l-O1,A+2*(B-A)*(l-0.5));
      // Same; Use a ternary operator to avoid calc twice the value of l line in min for comparison
      l = (l < 0.5) ? (2 * (A + O1) * l - O1) : (A + 2 * (B - O2 - A) * (l - 0.5));

      // with l on a scale of 100 : in CSS relative colors
      // l = l<50? (2*A*l): ( 2 * (B - A) * l + 100 * (2 * A - B));

      // 2 * (B - A) * l + 100 * (2 * A - B)
      // Old way to do it, but accuracy is not as good as the above one
      // https://www.desmos.com/calculator/oqqi9nzonh
      // if (l > 0.5) {
      //   l = 1 - l; // Invert the lightness for bightest colors
      // }
      // l = Math.min(2 * l, -2 * l + 2) * (A - B) + B;

      [r, g, b] = uDark.hslToRgb(h, s, l);
    }

    return render(...[r, g, b], a);
  }
  revert_rgba(r, g, b, a, render) {
    render = (render || uDark.rgba_val)
    a = typeof a == "number" ? a : 1

    let [h, s, l] = uDark.rgbToHsl(r, g, b);
    let A = uDark.userSettings.min_bright_fg
    let B = uDark.userSettings.max_bright_fg

    //  l=l<0.5 // It would be nice to check if precalulating parts of ternary operator would be faster
    //   ?-0.7*l+1
    //   :0.7*l+0.3;
    // l = Math.min(2 * l, -2 * l + 2) * (A - B) + B;  // Concise but slower than the following one
    l = l < 0.5 // Benched it, it is faster than Math.min
      ?
      2 * l * (A - B) + B :
      2 * l * (B - A) + (2 * A - B);
    // l = Math.sin(Math.PI*l)*(A-B)+B;
    // l = Math.min(2 * l, -2 * l + 2) * (A - B) + B; // Was a good one, but we may boost saturation as folowing lines shows
    // Still not sure about the best way to do it ^ has implicity while indeed a saturation boost might be nice          
    // l = Math.pow(Math.min(2 * l, -2 * l + 2),E) * (A - B) + B;

    if (h > 0.61 && h < 0.72 && l > .60) {
      // FIXME: EXPERIMENTAL:
      h += 0.61 - h; // Avoid blueish colors being purple by sending them back into blues
    }

    // i dont like how saturation boost gives a blue color to some texts like gitlab's ones.
    // s=1-Math.pow(1-s,1/E); // Boost saturation proportionnaly as brightness decrease, but we could have a separate setting for saturation boost

    // h=h-(l-ol)/4; // Keep the same hue, but we could have a separate setting for hue shift

    [r, g, b] = uDark.hslToRgb(h, s, l);

    return render(...[r, g, b], a);
  }
  edit_prefix_vars(value, actions) {
    if (!value.includes("var(")) {
      return value; // No variables to edit;
    }
    return value.replace(/(?<![\w-])--(?!ud-[bf]g--)([\w-])/gi, "--ud-" + actions.prefix_vars + "--$1")
  }
  restore_vars(value) {
    return value.replaceAll("..1..", "var(").replaceAll("..2..", ")").replaceAll("..3..", "calc(");
  }
  wrapIntoColor(color, actions) {
    let l_var = actions.l_var ? `var(${actions.l_var})` : "l";
    let h_var = actions.h_var ? `var(${actions.h_var})` : "h";
    return `hsl(from ${color} ${h_var} s ${l_var} / alpha)`
  }
  edit_fastValue0(value, actions, cssRule) {
    if (actions.js_static_transform) {
      if (!value.includes("var(")) {
        return uDark.eget_color(value, actions.js_static_transform, cssRule, true, true);
      }
    }
    return uDark.wrapIntoColor(value, actions);
  }
  edit_with_regex(key, value, regex, actions, cssRule) {
    return value.replaceAll(regex, (match) => {
      return uDark.edit_fastValue0(match, actions, cssRule);
    });
  }

  edit_all_cssRule_colors_cb(cssRule, key, value, options, actions) {

    // 0. Return the original value if it's not a string
    if (!(value instanceof String || typeof value === "string")) {
      return value;
    }
    // if ((value.match(/\(/g) || []).length !== (value.match(/\)/g) || []).length) {
    //   console.error("Unbalanced parenthesis in value", key, value);
    // }


    let alreadyEditedTestResult = value.match("NotImplemented" + uDark.alreadyEditedTestRegex);
    let key_prefix = actions.key_prefix || "";
    if (alreadyEditedTestResult) {
      uDark.info("Already edited", key, value, alreadyEditedTestResult)
      return value; // Take care of no_edit here, dont forget to return value
    }
    let cssStyle = cssRule.style;
    if (actions.fastValue0) {
      let wrapped = uDark.edit_fastValue0(value, actions, cssRule);
      if (actions.no_edit || wrapped == value && !key_prefix) {
        return wrapped;
      }
      cssStyle.p_ud_setProperty(key_prefix + key, wrapped, cssStyle.getPropertyPriority(key));
      return;
    }

    let url_protected = uDark.str_protect(value, actions.raw_text ? uDark.regex_search_for_url_raw : uDark.regex_search_for_url, "url_protected");

    // url_protected=value.protect(/DISABLED/,"url_protected");
    let new_value = url_protected.str;

    let fastValue1 = !value.match(/\([^\)]+\(/)

    let usedColorRegex = fastValue1 ? uDark.fastColorRegex : uDark.colorRegex;
    if (actions.prefix_vars) {
      new_value = uDark.edit_prefix_vars(new_value, actions);
    }
    new_value = uDark.edit_with_regex(key, new_value, usedColorRegex, actions);
    new_value = uDark.edit_with_regex(key, new_value, uDark.namedColorsRegex, actions); // edit_named_colors
    new_value = uDark.edit_with_regex(key, new_value, uDark.hexadecimalColorsRegex, actions); // edit_hex_colors // The browser auto converts hex to rgb, but some times not like in  var(--123,#00ff00) as it cant resolve the var
    new_value = uDark.str_unprotect(new_value, url_protected);

    if (!actions.no_edit && value != new_value || key_prefix) {
      // Edit the value only if necessary:  setting bacground image removes bacground property for intance
      cssStyle.p_ud_setProperty(key_prefix + key, new_value, cssStyle.getPropertyPriority(key)); // Once we had  an infinite loop here when uDark was loaded twice and redefining setProperty.
    }
    return new_value;
  }
  edit_all_cssRule_colors(cssRule, keys, options, actions = {}, callBack = uDark.edit_all_cssRule_colors_cb) {

    keys.forEach(key => {
      let value = cssRule.style.getPropertyValue(key);
      if (actions.raw_text_prefix) {
        // clone actions to avoid changing the original object, while adding a new property
        actions = Object.assign({ raw_text: key.startsWith(actions.raw_text_prefix) }, actions);
      }
      if (actions.replaces) {
        for (let replace of actions.replaces) {
          value = value.replaceAll(...replace);
        }
      }
      if (value) {
        callBack(cssRule, key, value, options, actions);
      }
    });
  }

  edit_cssProperties(cssRule, details, options) {
    let foregroundFastItems = [],
      foregroundComplexItems = [],
      variablesItems = [],
      backgroundItems = [],
      wordingActions = [];
    for (let x of cssRule.style) {
      if (x.startsWith("--")) {
        if (x.match(/^--ud-[bf]g--/)) {
          continue
        }
        if (!x.startsWith("--ud-ptd-")) { // Now using protection strategy for shorthands, but matching them properly with the regex <3
          variablesItems.push(x);
          continue; // Eliminate Variables, i don't think its usefull to test them againt regexes
        }
      }
      if (uDark.css_properties_wording_action_dict[x]) {
        wordingActions.push(x);
      } // Check if some wording action is needed
      // Shorthands are temporarily stored as --ud-ptd-* custom properties so
      // CSSStyleDeclaration does not expand them into their longhand values.
      // Classify them by their original name while editing the protected key.
      let originalProperty = x.startsWith("--ud-ptd-") ? x.slice("--ud-ptd-".length) : x;
      if (uDark.foreground_color_css_properties.includes(originalProperty)) {
        foregroundFastItems.push(x);
        continue;
      } // Do foreground items first as its faster to check a list
      if (uDark.foreground_complex_color_css_properties.includes(originalProperty)
        || (uDark.userSettings.foregroundBordersEnabled
          && uDark.foreground_border_properties.includes(originalProperty))) {
        foregroundComplexItems.push(x);
        continue;
      } // Complex foreground values need token scanning instead of fastValue0
      if (x.match(uDark.background_color_css_properties_regex)) {
        backgroundItems.push(x);
        continue;
      } // Do background regex match

    }
    const hasEditsToCheck =
      wordingActions.length ||
      backgroundItems.length ||
      foregroundFastItems.length ||
      foregroundComplexItems.length ||
      variablesItems.length;
    if (!hasEditsToCheck) {
      return;
    }

    const beforeRuleCss =
      options && !options.didEdit ? cssRule.style.cssText : null;

    let disableNamespaceVars = true; // seems promising but not ready yet.

    wordingActions.length && uDark.css_properties_wording_action(cssRule.style, wordingActions, details, cssRule, options);

    backgroundItems.length && uDark.edit_all_cssRule_colors(cssRule, backgroundItems, options,
      uDark.overrideBGColorActions || {
        prefix_vars: "bg", // in 2025 i tied to get rid of bg prefixed vars by disabling namespace vars, but it's impossible since a variable can be used in a shorthand property like background: var(--ud-bg-color) var(--ud-bg-image), we have to look at the exact value of the var and edit colors where colors realy are
        raw_text_prefix: "--",
        l_var: "--uDark_transform_darken",
        js_static_transform: uDark.rgba,
      })

    foregroundFastItems.length && uDark.edit_all_cssRule_colors(cssRule, foregroundFastItems, options, {
      fastValue0: true,
      l_var: "--uDark_transform_lighten",
      h_var: "--uDark_transform_text_hue",
      js_static_transform: uDark.revert_rgba,
    })

    foregroundComplexItems.length && uDark.edit_all_cssRule_colors(cssRule, foregroundComplexItems, options, {
      l_var: "--uDark_transform_lighten",
      h_var: "--uDark_transform_text_hue",
      js_static_transform: uDark.revert_rgba,
    })

    variablesItems.length && uDark.edit_all_cssRule_colors(cssRule, variablesItems, options,
      {
        prefix_vars: "bg",
        raw_text: true,
        l_var: "--uDark_transform_darken",
        key_prefix: "--ud-bg",
        js_static_transform: uDark.rgba,
      })

    if (beforeRuleCss !== null && cssRule.style.cssText !== beforeRuleCss) {
      options.didEdit = true;
    }

  }
  edit_cssRules(cssRules, details, options = {}, callBack = uDark.edit_cssProperties) {
    [...cssRules].forEach(cssRule => {

      if (cssRule.cssRules && cssRule.cssRules.length) {
        uDark.edit_cssRules(cssRule.cssRules, details, options, callBack);
      }
      if (cssRule.style && cssRule.constructor.name != "CSSFontFaceRule") {
        callBack(cssRule, details, options);
      }

    })
  }
  addNocacheToStrLink(linkP1) {
    let linkP2 = "";

    let hashIndex = linkP1.indexOf("#");
    if (hashIndex != -1) {
      linkP2 = linkP1.substring(hashIndex);
      linkP1 = linkP1.substring(0, hashIndex);
    }
    let paramsIndex = linkP1.indexOf("?");
    if (paramsIndex != -1) {
      linkP2 = linkP1.substring(paramsIndex + 1) + linkP2;
      linkP1 = linkP1.substring(0, paramsIndex + 1);
      return linkP1 + "uDnCcK=" + Math.random() + "&" + linkP2;
    }
    return linkP1 + "?uDnCcK=" + Math.random() + linkP2;

  }
  edit_css_urls_ternary(cssStyle, cssRule, details, options, vars) {
    if (!uDark.userSettings.imageEditionEnabled) {
      return;
    }
    vars = vars || {};
    vars.property = vars.property || "background-image";
    let oValue = cssStyle.getPropertyValue(vars.property);
    let value = oValue;

    // Its very neccessary to not edit property if they dont contain a url, as it changes a lot the CSS if there are shorthand properties involved : setting bacground image removes bacground property

    // Instead of registering the image as a background, we will encode the selector in the URL 
    // and register the image as a background image only when it is downloaded, in the filter script

    let used_regex = vars.regex || uDark.regex_search_for_url_raw;

    // Do not edit the options object, it is shared between all calls
    options = {
      ...options,
      changed: false,
      hasImageSet: value.includes("image-set(")
    };
    if (options.hasImageSet) // First ensure we treat image set quoted urls (not using url()) like other urls
    {

      let protectedImageSet = uDark.str_protect(value, uDark.imageSetRegex, "image_set_protect"); // Isolate image-set(...) content to avoid issues quoted content outside the image-set
      value = protectedImageSet.str;

      protectedImageSet.values = protectedImageSet.values.map(v => {
        let localV = v;
        let parenthesisProtected = uDark.str_protect(localV, uDark.parenthesisRegex, "parenthesis_content_protect"); // In image set only quoted content outside parenthesis can be isolated urls
        localV = parenthesisProtected.str;
        localV = localV.replace(uDark.quotedContentRegex, (match) => `url(${match})`); // Transform quoted urls into url(...) to be treated like other urls
        localV = uDark.str_unprotect(localV, parenthesisProtected); // Restore parenthesis content
        return localV;
      });


      value = value.replace(used_regex, (match, g1, g2, g3, g4) => "image-set(" + match + ")"); // Encapsulate each remaining url(...) into image-set(...) to be treated like other urls


      value = uDark.str_unprotect(value, protectedImageSet); // Restore image-set content but with quoted urls transformed into url(...)

    }



    // We dont need to capture type("image/png") here, only the Nx part bothered us;
    used_regex = new RegExp(used_regex.source + '(\\s+\\d+x)?', used_regex.flags);
    if (vars.use_other_property) {
      let transientCSSStylesheet = new CSSStyleSheet();
      vars.transientCSSStylesheet = transientCSSStylesheet;
      transientCSSStylesheet.p_ud_insertRule(["z{", cssStyle.cssText, "}"].join(""));
      transientCSSStylesheet.cssRules[0].style.p_ud_setProperty(vars.originalProperty, value);
      vars.originalBackgroundRepeat = transientCSSStylesheet.cssRules[0].style.backgroundRepeat;
    }
    let alSeenCSSImageUrls = details.transientCache.get("CSSImageUrls");
    if (!alSeenCSSImageUrls) {
      alSeenCSSImageUrls = new Set();
      details.transientCache.set("CSSImageUrls", alSeenCSSImageUrls);
    }

    let valuesToEncapsulate = new Set();
    value = value.replace(used_regex, (match, g1, g2, g3, g4) => {

      if (match.includes(uDark.imageSrcInfoMarker)) {
        return match;
      }
      let ret = ["logo-toggle", "bg-toggle", "original"].map(toggle => {
        if (vars.use_other_property) {
          vars.transientCSSStylesheet.cssRules[0].style.p_ud_setProperty(vars.use_other_property, match);
          let newMatch = vars.transientCSSStylesheet.cssRules[0].style.getPropertyValue(vars.use_other_property);
          if (newMatch.startsWith("url(")) {
            g1 = newMatch.slice(5, -2);
          }
        }
        let link1 = g1.trim();
        let usedQuote = link1.length > 2 && [`'`, `"`].includes(link1[0]) ? link1[0] : "";
        let link = usedQuote ? link1.slice(1, -1) : link1;
        options.changed = true;

        let notableInfos = {
          "uDark_cssClass": encodeURI(cssRule.selectorText),
          "uDark_backgroundRepeat": cssStyle.backgroundRepeat || vars.originalBackgroundRepeat, // Curently broken, we need to fix it
          "css-guess": toggle
        };


        let hasFontRelatedItem = ["font", "font-family", "font-size", "color"].some(x => cssRule.style.getPropertyValue(x));
        if (hasFontRelatedItem) {
          notableInfos["uDark_directCssFont"] = "true";
        }

        options.notableInfos = notableInfos;
        link = uDark.send_data_image_to_parser(link, false, options);
        if (!options.svgImage) {
          let oLink = link;
          if (!options.is_data_image && alSeenCSSImageUrls.has(link)) {
            // On the same request (same details), the browser will not request the same image twice, and therefore use one it fetched without sending it to imageWorker.
            link = uDark.addNocacheToStrLink(link);
          }
          alSeenCSSImageUrls.add(oLink);

          let usedChar = (link.includes("#") ? "" : "#") + uDark.imageSrcInfoMarker
          link += usedChar + new URLSearchParams(notableInfos).toString();

        }
        g4 = g4 || "1x";
        return (`url(${usedQuote}${link}${usedQuote})` + (` var(--ud-bg--${toggle}-css-toggle,${g4 || "1x"})`));
      }).join(",")

      if (!options.hasImageSet) {
        ret = "image-set(" + ret + ")";
      }
      else {
        valuesToEncapsulate.add(ret);
      }
      return ret;
    }

    )

    if (options.changed) {
      if (options.hasImageSet) {
        let protectWith = uDark.str_protect(value, uDark.imageSetRegex, "image_set_protect");
        value = protectWith.str;
        valuesToEncapsulate.forEach(v => {
          value = value.replace(v, elem => {
            return "image-set(" + v + ")"
          });
        })
        value = uDark.str_unprotect(value, protectWith);
      }

      cssStyle.p_ud_setProperty(vars.property, value);
    }

  }
  edit_css_urls(cssStyle, cssRule, details, options, vars) {
    if (!uDark.userSettings.diAdvancedCSSLogoHandling) {
      return uDark.edit_css_urls_ternary(cssStyle, cssRule, details, options, vars);
    }
    if (!uDark.userSettings.imageEditionEnabled) {
      return;
    }
    vars = vars || {};
    vars.property = vars.property || "background-image";
    let oValue = cssStyle.getPropertyValue(vars.property);
    let value = oValue;

    // Its very neccessary to not edit property if they dont contain a url, as it changes a lot the CSS if there are shorthand properties involved : setting bacground image removes bacground property

    // Instead of registering the image as a background, we will encode the selector in the URL 
    // and register the image as a background image only when it is downloaded, in the filter script
    options = {
      ...options,
      changed: false
    }; // Do not edit the options object, it is shared between all calls
    let used_regex = vars.regex || uDark.regex_search_for_url

    if (vars.use_other_property) {
      let transientCSSStylesheet = new CSSStyleSheet();
      vars.transientCSSStylesheet = transientCSSStylesheet;
      transientCSSStylesheet.p_ud_insertRule(["z{", cssStyle.cssText, "}"].join(""));
      transientCSSStylesheet.cssRules[0].style.p_ud_setProperty(vars.originalProperty, value);
      vars.originalBackgroundRepeat = transientCSSStylesheet.cssRules[0].style.backgroundRepeat;
    }
    let alSeenCSSImageUrls = details.transientCache.get("CSSImageUrls");
    if (!alSeenCSSImageUrls) {
      alSeenCSSImageUrls = new Set();
      details.transientCache.set("CSSImageUrls", alSeenCSSImageUrls);
    }
    value = value.replace(used_regex, (match, g1) => {

      if (vars.use_other_property) {
        vars.transientCSSStylesheet.cssRules[0].style.p_ud_setProperty(vars.use_other_property, match);
        let newMatch = vars.transientCSSStylesheet.cssRules[0].style.getPropertyValue(vars.use_other_property);
        if (newMatch.startsWith("url(")) {
          g1 = newMatch.slice(5, -2);
        }
      }

      //changed = true;
      let link = g1.trim();

      options.changed = true;
      let notableInfos = {
        "uDark_cssClass": encodeURI(cssRule.selectorText),
        "uDark_backgroundRepeat": cssStyle.backgroundRepeat || vars.originalBackgroundRepeat, // Curently broken, we need to fix it
      };
      let hasFontRelatedItem = ["font", "font-family", "font-size", "color"].some(x => cssRule.style.getPropertyValue(x));
      if (hasFontRelatedItem) {
        notableInfos["uDark_directCssFont"] = "true";
      }
      options.notableInfos = notableInfos;
      link = uDark.send_data_image_to_parser(link, false, options);
      if (!options.svgImage) {
        let oLink = link;
        if (!options.is_data_image && alSeenCSSImageUrls.has(link)) {
          // On the same request (same details), the browser will not request the same image twice, and therefore use one it fetched without sending it to imageWorker.
          link = uDark.addNocacheToStrLink(link);
        }
        alSeenCSSImageUrls.add(oLink);

        let usedChar = (link.includes("#") ? "" : "#") + uDark.imageSrcInfoMarker
        link += usedChar + new URLSearchParams(notableInfos).toString();

      }

      return 'url("' + link + '")';
    })

    if (options.changed) {
      cssStyle.p_ud_setProperty(vars.property, value);
    }

  }

  css_properties_wording_action(cssStyle, keys, details, cssRule, options) {
    // cssRule.style, wording_action, details, cssRule, options
    keys.forEach(key => {
      let action = uDark.css_properties_wording_action_dict[key];
      if (action) {

        if (action.replace) {
          let value = cssStyle.getPropertyValue(key);
          cssStyle.p_ud_setProperty(key, value.replaceAll(...action.replace));
        }
        if (action.remove) {
          cssStyle.removeProperty(key);
        }
        if (action.stickToProperty) {
          let vars = action.stickToProperty;
          let value = cssStyle.getPropertyValue(key)
          let new_value = vars.stick(value, cssStyle, cssRule, details, options);
          cssStyle.p_ud_setProperty(vars.rKey, new_value);
        }
        if (action.stickConcatToPropery) {
          let vars = action.stickConcatToPropery;
          let value = cssStyle.getPropertyValue(key)
          let new_value = cssStyle.getPropertyValue(vars.rKey) || ""
          if (value && value.includes(vars.sValue)) {
            new_value += " " + vars.stick;
          } else {
            new_value = new_value.replaceAll(vars.stick, "");
          }
          cssStyle.p_ud_setProperty(vars.rKey, new_value);

        }
        if (action.callBacks) {
          action.callBacks.forEach(callBack => {
            callBack(cssStyle, cssRule, details, options, action.variables);
          });
        }
      }

    });
  }
  createInternalProperty = function (leType, atName, condition = true) {
    // We can search in the code for unsafe looping use of the property, and replace it by the internal property with the regex [.](?<!(o|p)_ud_)innerHTML[\s+]*?[+]?= in VSCode
    if (condition) {

      uDark.info("Creating internal property for", leType, atName)

      var originalProperty = Object.getOwnPropertyDescriptor(leType.prototype, atName);
      if (!originalProperty) {
        console.error("No existing property for '", atName, "'", leType, leType.name, leType.prototype, condition)
        return;
      }

      Object.defineProperty(leType.prototype, "p_ud_" + atName, originalProperty);
    }
  }

}

class AllLevels {

  static install = function () {
    {
      globalThis.CSS2Properties = globalThis.CSSStyleProperties || globalThis.CSS2Properties;
      // Any level protected proptotypes for safe intenal use without ternaries or worries.
      CSS2Properties.prototype.p_ud_setProperty = CSS2Properties.prototype.setProperty;
      CSSStyleSheet.prototype.p_ud_replaceSync = CSSStyleSheet.prototype.replaceSync;
      CSSStyleSheet.prototype.p_ud_insertRule = CSSStyleSheet.prototype.insertRule;

      DOMParser.prototype.p_ud_parseFromString = DOMParser.prototype.parseFromString;
      uDark.DOMParser = DOMParser;
      uDark.createInternalProperty(Element, "innerHTML");
      uDark.createInternalProperty(ShadowRoot, "innerHTML");
      uDark.createInternalProperty(CSS2Properties, "backgroundColor");
      uDark.createInternalProperty(Navigator, "serviceWorker", navigator.serviceWorker != undefined);

    }
    {

      String.prototype.protect = function (regexSearch, protectWith) {
        return uDark.str_protect(String(this).valueOf(), regexSearch, protectWith)
      };
      String.prototype.unprotect = function (protectWith) {
        return uDark.str_unprotect(String(this), protectWith)
      };
      String.prototype.protect_numbered = function (regexSearch, protectWith, condition = true) {
        return uDark.str_protect_numbered(String(this), regexSearch, protectWith, condition)
      };
      String.prototype.unprotect_numbered = function (protectWith, condition = true) {
        return uDark.str_unprotect_numbered(String(this), protectWith, condition)
      };
      String.prototype.protect_simple = function (regexSearch, protectWith, condition = true) {
        return uDark.str_protect_simple(String(this), regexSearch, protectWith, condition)
      };
      String.prototype.unprotect_simple = function (protectedWith, condition = true) {
        return uDark.str_unprotect_simple(String(this), protectedWith, condition)
      };
    }

  }
};
const uDark = new uDarkC();
window.uDark = uDark;

const isExtensionPage = document.location.href.startsWith("moz-extension://");
const isSettingsPage = document.title === "UltimaDark Settings";

if (isExtensionPage && isSettingsPage) {
  console.log(
    "Page is UltimaDark Settings, not installing uDark",
    "Loading a lightweight version"
  );

  uDark.getSettings(settings => {
    console.log("Loaded settings:", settings);
  });
} else {

  AllLevels.install();
  new Promise(resolve => {
    resolve(uDark.install())
  }).then((installResult) => {
    installResult !== false && uDark.keypoint("Installed", window.location.href);
  });
}
