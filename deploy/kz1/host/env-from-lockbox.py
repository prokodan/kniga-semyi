#!/usr/bin/env python3
"""С2: ответ Lockbox → файл окружения контейнеров kz1 (deploy/kz1/README.md, список — deploy/kz1/kz1.env.example).

Регион kz1 читает значения с приставкой KZ1_, а сам контейнер (DATA_REGION=kz1) — ещё и без неё (docs/REGIONS.md §3).
В Lockbox значение лежит один раз, без приставки; вторую копию добавляем здесь. Значения не печатаем никогда — только имена.
"""
import json
import re
import sys

# Без чего kz1 не запускаем (см. kz1.env.example).
REQUIRED = [
    "APP_ORIGIN", "DATABASE_URL", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY", "S3_BUCKET_PREFIX", "CRON_SECRET",
    "TOKEN_PEPPER", "AUTH_PEPPER", "ACCOUNT_KEY", "LISTEN_SECRET", "ADMIN_PIN", "BACKUP_CERT",
]
# Одинаково для любого kz1 — в Lockbox не нужны, но значение оттуда главнее.
DEFAULTS = {
    "APP_ENV": "production", "REGION": "kz1", "DATA_REGION": "kz1", "AI_MODE": "mock", "STORAGE_DRIVER": "s3",
    "S3_ENDPOINT": "https://storage.yandexcloud.kz", "S3_REGION": "kz1", "DATABASE_POOL_MAX": "10",
}
# Читаются и с приставкой: lib/regions/registry.ts (ADAPTER_ENV) и ключи семей (lib/db/keys/server.ts).
PREFIXED = [
    "DATABASE_URL", "DATABASE_POOL_MAX", "DATABASE_CA_CERT", "STORAGE_DRIVER", "S3_ENDPOINT", "S3_REGION", "S3_ACCESS_KEY_ID",
    "S3_SECRET_ACCESS_KEY", "S3_BUCKET_PREFIX", "S3_FORCE_PATH_STYLE", "S3_PUBLIC_BASE_URL", "CRON_SECRET", "ACCOUNT_KEY",
    "FAMILY_KEK", "FAMILY_KEK_ID", "FAMILY_KEK_PREV", "FAMILY_KEK_PREV_ID",
]
NAME = re.compile(r"^[A-Z][A-Z0-9_]*$")


def build(payload: dict) -> tuple[dict, list]:
    values, errors = dict(DEFAULTS), []
    for entry in payload.get("entries", []):
        key, value = entry.get("key", ""), (entry.get("textValue") or "").strip()
        if not NAME.match(key):
            errors.append(f"имя «{key}» — только ЗАГЛАВНЫЕ латинские буквы, цифры и _")
        elif "'" in value:
            errors.append(f"{key}: в значении есть апостроф — смените значение")
        elif value:
            values[key] = value.replace("\r", "").replace("\n", "\\n")
    errors += [f"{key}: не задано" for key in REQUIRED if not values.get(key)]
    if values.get("APP_ORIGIN") and not re.match(r"^https?://[^/\s]+$", values["APP_ORIGIN"]):
        errors.append("APP_ORIGIN: нужен адрес вида https://имя без «/» на конце")
    for key in PREFIXED:
        if values.get(key):
            values.setdefault(f"KZ1_{key}", values[key])
    return values, errors


def main(src: str, dst: str) -> int:
    with open(src, encoding="utf-8") as f:
        values, errors = build(json.load(f))
    if errors:
        print("✗ настройки в Lockbox:\n  " + "\n  ".join(errors))
        return 1
    with open(dst, "w", encoding="utf-8") as f:
        f.writelines(f"{k}='{v}'\n" for k, v in sorted(values.items()))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
