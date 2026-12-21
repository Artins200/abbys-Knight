#!/usr/bin/env node
"use strict";
/*
  ПЕСОЧНИЦА ПРИЁМА ЗАГРУЗКИ ABYSS KNIGHT
  --------------------------------------
  Что делает скрипт:
    1) Находит новые ZIP/архивы, положенные куда угодно в корень репозитория
       (или в upload/archive/) и распаковывает их в upload/project/.
    2) Находит папки, закинутые прямо в корень (например «abbys-Knight-main/»),
       и сообщает, где лежит проект.
    3) Ищет ключевые файлы где угодно внутри upload/project/ (на любой глубине)
       и печатает, чего не хватает.
  Ничего не удаляет и не меняет вне upload/.

  Запуск:  node tools/accept-upload.cjs
      или  npm run accept-upload
*/

const fs = require("node:fs");
const path = require("node:path");
const cp = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const SANDBOX = path.join(ROOT, "upload");
const ARCHIVE = path.join(SANDBOX, "archive");
const TARGET = path.join(SANDBOX, "project");

const ORIGINAL_ROOT_FILES = new Set([
  "ABYSS_REPORT_013.txt", "blackhelm0171.cjs", "eclipse016.cjs", "inspect013.cjs",
  "install011.cjs", "install011.txt", "install012.cjs", "install013.cjs",
  "littleKnight0172.cjs", "main.cjs", "main.txt", "migrate.010.backup.cjs",
  "migrate.cjs", "network015.cjs", "oneworld0151.cjs", "package-lock.json",
  "package.json", "preload015.cjs", "reborn.cjs", "reborn2.cjs", "tinyKnight0173.cjs",
  "update010.js", "update010.txt", "update011.before012.backup.js", "update011.js",
  "update012.js", "update013.js", ".gitignore", ".gitkeep", "tools"
]);

const IGNORE_DIRS = new Set(["node_modules", ".git", "upload", "backups", "dist", ".cache", "_Sandbox"]);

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

const ARCHIVE_RE = /\.(zip|tar|tgz|tar\.gz|tar\.xz|gz)$/i;

function isFile(p) {
  try { return fs.statSync(p).isFile(); } catch { return false; }
}
function isDir(p) {
  try { return fs.statSync(p).isDirectory(); } catch { return false; }
}

function unpack(archivePath) {
  const name = path.basename(archivePath);
  fs.mkdirSync(TARGET, { recursive: true });
  let result;
  if (/\.zip$/i.test(name)) {
    result = cp.spawnSync("unzip", ["-oq", archivePath, "-d", TARGET], { encoding: "utf8" });
  } else if (/\.(tar|tgz|tar\.gz|tar\.xz|gz)$/i.test(name)) {
    result = cp.spawnSync("tar", ["-xf", archivePath, "-C", TARGET], { encoding: "utf8" });
  } else {
    return { name, ok: false, error: "неподдерживаемый формат" };
  }
  return {
    name,
    ok: result.status === 0,
    error: result.status === 0 ? "" : (result.stderr || result.error?.message || "ошибка распаковки")
  };
}

function findNewRootItems() {
  const found = { dirs: [], archives: [] };
  for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name) || ORIGINAL_ROOT_FILES.has(entry.name)) continue;
    const full = path.join(ROOT, entry.name);
    if (entry.isDirectory()) found.dirs.push(entry.name);
    else if (entry.isFile() && ARCHIVE_RE.test(entry.name)) found.archives.push(full);
  }
  return found;
}

function collectFiles(dir, base = dir, out = []) {
  if (!isDir(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      collectFiles(full, base, out);
    } else {
      if(entry.name===".gitkeep"||entry.name.startsWith(".")) continue;
      out.push({ rel: path.relative(base, full).split(path.sep).join("/"), full, size: fs.statSync(full).size });
    }
  }
  return out;
}

function main() {
  console.log("ПЕСОЧНИЦА ЗАГРУЗКИ — ABYSS KNIGHT");
  console.log("==================================");

  // 1. Архивы в upload/archive и в корне
  const archives = [];
  if (isDir(ARCHIVE)) {
    for (const n of fs.readdirSync(ARCHIVE)) {
      const p = path.join(ARCHIVE, n);
      if (isFile(p) && ARCHIVE_RE.test(n)) archives.push(p);
    }
  }
  const newRoot = findNewRootItems();
  archives.push(...newRoot.archives);

  console.log("\n== Архивы ==");
  if (!archives.length) {
    console.log("       (нет — закинь .zip в upload/archive/ или прямо в корень репозитория)");
  } else {
    for (const a of archives) {
      const r = unpack(a);
      console.log((r.ok ? "[OK]   " : "[FAIL] ") + path.relative(ROOT, a) + (r.error ? " — " + r.error : " → распакован в upload/project/"));
    }
  }

  // 2. Новые папки, закинутые в корень
  if (newRoot.dirs.length) {
    console.log("\n== Новые папки в корне репозитория ==");
    for (const d of newRoot.dirs) {
      const files = collectFiles(path.join(ROOT, d));
      const hint = files.find(f => /(^|\/)source\/game\.html$/.test(f.rel));
      console.log("       " + d + "/  (" + files.length + " файлов)" + (hint ? " — похоже на корень проекта" : ""));
    }
  }

  // 3. Осмотр upload/project
  const projectFiles = collectFiles(TARGET);
  console.log("\n== В upload/project/ файлов: " + projectFiles.length + " ==");
  const top = isDir(TARGET) ? fs.readdirSync(TARGET, { withFileTypes: true }).filter(e => !e.name.startsWith(".")) : [];
  if (top.length) {
    console.log("Верхний уровень: " + top.map(e => e.name + (e.isDirectory() ? "/" : "")).join(", "));
  }

  const byRel = new Map();
  for (const f of projectFiles) {
    const parts = f.rel.split("/");
    if (!byRel.has(f.rel)) byRel.set(f.rel, f.full);
    // также индексируем «хвост» пути с любой глубины
    for (let i = 0; i < parts.length - 1; i++) {
      const tail = parts.slice(i).join("/");
      if (!byRel.has("~" + tail)) byRel.set("~" + tail, f.full);
    }
  }
  const locate = rel => byRel.get(rel) || byRel.get("~" + rel) || null;

  console.log("\n== Обязательные файлы ==");
  const missing = [];
  for (const rel of REQUIRED) {
    const hit = locate(rel);
    if (hit) console.log("[OK]   " + rel + "  (" + fs.statSync(hit).size + " б)");
    else { console.log("[MISS] " + rel); missing.push(rel); }
  }
  console.log("\n== Дополнительно ==");
  for (const rel of OPTIONAL) {
    console.log((locate(rel) ? "[OK]   " : "[нет]  ") + rel);
  }

  // Где реально лежит game.html?
  const gameHit = projectFiles.find(f => /(^|\/)source\/game\.html$/.test(f.rel));
  if (gameHit) {
    const projectRoot = gameHit.full.slice(0, gameHit.full.length - "source/game.html".length);
    console.log("\nКорень проекта с game.html: " + path.relative(ROOT, projectRoot));
  }

  console.log("\n----------------------------------");
  if (missing.length === 0) {
    console.log("ГОТОВО: все ключевые файлы на месте — можно собирать и делать 0.18.");
  } else {
    console.log("ОСТАЛОСЬ ПОЛУЧИТЬ: " + missing.length + " ключевых файлов (список [MISS] выше).");
  }
  if (projectFiles.length === 0) {
    console.log("Песочница пуста. Кидай файлы в upload/archive/ (zip) или upload/project/ (папками).");
  }
}

main();
