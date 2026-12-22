# shellcheck shell=bash
# С2: вызов S3 с подписью v4 средствами curl (для backup / restore / buckets). Подключается через source.
#   s3 <метод> <бакет/ключ?запрос> [аргументы curl…]     бакет — уже с префиксом
: "${S3_ENDPOINT:?}" "${S3_ACCESS_KEY_ID:?}" "${S3_SECRET_ACCESS_KEY:?}"
S3_REGION="${S3_REGION:-kz1}"
s3() {
  local method="$1" path="$2"
  shift 2
  # Ключи — через файл настроек curl (дескриптор), а не аргументом: в списке процессов их не видно.
  curl -sS --fail-with-body -X "$method" --aws-sigv4 "aws:amz:${S3_REGION}:s3" -H 'x-amz-content-sha256: UNSIGNED-PAYLOAD' \
    -K <(printf 'user = "%s:%s"\n' "$S3_ACCESS_KEY_ID" "$S3_SECRET_ACCESS_KEY") "$@" "${S3_ENDPOINT%/}/$path"
}
