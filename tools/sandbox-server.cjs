#!/usr/bin/env node
"use strict";
/*
  ПОРТАЛ-ПЕСОЧНИЦА ABYSS KNIGHT
  -----------------------------
  Локальный HTTP-сервер (порт 8080, слушает 0.0.0.0) с веб-интерфейсом:
    - перетащить папку или zip / выбрать через кнопку → файлы пишутся в
      upload/project/ с сохранением всей структуры папок (пути отдаёт браузер);
    - поддерживается и текст: клавиатурой вставить (Ctrl+V) или в поле;
    - список загруженных файлов, статус ключевых файлов проекта,
      кнопка «Проверить» (пересканирует) и «Очистить upload/project».

  Запуск:  node tools/sandbox-server.cjs   (или npm run sandbox)
  Порт:    PORT (по умолчанию 8080), HOST (по умолчанию 0.0.0.0)
*/

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { audit, printReport, TARGET, ROOT, unpackArchive } = require("./accept-upload.cjs");

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || "0.0.0.0";
const MAX_BODY = 512 * 1024 * 1024; // 512 МБ на один файл

/* Допустимые папки верхнего уровня внутри upload/project */
const ALLOWED_TOP = new Set([
  "source", "legacy", "engine", "integration", "tools", "config", "assets",
  "game", "server", "multiplayer", "shared", "gameplay", "world", "ui", "data",
  "tests", "backups", "reports", "docs", "build"
]);

function safeRel(input) {
  let rel = String(input || "").replace(/\\/g, "/").replace(/\u0000/g, "");
  rel = rel.replace(/^\/+/, "");
  // отрезаем начальные ./ и ../
  const parts = rel.split("/").filter(p => p && p !== ".");
  const out = [];
  for (const p of parts) {
    if (p === "..") { out.pop(); continue; }
    out.push(p);
  }
  if (!out.length) throw new Error("пустой путь");
  return out.join("/");
}

function resolveTarget(rel) {
  // Пути upload/archive/... пишутся в корень репозитория (upload/archive),
  // всё остальное — внутрь upload/project/.
  const rootBase = path.resolve(ROOT);
  const projectBase = path.resolve(TARGET);
  let base = projectBase;
  let clean = rel;
  if (rel === "upload" || rel.startsWith("upload/")) {
    const parts = rel.split("/").filter(Boolean);
    // разрешаем только upload/archive/<файл> (без вложенных обходов)
    if (parts[0] === "upload" && parts[1] === "archive" && parts.length >= 3) {
      base = path.join(rootBase, "upload", "archive");
      clean = parts.slice(2).join("/");
    } else {
      base = projectBase;
    }
  }
  const abs = path.resolve(base, clean);
  if (abs !== base && !abs.startsWith(base + path.sep)) {
    throw new Error("путь вне песочницы");
  }
  return abs;
}

function writeFileSafe(rel) {
  const abs = resolveTarget(rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  return abs;
}

function removeUpload(rel) {
  const abs = resolveTarget(rel);
  if (fs.existsSync(abs)) {
    const st = fs.statSync(abs);
    if (st.isDirectory()) fs.rmSync(abs, { recursive: true, force: true });
    else fs.unlinkSync(abs);
    return true;
  }
  return false;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", c => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error("файл слишком большой"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch (e) {
        reject(new Error("некорректный JSON"));
      }
    });
    req.on("error", reject);
  });
}

function json(res, code, data) {
  const body = JSON.stringify(data);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*"
  });
  res.end(body);
}

const UI_FILE = path.join(__dirname, "sandbox-ui.html");

function htmlPage() {
  return fs.readFileSync(UI_FILE, "utf8");
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
    const p = url.pathname;

    if (req.method === "GET" && (p === "/" || p === "/index.html")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      res.end(htmlPage());
      return;
    }

    if (req.method === "GET" && p === "/api/audit") {
      json(res, 200, audit());
      return;
    }

    if (req.method === "POST" && p === "/api/upload") {
      const rel = safeRel(url.searchParams.get("path"));
      const abs = writeFileSafe(rel);
      const chunks = [];
      let size = 0;
      let aborted = false;
      await new Promise((resolve, reject) => {
        req.on("data", c => {
          size += c.length;
          if (size > MAX_BODY) { aborted = true; reject(new Error("файл слишком большой (>512 МБ)")); req.destroy(); return; }
          chunks.push(c);
        });
        req.on("end", resolve);
        req.on("error", reject);
      });
      if (aborted) return;
      fs.writeFileSync(abs, Buffer.concat(chunks));
      console.log("[UPLOAD] " + rel + "  (" + size + " б)");
      let unpacked = null;
      if (url.searchParams.get("unpack") === "1") {
        unpacked = unpackArchive(abs);
        console.log("[UNPACK] " + rel + " → " + (unpacked.ok ? "ok" : unpacked.error));
      }
      json(res, 200, Object.assign({ ok: true, path: rel, size }, unpacked ? { unpacked: unpacked.ok, unpackError: unpacked.error } : {}));
      return;
    }

    if (req.method === "POST" && p === "/api/clear") {
      // Очистка разрешена только для upload/project (или вложенной папки внутри неё).
      const raw = String(url.searchParams.get("path") || "upload/project").replace(/\\/g, "/");
      const base = path.resolve(ROOT);
      let abs = path.resolve(base, raw);
      const targetBase = path.resolve(TARGET);
      if (abs !== targetBase && !abs.startsWith(targetBase + path.sep)) {
        abs = targetBase; // любые другие пути игнорируем — чистим только песочницу
      }
      if (fs.existsSync(abs)) {
        for (const name of fs.readdirSync(abs)) {
          if (name === ".gitkeep") continue;
          fs.rmSync(path.join(abs, name), { recursive: true, force: true });
        }
      }
      // Восстанавливаем пустые папки-заготовки
      for (const sub of ["source", "legacy/engine", "legacy/extensions", "engine/core",
        "engine/graphics", "engine/animation", "engine/debug", "integration",
        "tools", "config", "assets"]) {
        const dir = path.join(targetBase, sub);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, ".gitkeep"), "");
        }
      }
      json(res, 200, { ok: true, cleared: abs });
      return;
    }

    if (req.method === "GET" && p === "/api/health") {
      json(res, 200, { ok: true, target: TARGET, root: ROOT });
      return;
    }

    json(res, 404, { error: "not found" });
  } catch (err) {
    try { json(res, 400, { error: err.message }); } catch {}
  }
});

server.listen(PORT, HOST, () => {
  console.log("============================================================");
  console.log("  ПЕСОЧНИЦА ABYSS KNIGHT ЗАПУЩЕНА");
  console.log("  http://" + HOST + ":" + PORT + "/");
  console.log("  upload/project → " + TARGET);
  console.log("============================================================");
});
