(() => {
    const UD =
        globalThis.uDark ??
        (
            typeof uDark !== "undefined"
                ? uDark
                : null
        );

    if (
        !UD ||
        typeof UD.edit_str !== "function" ||
        typeof UD.edit_styles_elements !== "function" ||
        typeof UD.edit_styles_attributes !== "function"
    ) {
        throw new Error(
            "UltimaDark CSS editing APIs are not available."
        );
    }

    const results = [];

    const test = (name, callback) => {
        const started = performance.now();

        try {
            const outcome = callback() ?? {};

            results.push({
                test: name,
                pass: outcome.ok !== false,
                ms: Number(
                    (performance.now() - started).toFixed(3)
                ),
                details: outcome.details ?? "",
            });
        } catch (error) {
            results.push({
                test: name,
                pass: false,
                ms: Number(
                    (performance.now() - started).toFixed(3)
                ),
                details: error?.stack ?? String(error),
            });
        }
    };

    const parseDoc = html =>
        new DOMParser().p_ud_parseFromString
            ? new DOMParser().p_ud_parseFromString(html, "text/html")
            : new DOMParser().parseFromString(html, "text/html");

    const layoutCss = [
        "",
        ".layout-header {",
        "    display: flex;",
        "    padding-right: 16px;",
        "    margin-right: auto;",
        "    box-sizing: border-box;",
        "}",
        "@media (max-width: 1333px) {",
        "    .layout-header {",
        "        width: 330px;",
        "    }",
        "    .more-link {",
        "        display: flex;",
        "    }",
        "}",
    ].join("\n");

    test(
        "edit_str preserves verbatim formatting on layout-only CSS",
        () => {
            const output = UD.edit_str(
                layoutCss,
                false,
                false,
                undefined,
                {}
            );

            return {
                ok: output === layoutCss,
                details: {
                    inputLen: layoutCss.length,
                    outputLen: output.length,
                    same: output === layoutCss,
                },
            };
        }
    );

    test(
        "edit_str preserves verbatim formatting on background: none",
        () => {
            const css = ".btn {\n    background: none;\n    display: inline-flex;\n}";
            const output = UD.edit_str(css, false, false, undefined, {});

            return {
                ok: output === css,
                details: { input: css, output },
            };
        }
    );

    test(
        "edit_str preserves @font-face-only stylesheet verbatim",
        () => {
            const css = [
                "@font-face {",
                "    font-family: SampleFont;",
                "    src: url(\"https://example.com/font.woff2\") format(\"woff2\");",
                "    font-weight: 400;",
                "}",
            ].join("\n");
            const output = UD.edit_str(css, false, false, undefined, {});

            return {
                ok: output === css,
                details: { inputLen: css.length, outputLen: output.length },
            };
        }
    );

    test(
        "edit_styles_elements leaves layout-only <style> untouched for SSR hydration and CSP",
        () => {
            const doc = parseDoc(
                `<div id="app"><style>${layoutCss}</style></div>`
            );
            const styleEl = doc.querySelector("#app style");

            UD.edit_styles_elements(
                doc,
                { hasHashCSP: true },
                "ud-edited-background",
                {}
            );

            return {
                ok:
                    styleEl.textContent === layoutCss &&
                    !styleEl.classList.contains("ud-edited-background") &&
                    !styleEl.hasAttribute("nonce"),
                details: {
                    textPreserved: styleEl.textContent === layoutCss,
                    className: styleEl.className,
                    hasNonce: styleEl.hasAttribute("nonce"),
                },
            };
        }
    );

    test(
        "edit_styles_elements still unprotects ud-tag-ptd- placeholders without adding class or nonce",
        () => {
            const doc = parseDoc(
                "<style>ud-tag-ptd-body {\n    display: block;\n}</style>"
            );
            const styleEl = doc.querySelector("style");
            const expected = "body {\n    display: block;\n}";

            UD.edit_styles_elements(
                doc,
                { hasHashCSP: true },
                "ud-edited-background",
                {}
            );

            return {
                ok:
                    styleEl.textContent === expected &&
                    !styleEl.classList.contains("ud-edited-background") &&
                    !styleEl.hasAttribute("nonce"),
                details: {
                    text: styleEl.textContent,
                    className: styleEl.className,
                    hasNonce: styleEl.hasAttribute("nonce"),
                },
            };
        }
    );

    test(
        "edit_styles_elements still edits and marks <style> with colors or nested @media colors",
        () => {
            const css = "@media screen {\n    .card {\n        background: #ffffff;\n        color: #000000;\n    }\n}";
            const doc = parseDoc(`<style>${css}</style>`);
            const styleEl = doc.querySelector("style");

            UD.edit_styles_elements(
                doc,
                { hasHashCSP: true },
                "ud-edited-background",
                {}
            );

            return {
                ok:
                    styleEl.textContent !== css &&
                    styleEl.classList.contains("ud-edited-background") &&
                    styleEl.getAttribute("nonce") === UD.byPassCSPNonce,
                details: {
                    changed: styleEl.textContent !== css,
                    className: styleEl.className,
                    nonce: styleEl.getAttribute("nonce"),
                },
            };
        }
    );

    test(
        "edit_styles_elements still edits CSS custom properties and wording actions",
        () => {
            const css = ":root {\n    --surface: #ffffff;\n    color-scheme: light;\n}";
            const doc = parseDoc(`<style>${css}</style>`);
            const styleEl = doc.querySelector("style");

            UD.edit_styles_elements(
                doc,
                {},
                "ud-edited-background",
                {}
            );

            return {
                ok:
                    styleEl.textContent.includes("--ud-bg--surface") &&
                    styleEl.textContent.includes("dark") &&
                    styleEl.classList.contains("ud-edited-background"),
                details: { output: styleEl.textContent },
            };
        }
    );

    test(
        "edit_styles_attributes skips setAttribute on layout-only inline styles and still edits colors",
        () => {
            const doc = parseDoc(
                '<div id="a" style="display:contents;  padding: 4px"></div>' +
                '<div id="b" style="display: ud-tag-ptd-table"></div>' +
                '<div id="c" style="background: #ffffff; color: #000000"></div>'
            );
            const a = doc.getElementById("a");
            const b = doc.getElementById("b");
            const c = doc.getElementById("c");

            let aSetCalls = 0;
            const origSetAttribute = a.setAttribute.bind(a);
            a.setAttribute = (...args) => {
                aSetCalls++;
                return origSetAttribute(...args);
            };

            UD.edit_styles_attributes(doc, {}, {});

            return {
                ok:
                    aSetCalls === 0 &&
                    a.getAttribute("style") === "display:contents;  padding: 4px" &&
                    b.getAttribute("style") === "display: table" &&
                    c.getAttribute("style") !== "background: #ffffff; color: #000000",
                details: {
                    aSetCalls,
                    aStyle: a.getAttribute("style"),
                    bStyle: b.getAttribute("style"),
                    cStyle: c.getAttribute("style"),
                },
            };
        }
    );

    test(
        "shared options object does not leak didEdit across edit_str calls",
        () => {
            const sharedOptions = {};
            const colored = ".a { color: #000; }";
            const coloredOut = UD.edit_str(colored, false, false, undefined, sharedOptions);
            const layoutOut = UD.edit_str(layoutCss, false, false, undefined, sharedOptions);

            return {
                ok: coloredOut !== colored && layoutOut === layoutCss,
                details: {
                    coloredChanged: coloredOut !== colored,
                    layoutPreserved: layoutOut === layoutCss,
                },
            };
        }
    );

    test(
        "verifyIntegrity chunk rejection still returns { str, rejected } for partial layout chunks",
        () => {
            const chunk = ".a {\n    display: flex;\n} .broken { width:";
            const result = UD.edit_str(chunk, false, true, undefined, {});

            return {
                ok:
                    result &&
                    typeof result === "object" &&
                    !(result instanceof Error) &&
                    typeof result.str === "string" &&
                    result.rejected === " .broken { width:",
                details: result,
            };
        }
    );

    test(
        "transformADocumentBackend transforms <template> content without re-scanning outer untouched <style>",
        () => {
            const tplColorCss = ".tpl-card { background: #ffffff; color: #000000; }";
            const tplLayoutCss = ".tpl-grid {\n    display: grid;\n    gap: 8px;\n}";
            const html = [
                "<!doctype html><html><head>",
                `<style id="outer-layout">${layoutCss}</style>`,
                "</head><body>",
                `<template id="t1"><style id="tpl-color">${tplColorCss}</style><style id="tpl-layout">${tplLayoutCss}</style></template>`,
                ...Array.from({ length: 10 }, (_, i) => `<template id="e${i}"><div>${i}</div></template>`),
                "</body></html>",
            ].join("");
            const doc = parseDoc(html);
            let outerCalls = 0;
            const origEditStr = UD.edit_str;
            UD.edit_str = function (...args) {
                if (args[0] === layoutCss) {
                    outerCalls++;
                }
                return origEditStr.apply(this, args);
            };
            try {
                UD.transformADocumentBackend(
                    doc.documentElement,
                    doc,
                    { dataCount: 1, transientCache: new Map() }
                );
            } finally {
                UD.edit_str = origEditStr;
            }
            const outerStyle = doc.getElementById("outer-layout");
            const t1 = doc.getElementById("t1");
            const tplColor = t1.content.getElementById("tpl-color");
            const tplLayout = t1.content.getElementById("tpl-layout");

            return {
                ok:
                    outerCalls === 1 &&
                    outerStyle.textContent === layoutCss &&
                    !outerStyle.classList.contains("ud-edited-background") &&
                    tplColor.textContent !== tplColorCss &&
                    tplColor.classList.contains("ud-edited-background") &&
                    tplLayout.textContent === tplLayoutCss &&
                    !tplLayout.classList.contains("ud-edited-background"),
                details: {
                    outerCalls,
                    outerPreserved: outerStyle.textContent === layoutCss,
                    tplColorEdited: tplColor.textContent !== tplColorCss,
                    tplLayoutPreserved: tplLayout.textContent === tplLayoutCss,
                },
            };
        }
    );

    const failed = results.filter(r => !r.pass);
    const summary = {
        passed: results.length - failed.length,
        failed: failed.length,
        tests: results.length,
    };

    globalThis.__udCssNoopBench = { results, summary };

    if (failed.length) {
        throw new Error(
            `UltimaDark CSS no-op preservation bench failed: ${failed.map(f => f.test).join(", ")}`
        );
    }
})();
