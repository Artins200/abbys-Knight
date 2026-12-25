"use strict";

/*
    Builds preview/index.html from preview/template.html by injecting
    the epicFinale0174 payload extracted from ../epic0174.cjs.
    Run: node preview/build-preview.cjs
*/

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const installer = fs.readFileSync(path.join(ROOT, "epic0174.cjs"), "utf8");
const template = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");

function extractFunction(text, name) {
    const start = text.indexOf("function " + name + "(");
    if (start < 0) throw new Error("Function not found: " + name);
    let i = text.indexOf("{", start);
    let depth = 0;
    let state = null;
    for (; i < text.length; i++) {
        const ch = text[i];
        const nx = text[i + 1] || "";
        if (state === "line") {
            if (ch === "\n") state = null;
            continue;
        }
        if (state === "block") {
            if (ch === "*" && nx === "/") { state = null; i++; }
            continue;
        }
        if (state === "'" || state === '"' || state === "`") {
            if (ch === "\\") { i++; continue; }
            if (ch === state) state = null;
            continue;
        }
        if (ch === "/" && nx === "/") { state = "line"; continue; }
        if (ch === "/" && nx === "*") { state = "block"; continue; }
        if (ch === "'" || ch === '"' || ch === "`") { state = ch; continue; }
        if (ch === "{") depth++;
        else if (ch === "}") {
            depth--;
            if (depth === 0) return text.slice(start, i + 1);
        }
    }
    throw new Error("Unbalanced braces in: " + name);
}

const payloadFn = extractFunction(installer, "epicFinale0174");
new vm.Script(payloadFn, { filename: "epicFinale0174.js" });

const marker = "//__EPIC_PAYLOAD__";
if (!template.includes(marker)) {
    throw new Error("Template placeholder not found: " + marker);
}

const html = template.replace(
    marker,
    payloadFn + "\n;epicFinale0174();\n"
);

if (/<\/script\s*>/i.test(payloadFn)) {
    throw new Error("Payload contains a closing script tag.");
}

const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
let checked = 0;
for (const m of scripts) {
    if (!m[1].trim()) continue;
    new vm.Script(m[1], { filename: "preview-script-" + (++checked) + ".js" });
}

const out = path.join(__dirname, "index.html");
fs.writeFileSync(out, html, "utf8");

console.log("[OK] preview/index.html written (" +
    (Buffer.byteLength(html) / 1024).toFixed(1) + " KB, " +
    checked + " scripts validated)");
