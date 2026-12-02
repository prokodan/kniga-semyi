#!/usr/bin/env bash
# Общий кэш eval для всех веток (z6/eval-speed). actions/cache виден только своей ветке и main, поэтому после каждого
# прогона сборщика объединённый кэш ещё и выкладывается артефактом `eval-cache`; здесь — подтянуть самый свежий такой
# артефакт с любой ветки этого репозитория и добавить недостающие ключи в папку кэша (то, что уже есть, не трогаем).
# Артефакты из форков не берём (кэш = ответы ИИ, чужой файл подменил бы оценку). Сбой — предупреждение, не падение.
#   GH_TOKEN=… scripts/eval-matrix/cache-shared.sh eval-cache
set -uo pipefail
dir="${1:-eval-cache}"
tmp="${RUNNER_TEMP:-/tmp}/eval-cache-shared"
mkdir -p "$dir"
run=$(gh api "repos/$GITHUB_REPOSITORY/actions/artifacts?name=eval-cache&per_page=30" \
  --jq '[.artifacts[] | select(.expired | not) | select(.workflow_run.head_repository_id == .workflow_run.repository_id)][0].workflow_run.id // empty' 2>/dev/null)
if [ -z "$run" ]; then echo "общий кэш eval: артефакта пока нет"; exit 0; fi
rm -rf "$tmp"
if gh run download "$run" -R "$GITHUB_REPOSITORY" -n eval-cache -D "$tmp" > /dev/null 2>&1; then
  echo "общий кэш eval: прогон $run"
  node scripts/eval-matrix/cache-union.mjs "$dir" "$tmp"
else
  echo "::warning::общий кэш eval: не скачан (прогон $run) — только кэш ветки"
fi
exit 0
