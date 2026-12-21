#!/usr/bin/env node
"use strict";
/*
  ПЕСОЧНИЦА ПРИЁМА ЗАГРУЗКИ ABYSS KNIGHT
  --------------------------------------
  Модуль умеет:
    - распаковывать архивы из upload/archive/ и из корня репозитория в upload/project/;
    - нормализовать структуру (если всё завёрнуто в одну папку — поднять наверх);
    - проверять наличие ключевых файлов проекта.

  Экспорт: { audit, ROOT, SANDBOX, ARCHIVE, TARGET, REQUIRED, OPTIONAL, normalizeProject }
  CLI:     node tools/accept-upload.cjs
*/

const fs = require("node:fs");
const path = require("node:path");
const cp = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const SANDBOX = path.join(ROOT, "upload");
const ARCHIVE = path.join(SANDBOX, "archive");
const TARGET = path.join(SANDBOX, "project");

const IGNORE_DIRS = new Set(["node_modules", ".git", "upload", "backups", "dist", ".cache"]);
const ROOT_SCAN_SKIP = new Set([...IGNORE_DIRS, "tools", "game"]);

const ORIGINAL_ROOT_FILES = new Set([
  "ABYSS_REPORT_013.txt", "blackhelm0171.cjs", "eclipse016.cjs", "inspect013.cjs",
  "install011.cjs", "install011.txt", "install012.cjs", "install013.cjs",
  "littleKnight0172.cjs", "main.cjs", "main.txt", "migrate.010.backup.cjs",
  "migrate.cjs", "network015.cjs", "oneworld0151.cjs", "package-lock.json",
  "package.json", "preload015.cjs", "reborn.cjs", "reborn2.cjs", "tinyKnight0173.cjs",
  "update010.js", "update010.txt", "update011.before012.backup.js", "update011.js",
  "update012.js", "update013.js", ".gitignore", ".gitkeep", "README.md"
]);

const REQUIRED = [
  "source/game.html",
  "legacy/engine/base.html",
  "legacy/extensions/desktop.js",
  "legacy/extensions/divinity.js",
  "legacy/extensions/arsenal.js",
  "legacy/extensions/eternal.js",
  "tools/build.cjs",
  "config/modules.json",
  "config/engine2.json",
  "integration/LegacyAdapter.js",
  "engine/core/EngineKernel.js",
  "package.json"
];

const OPTIONAL = [
  "engine/core/ModuleRegistry.js",
  "engine/core/RenderPipeline.js",
  "engine/animation/KnightAnimator.js",
  "engine/graphics/characters/KnightRenderer.js",
  "engine/graphics/characters/TinyKnight.js",
  "engine/graphics/effects/CombatRenderer.js",
  "engine/debug/EngineMonitor.js",
  "engine/graphics/EclipseCombat.js",
  "engine/core/InterfaceRecovery.js",
  "update010.js",
  "update011.js",
  "update012.js",
  "update013.js",
  "package-lock.json"
];

const ARCHIVE_RE = /\.(zip|tar|tgz|tar\.gz|tar\.xz)$/i;

const unpacked = new Map();

function isFile(p) { try { return fs.statSync(p).isFile(); } catch { return false; } }
function isDir(p) { try { return fs.statSync(p).isDirectory(); } catch { return false; } }

function mergeDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    const s = path.join(src, name);
    const d = path.join(dst, name);
    let st;
    try { st = fs.statSync(s); } catch { continue; }
    if (st.isDirectory()) {
      mergeDir(s, d);
    } else {
      fs.mkdirSync(path.dirname(d), { recursive: true });
      fs.copyFileSync(s, d);
    }
  }
  fs.rmSync(src, { recursive: true, force: true });
}

function looksLikeProjectRoot(dir) {
  return fs.existsSync(path.join(dir, "source")) ||
    fs.existsSync(path.join(dir, "package.json")) ||
    fs.existsSync(path.join(dir, "legacy")) ||
    fs.existsSync(path.join(dir, "engine")) ||
    fs.existsSync(path.join(dir, "tools"));
}

function containsProject(sub) {
  return fs.existsSync(path.join(sub, "source", "game.html")) ||
    fs.existsSync(path.join(sub, "legacy", "engine", "base.html")) ||
    (fs.existsSync(path.join(sub, "tools", "build.cjs")) &&
     fs.existsSync(path.join(sub, "package.json")));
}

function normalizeProject() {
  // 1) Обёртка: всё распаковалось в одну папку (abbys-Knight-main/…).
  for (let guard = 0; guard < 8; guard++) {
    if (!isDir(TARGET)) break;
    const entries = fs.readdirSync(TARGET, { withFileTypes: true })
      .filter(e => e.name !== ".gitkeep");
    const dirs = entries.filter(e => e.isDirectory()).map(e => e.name);
    const files = entries.filter(e => e.isFile()).map(e => e.name);
    if (files.length || dirs.length !== 1) break;
    const sub = path.join(TARGET, dirs[0]);
    if (!looksLikeProjectRoot(sub)) break;
    mergeDir(sub, TARGET);
  }
  // 2) Проект внутри подпапки при уже существующих заготовках-папках.
  if (!isDir(TARGET)) return;
  for (const e of fs.readdirSync(TARGET, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const sub = path.join(TARGET, e.name);
    if (sub === path.resolve(TARGET)) continue;
    // не трогаем служебную папку upload
    if (e.name === "upload") continue;
    if (!containsProject(sub)) continue;
    // не поднимаем, если на верхнем уровне уже есть настоящий source/game.html
    if (fs.existsSync(path.join(TARGET, "source", "game.html"))) continue;
    mergeDir(sub, TARGET);
    break;
  }
}

function unpackArchive(file) {
  const name = path.basename(file);
  let stamp = "";
  try {
    const st = fs.statSync(file);
    stamp = st.size + ":" + st.mtimeMs;
  } catch {
    return { name, ok: false, error: "файл недоступен" };
  }
  if (unpacked.get(file) === stamp) {
    return { name, ok: true, error: "", cached: true };
  }
  fs.mkdirSync(TARGET, { recursive: true });
  let res;
  if (/\.zip$/i.test(name)) {
    res = cp.spawnSync("unzip", ["-oq", file, "-d", TARGET], { encoding: "utf8" });
  } else {
    res = cp.spawnSync("tar", ["-xf", file, "-C", TARGET], { encoding: "utf8" });
  }
  const ok = res.status === 0;
  if (ok) {
    unpacked.set(file, stamp);
    normalizeProject();
  }
  return {
    name,
    ok,
    error: ok ? "" : (String(res.stderr || res.error?.message || "ошибка распаковки").trim())
  };
}

function collectFiles(dir, base = dir, out = []) {
  if (!isDir(dir)) return out;
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, base, out);
    } else if (entry.isFile() && entry.name !== ".gitkeep" && !entry.name.startsWith(".")) {
      let size = 0;
      try { size = fs.statSync(full).size; } catch {}
      out.push({ rel: path.relative(base, full).split(path.sep).join("/"), full, size });
    }
  }
  return out;
}

function findByTail(files, rel) {
  const exact = files.find(f => f.rel === rel);
  if (exact) return exact;
  const suffix = "/" + rel;
  return files.find(f => f.rel.endsWith(suffix)) || null;
}

function audit() {
  fs.mkdirSync(TARGET, { recursive: true });
  fs.mkdirSync(ARCHIVE, { recursive: true });

  /* 1. Архивы: upload/archive/* + новые архивы в корне */
  const archives = [];
  const archivePaths = [];
  for (const dir of [ARCHIVE, ROOT]) {
    let list = [];
    try { list = fs.readdirSync(dir); } catch {}
    for (const name of list) {
      if (!ARCHIVE_RE.test(name)) continue;
      const full = path.join(dir, name);
      if (!isFile(full)) continue;
      if (dir === ROOT && (ROOT_SCAN_SKIP.has(name) || ORIGINAL_ROOT_FILES.has(name))) continue;
      archivePaths.push(full);
    }
  }
  for (const file of archivePaths) archives.push(unpackArchive(file));

  normalizeProject();

  /* 2. Новые папки в корне репозитория */
  const rootDirs = [];
  for (const e of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    if (ROOT_SCAN_SKIP.has(e.name) || ORIGINAL_ROOT_FILES.has(e.name)) continue;
    rootDirs.push(e.name);
  }

  /* 3. Осмотр upload/project */
  const files = collectFiles(TARGET);
  const topLevel = isDir(TARGET)
    ? fs.readdirSync(TARGET, { withFileTypes: true })
        .filter(e => e.name !== ".gitkeep")
        .map(e => e.name + (e.isDirectory() ? "/" : ""))
    : [];

  const required = REQUIRED.map(rel => {
    const hit = findByTail(files, rel);
    return { rel, ok: Boolean(hit), size: hit ? hit.size : 0 };
  });
  const optional = OPTIONAL.map(rel => {
    const hit = findByTail(files, rel);
    return { rel, ok: Boolean(hit), size: hit ? hit.size : 0 };
  });
  const missing = required.filter(r => !r.ok).map(r => r.rel);

  const gameHit = files.find(f => /(^|\/)source\/game\.html$/.test(f.rel));
  let projectRoot = null;
  if (gameHit) {
    const abs = gameHit.full.slice(0, gameHit.full.length - "source/game.html".length);
    projectRoot = path.relative(ROOT, abs).split(path.sep).join("/");
  }

  /* 4. Проверка корня репозитория (вдруг файлы закинуты прямо туда) */
  const rootCheck = REQUIRED.map(rel => ({
    rel,
    ok: fs.existsSync(path.join(ROOT, rel))
  }));

  return {
    time: Date.now(),
    archives,
    rootDirs,
    fileCount: files.length,
    topLevel,
    required,
    optional,
    missing,
    projectRoot,
    ready: missing.length === 0,
    rootCheck,
    rootReady: rootCheck.every(r => r.ok)
  };
}

function printReport(report) {
  console.log("ПЕСОЧНИЦА ЗАГРУЗКИ — ABYSS KNIGHT");
  console.log("==================================");

  console.log("\n== Архивы ==");
  if (!report.archives.length) {
    console.log("       (нет — закинь .zip в upload/archive/ или прямо в корень репозитория)");
  } else {
    for (const a of report.archives) {
      console.log((a.ok ? "[OK]   " : "[FAIL] ") + a.name +
        (a.error ? " — " + a.error : (a.cached ? " (уже распакован)" : " → распакован в upload/project/")));
    }
  }

  if (report.rootDirs.length) {
    console.log("\n== Новые папки в корне репозитория ==");
    for (const d of report.rootDirs) console.log("       " + d + "/");
  }

  console.log("\n== В upload/project/ файлов: " + report.fileCount + " ==");
  if (report.topLevel.length) {
    console.log("Верхний уровень: " + report.topLevel.join(", "));
  }

  console.log("\n== Обязательные файлы ==");
  for (const r of report.required) {
    console.log((r.ok ? "[OK]   " : "[MISS] ") + r.rel + (r.ok ? "  (" + r.size + " б)" : ""));
  }
  console.log("\n== Дополнительно ==");
  for (const r of report.optional) {
    console.log((r.ok ? "[OK]   " : "[нет]  ") + r.rel);
  }

  if (report.projectRoot) {
    console.log("\nКорень проекта с game.html: " + report.projectRoot);
  }

  console.log("\n----------------------------------");
  if (report.ready) {
    console.log("ГОТОВО: все ключевые файлы на месте — можно разворачивать и делать 0.18.");
  } else {
    console.log("ОСТАЛОСЬ ПОЛУЧИТЬ: " + report.missing.length + " ключевых файлов (список [MISS] выше).");
  }
  if (report.rootReady && !report.ready) {
    console.log("Примечание: ключевые файлы уже лежат в КОРНЕ репозитория — проект можно собирать оттуда.");
  }
  if (report.fileCount === 0 && !report.archives.length) {
    console.log("Песочница пуста. Кидай файлы в upload/archive/ (zip), upload/project/ (папками) или через портал.");
  }
}

if (require.main === module) {
  printReport(audit());
}

module.exports = {
  audit,
  printReport,
  normalizeProject,
  unpackArchive,
  mergeDir,
  ROOT,
  SANDBOX,
  ARCHIVE,
  TARGET,
  REQUIRED,
  OPTIONAL,
  ORIGINAL_ROOT_FILES
};
