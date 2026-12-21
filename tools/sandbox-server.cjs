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
const { audit, printReport, TARGET, ROOT } = require("./accept-upload.cjs");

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
  const base = path.resolve(TARGET);
  const abs = path.resolve(base, rel);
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

function htmlPage() {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Песочница Abyss Knight — загрузка файлов</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 22px;
    font: 15px/1.5 Consolas, ui-monospace, monospace;
    background: radial-gradient(ellipse at 50% 0%, #18233c, #070b16 70%);
    color: #dbe4f4; min-height: 100vh;
  }
  h1 { font: 700 22px Georgia, serif; letter-spacing: 1px; color: #ffdd99; margin: 0 0 4px; }
  .sub { color: #8ea2c4; font-size: 12px; margin-bottom: 18px; }
  .grid { display: grid; grid-template-columns: 1.15fr .85fr; gap: 18px; max-width: 1200px; margin: 0 auto; }
  @media (max-width: 880px) { .grid { grid-template-columns: 1fr; } }
  .card {
    background: linear-gradient(160deg, #1c2740, #0f1628);
    border: 1px solid #3a4a68; box-shadow: 0 12px 40px #0008;
    padding: 16px;
  }
  .card h2 { margin: 0 0 10px; font-size: 14px; letter-spacing: 2px; color: #ffd68a; text-transform: uppercase; }
  #drop {
    border: 2px dashed #5a6f9a; padding: 26px 18px; text-align: center;
    transition: .15s; cursor: pointer; border-radius: 4px;
  }
  #drop.hot { border-color: #ffd68a; background: #1f2e4d; }
  #drop b { display: block; font-size: 17px; color: #f2e8cf; margin-bottom: 6px; }
  #drop small { color: #8ea2c4; font-size: 12px; }
  .btns { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
  button {
    font: inherit; padding: 9px 14px; cursor: pointer; color: #ffe4ad;
    background: linear-gradient(#4a3925, #2c2117); border: 1px solid #c19b60;
    letter-spacing: 1px; transition: .12s;
  }
  button:hover:not(:disabled) { filter: brightness(1.25); transform: translateY(-1px); }
  button:disabled { opacity: .45; cursor: not-allowed; }
  button.ghost { background: #22304a; border-color: #4a5f86; color: #cfe0ff; }
  button.danger { background: #4a1f2a; border-color: #a34a5e; color: #ffb9c6; }
  textarea {
    width: 100%; min-height: 80px; background: #0b1222; color: #dbe4f4;
    border: 1px solid #33415e; padding: 10px; font: inherit; resize: vertical;
  }
  .hint { color: #8ea2c4; font-size: 12px; margin-top: 6px; }
  .bar { height: 9px; background: #101a2e; border: 1px solid #33415e; margin: 12px 0 6px; }
  .bar > i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #d5a35b, #ffe7a8); transition: width .12s; }
  #log { max-height: 170px; overflow: auto; margin-top: 8px; font-size: 12px; color: #9fb2d0; white-space: pre-wrap; }
  .badge { display: inline-block; padding: 1px 6px; font-size: 11px; border: 1px solid; margin-left: 4px; vertical-align: 1px; }
  .ok { color: #8be0a0; border-color: #3f7a52; }
  .miss { color: #ff9aa4; border-color: #8a3f4b; }
  .files { max-height: 420px; overflow: auto; border: 1px solid #2a3860; background: #0b1222; }
  .files div { padding: 4px 8px; border-bottom: 1px solid #172038; font-size: 12px; display: flex; justify-content: space-between; gap: 8px; }
  .files div:hover { background: #14203a; }
  .files span { color: #6f83a5; white-space: nowrap; }
  .files b { font-weight: 400; word-break: break-all; }
  .files button.mini { padding: 0 5px; font-size: 11px; border-color: #7a4a56; background: #351a22; color: #ffb9c6; }
  .statusline { display: flex; flex-wrap: wrap; gap: 12px; margin: 4px 0 10px; font-size: 12px; color: #a9bbd8; }
  .statusline b { color: #ffe2a0; }
</style>
</head>
<body>
<h1>Песочница Abyss Knight</h1>
<div class="sub">Сюда можно бросить всю папку проекта (или zip) — файлы запишутся в <code>upload/project/</code>, сохраняя структуру папок. Агент увидит их и продолжит работу.</div>
<div class="grid">
  <div class="card">
    <h2>1 · Перетащи файлы или папки</h2>
    <div id="drop">
      <b>Перетащи сюда папку целиком</b>
      <small>или zip / отдельные файлы · либо клик, чтобы выбрать</small>
    </div>
    <input id="picker" type="file" multiple webkitdirectory style="display:none">
    <input id="pickerFiles" type="file" multiple style="display:none">
    <div class="btns">
      <button id="pickDir">Выбрать папку</button>
      <button id="pickFiles" class="ghost">Выбрать файлы</button>
      <button id="check" class="ghost">Проверить шкаф</button>
      <button id="clear" class="danger">Очистить upload/project</button>
    </div>
    <h2 style="margin-top:18px">2 · Или вставь текст файла</h2>
    <textarea id="text" placeholder="Путь, например source/game.html (можно из выпадающего списка), или просто текст — сохранится как upload/project/pasted.txt"></textarea>
    <div class="btns">
      <button id="saveText">Сохранить текст</button>
      <button id="pasteClip" class="ghost">Вставить из буфера</button>
    </div>
    <div class="hint">Клавиши Ctrl+V работают в любом месте страницы (если фокус не в поле).</div>
    <div class="bar"><i id="prog"></i></div>
    <div id="status" class="hint">Готово к приёму.</div>
    <div id="log"></div>
  </div>
  <div class="card">
    <h2>3 · Статус проекта</h2>
    <div class="statusline" id="summary">проверяю…</div>
    <div class="files" id="files"></div>
    <div class="hint" id="fileStats"></div>
  </div>
</div>
<script>
const $ = id => document.getElementById(id);
let queue = [];
let busy = false;
let totalBytes = 0;
let sentBytes = 0;

function log(msg) {
  const el = $("log");
  el.textContent += msg + "\\n";
  el.scrollTop = el.scrollHeight;
}
function setStatus(t) { $("status").textContent = t; }
function setProg() {
  const pct = totalBytes ? Math.round(sentBytes / totalBytes * 100) : 0;
  $("prog").style.width = pct + "%";
  if (totalBytes) $("status").textContent = "Загрузка… " + pct + "% (" + (sentBytes/1024/1024).toFixed(1) + " / " + (totalBytes/1024/1024).toFixed(1) + " МБ)";
}

function addFiles(list) {
  for (const f of list) {
    let rel = f.webkitRelativePath || f.name;
    // если выбрали корневую папку-обёртку вида abbys-Knight/, снимем её для удобства
    queue.push({ file: f, rel });
  }
  if (queue.length) processQueue();
}

async function processQueue() {
  if (busy) return;
  busy = true;
  totalBytes = 0; sentBytes = 0;
  for (const q of queue) totalBytes += q.file.size;
  setProg();
  while (queue.length) {
    const q = queue.shift();
    try {
      const r = await fetch("/api/upload?path=" + encodeURIComponent(q.rel), {
        method: "POST",
        body: q.file,
        headers: { "Content-Type": "application/octet-stream" }
      });
      const info = await r.json();
      if (!r.ok) throw new Error(info.error || r.status);
      sentBytes += q.file.size;
      setProg();
      log("✓ " + info.path + "  (" + info.size + " б)");
    } catch (e) {
      sentBytes += q.file.size;
      setProg();
      log("✗ " + q.rel + " — " + e.message);
    }
  }
  setStatus("Приём завершён. Обновляю статус…");
  busy = false;
  await refresh();
}

async function refresh() {
  try {
    const r = await fetch("/api/audit");
    const a = await r.json();
    $("summary").innerHTML =
      "Файлов: <b>" + a.fileCount + "</b> · " +
      (a.ready
        ? '<span class="badge ok">все ключевые файлы на месте</span>'
        : '<span class="badge miss">не хватает ' + a.missing.length + " ключевых</span>") +
      (a.projectRoot ? " · корень: <b>" + a.projectRoot + "</b>" : "");
    const files = (a.required || []).map(f =>
      "<div><b>" + f.rel + "</b><span>" + (f.ok ? f.size + " б" : "—") +
      ' <span class="badge ' + (f.ok ? "ok" : "miss") + '">' + (f.ok ? "OK" : "нет") + "</span></span></div>"
    ).join("");
    $("files").innerHTML = files + (a.topLevel && a.topLevel.length
      ? '<div><b>upload/project/</b><span>' + a.topLevel.join(", ") + "</span></div>" : "");
    $("fileStats").textContent = "Всего файлов в upload/project/: " + a.fileCount;
  } catch (e) {
    $("summary").textContent = "статус недоступен: " + e.message;
  }
}

$("drop").addEventListener("click", () => $("picker").click());
$("pickDir").addEventListener("click", () => $("picker").click());
$("pickFiles").addEventListener("click", () => $("pickerFiles").click());
$("picker").addEventListener("change", e => { addFiles(e.target.files); e.target.value = ""; });
$("pickerFiles").addEventListener("change", e => { addFiles(e.target.files); e.target.value = ""; });

for (const ev of ["dragenter","dragover"]) {
  $("drop").addEventListener(ev, e => { e.preventDefault(); $("drop").classList.add("hot"); });
}
for (const ev of ["dragleave","drop"]) {
  $("drop").addEventListener(ev, e => { e.preventDefault(); $("drop").classList.remove("hot"); });
}
$("drop").addEventListener("drop", async e => {
  e.preventDefault();
  const items = e.dataTransfer.items;
  if (!items) { addFiles(e.dataTransfer.files); return; }
  const collected = [];
  const walk = async (entry, prefix) => {
    if (entry.isFile) {
      await new Promise(res => entry.file(f => {
        collected.push(new File([f], f.name));
        collected[collected.length-1]._rel = prefix + f.name;
        res();
      }));
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      let batch;
      do {
        batch = await new Promise(res => reader.readEntries(res));
        for (const child of batch) await walk(child, prefix + entry.name + "/");
      } while (batch.length);
    }
  };
  const roots = [];
  for (const it of items) { const entry = it.webkitGetAsEntry && it.webkitGetAsEntry(); if (entry) roots.push(entry); }
  if (roots.length) {
    for (const r of roots) await walk(r, "");
    for (const f of collected) {
      if (f._rel) queue.push({ file: f, rel: f._rel });
    }
    if (queue.length) processQueue();
  } else {
    addFiles(e.dataTransfer.files);
  }
});

async function saveText() {
  const text = $("text").value;
  if (!text.trim()) return;
  const p = prompt("Путь внутри upload/project (например source/game.html):", "pasted.txt");
  if (!p) return;
  try {
    const r = await fetch("/api/upload?path=" + encodeURIComponent(p), {
      method: "POST", body: new Blob([text]), headers: { "Content-Type": "application/octet-stream" }
    });
    const info = await r.json();
    if (!r.ok) throw new Error(info.error);
    log("✓ " + info.path + " (" + info.size + " б)");
    $("text").value = "";
    refresh();
  } catch (e) { alert("Ошибка: " + e.message); }
}
$("saveText").addEventListener("click", saveText);
$("pasteClip").addEventListener("click", async () => {
  try { $("text").value = await navigator.clipboard.readText(); }
  catch (e) { alert("Нет доступа к буферу — вставь Ctrl+V в поле"); }
});
document.addEventListener("paste", e => {
  if (document.activeElement === $("text")) return;
  const files = e.clipboardData && e.clipboardData.files;
  if (files && files.length) { addFiles(files); return; }
  const t = e.clipboardData && e.clipboardData.getData("text");
  if (t && t.length > 40) { $("text").value += t; log("вставлен текст в поле, выбери путь и «Сохранить текст»"); }
});
$("check").addEventListener("click", refresh);
$("clear").addEventListener("click", async () => {
  if (!confirm("Удалить всё содержимое upload/project/?")) return;
  await fetch("/api/clear?path=upload/project", { method: "POST" });
  log("upload/project очищен");
  refresh();
});
refresh();
setInterval(() => { if (!busy) refresh(); }, 4000);
</script>
</body>
</html>`;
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
      json(res, 200, { ok: true, path: rel, size });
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
