#!/usr/bin/env bash
# Один прогон eval сборщика (z6/eval-speed) — общий для задачи личности в матрице и для последовательного прогона.
#   scripts/eval-matrix/run.sh <личности через запятую> <отчёт.md> <отчёт.json>
# Аргументы CLI — те же, что раньше собирал workflow (#447 #498 #527); логику оценки не меняет.
# Окружение: QUESTIONS, LABEL, BEFORE_ONLY, PRINT, ASSEMBLE, AI_MODE, OPENAI_API_KEY,
#   MODE (quick | full | rescore | ab | calibrate), MODE_FLAG=1 — CLI понимает --mode (после слияния чата Q),
#   JUDGE_NOISE — сколько глав мерить на шум оценщика; только при MODE=calibrate.
set -euo pipefail
personas="$1"; out="$2"; json="$3"
mkdir -p "$(dirname "$out")" "$(dirname "$json")"

args=(--personas "$personas" --questions "${QUESTIONS:-4}" --label "${LABEL:-до / после}" --out "$out" --json "$json")
if [ -z "${BEFORE_ONLY:-}" ]; then
  args+=(--after --compare eval/baseline/assembler-before.md --compare-after eval/baseline/assembler-after.md --print "${PRINT:-saule:roots}")
  assemble="${ASSEMBLE:-}"
  # без ключа OpenAI оценщик — Flash: собирать им же нельзя (оценщик ≠ сборщик) → только Flash-Lite, как в #447
  if [ "${AI_MODE:-mock}" != "mock" ] && [ -z "${OPENAI_API_KEY:-}" ]; then assemble="flash-lite"; echo "::warning::нет OPENAI_API_KEY — оценщик Flash, сборка только Flash-Lite"; fi
  [ -n "$assemble" ] && args+=(--assemble "$assemble")
  # #527: шум оценщика (≈ 18 вызовов мимо кэша) — только при калибровке
  if [ "${MODE:-full}" = "calibrate" ] && [ -n "${JUDGE_NOISE:-}" ] && [ "${JUDGE_NOISE}" != "0" ]; then args+=(--judge-noise "$JUDGE_NOISE"); fi
fi
if [ "${MODE_FLAG:-}" = "1" ]; then
  args+=(--mode "${MODE:-full}")
elif [ "${MODE:-full}" != "full" ] && [ "${MODE:-full}" != "calibrate" ]; then
  echo "::notice::mode=${MODE}: в CLI сборщика ещё нет --mode (появится с чатом Q) — прогон как full"
fi

echo "eval-assembler ${args[*]}"
npx tsx scripts/eval-assembler.ts "${args[@]}"
