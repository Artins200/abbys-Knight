════════════════════════════════════════════════════════════════
  ПЕСОЧНИЦА ДЛЯ ЗАГРУЗКИ ПРОЕКТА ABYSS KNIGHT
════════════════════════════════════════════════════════════════

Куда кидать файлы (в рабочей области репозитория abyss-Knight):

  upload/archive/   ← СЮДА кидай ZIP-архив(ы) всей папки проекта
                      (можно несколько частей: part1.zip, part2.zip …)

  upload/project/   ← ИЛИ/ТАКЖЕ сюда кидай папки и файлы напрямую —
                      структура папок сохранится как есть.
                      Пример: upload/project/source/game.html
                              upload/project/engine/...
                              upload/project/legacy/...
                              upload/project/tools/build.cjs

После того как закинешь — напиши «готово», и я:
  1) распакую всё из upload/archive/ в upload/project/ (если это архивы);
  2) пройду по дереву и проверю, что на месте ключевые файлы:
     source/game.html, legacy/engine/base.html, legacy/extensions/*.js,
     tools/build.cjs, config/modules.json, config/engine2.json, engine/**,
     integration/LegacyAdapter.js, update0xx.js / *.cjs, package.json;
  3) соберу (tools/build.cjs) и проверю game/index.html;
  4) начну делать обновление 0.18 по 9 пунктам ТЗ.

Что важно не потерять при сборе архива:
  - папку source/ (там game.html — базовый движок)
  - папки legacy/, engine/, integration/, tools/, config/
  - все *.js и *.cjs из корня
  - package.json, package-lock.json

Если репозиторий слишком большой для загрузки — собери архив БЕЗ
node_modules/ и backups/ и без тяжёлых assets (или загрузи по частям).

Если хочешь — можно закинуть и просто git-репозиторий проекта целиком
(папка .git), я его подхвачу.
