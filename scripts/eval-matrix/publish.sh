#!/usr/bin/env bash
# #608: итог eval сборщика — в summary прогона, в лог и комментарием в PR ветки (если PR открыт).
#   scripts/eval-matrix/publish.sh <отчёт.md>
# Окружение: GH_TOKEN, GITHUB_REPOSITORY, GITHUB_REPOSITORY_OWNER, GITHUB_REF_NAME, GITHUB_SHA, GITHUB_STEP_SUMMARY;
#   MODE (quick | full | calibrate) — у каждого режима свой комментарий (обновляется, а не множится);
#   RUN_URL — ссылка на прогон; ARTIFACT_URL — ссылка на артефакт с «Паспортом качества» (assembler.html).
# Комментарий — только про вымышленных личностей eval. Сбой GitHub API прогон не роняет.
set -uo pipefail
md="${1:?нужен путь к отчёту .md}"
summary="${GITHUB_STEP_SUMMARY:-/dev/null}"

if [ ! -f "$md" ]; then
  echo "## 🔴 eval сборщика: отчёт не создан — см. лог" >> "$summary"
  exit 0
fi

links="[Прогон](${RUN_URL:-})"
[ -n "${ARTIFACT_URL:-}" ] && links="$links · [«Паспорт качества» — assembler.html в артефакте]($ARTIFACT_URL)"
links="$links · режим ${MODE:-full} · коммит ${GITHUB_SHA:0:7}"

{ cat "$md"; echo; echo "$links"; } >> "$summary"
# Агент читает отчёт через REST API (артефакты ему недоступны)
echo "::group::report.md"; cat "$md"; echo "::endgroup::"

[ -n "${GH_TOKEN:-}" ] && [ -n "${GITHUB_REPOSITORY:-}" ] && [ -n "${GITHUB_REF_NAME:-}" ] || { echo "нет GH_TOKEN или ветки — комментарий PR не пишем"; exit 0; }
pr=$(gh api "repos/$GITHUB_REPOSITORY/pulls?state=open&head=${GITHUB_REPOSITORY_OWNER}:${GITHUB_REF_NAME}&per_page=1" --jq '.[0].number // empty' 2>/dev/null || true)
if [ -z "$pr" ]; then echo "у ветки $GITHUB_REF_NAME нет открытого PR — комментарий не пишем"; exit 0; fi

marker="<!-- eval-assembler:${MODE:-full} -->"
body="$(mktemp)"
# комментарий GitHub — до 65 536 знаков: отчёт режем с запасом, полный — в summary прогона
{ echo "$marker"; head -c 58000 "$md"; echo; echo; echo "_${links}_"; } > "$body"
id=$(gh api "repos/$GITHUB_REPOSITORY/issues/$pr/comments?per_page=100" --paginate --jq "[.[] | select(.body | startswith(\"$marker\"))][0].id // empty" 2>/dev/null | head -1 || true)
if [ -n "$id" ]; then
  gh api -X PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$id" -F body=@"$body" > /dev/null && echo "комментарий PR #$pr обновлён: $id" || echo "::warning::комментарий PR #$pr не обновлён"
else
  gh api -X POST "repos/$GITHUB_REPOSITORY/issues/$pr/comments" -F body=@"$body" > /dev/null && echo "комментарий PR #$pr создан" || echo "::warning::комментарий PR #$pr не создан"
fi
