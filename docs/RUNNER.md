# Свой раннер GitHub Actions (self-hosted) — «kniga-heavy»

Зачем: репозиторий станет приватным, а облачные минуты Actions платные (≈ $0,006 за минуту Linux, в приватном репо `ubuntu-latest` — 2 vCPU).
Тяжёлые job — `e2e`, `e2e-prod` (ci.yml) и `eval` (eval.yml: eval, сборщик, сказки, говорун) — переезжают на свою ВМ: минуты на своём раннере не тарифицируются.
Лёгкие job (`ci`, `flag-line`, `notify`, расписания) остаются в облаке; мелкие — на `ubuntu-slim` (1 vCPU, $0,002 за минуту).

Переключение — **одна переменная репозитория, без PR**: `HEAVY_RUNNER = kniga-heavy`. Пока переменной нет, всё идёт на `ubuntu-latest`, как раньше.

> Обязательные проверки для слияния — `ci`, `e2e`, `e2e-prod`, `flag-line` — **те же имена**, правила защиты `main` менять не нужно.

## 1. Что нужно сделать Данилу (коротко)

1. Поднять ВМ (§2) и поставить на неё раннер (§3–§6).
2. Settings → Secrets and variables → Actions → **Variables** → New repository variable: `HEAVY_RUNNER` = `kniga-heavy`.
3. Проверка без PR: Actions → **ci** → Run workflow (ветка `main`) — `e2e` и `e2e-prod` должны встать на `kniga-heavy` (в логе job: «Runner name: kniga-heavy-1»).
4. Отключить (аварийно или при поломке ВМ): удалить переменную `HEAVY_RUNNER` или поставить `ubuntu-latest` — следующие запуски уйдут в облако. Уже стоящие в очереди на офлайн-раннер job придётся перезапустить.
5. Включить в Settings → Actions → General → «Fork pull request workflows»: **Require approval for all outside collaborators** (раннер для форков не используется — см. §7).

## 2. ВМ

| | Oracle Cloud (Always Free) | Hetzner |
|---|---|---|
| Тип | Ampere A1 — **ARM64**, до 4 OCPU / 24 ГБ | CAX (ARM64) или CX/CPX (x86_64) |
| Минимум для e2e | **4 vCPU, 8 ГБ ОЗУ, 80 ГБ диска** | то же |
| ОС | Ubuntu 24.04 LTS | Ubuntu 24.04 LTS |

Нагрузка (замер за 14 дней до диеты): e2e ≈ 12 мин на прогон (Playwright, 2 воркера), e2e-prod ≈ 3 мин, на PR — по одному разу; ночной e2e на `main`. Один раннер выполняет **один job за раз** — e2e и e2e-prod идут друг за другом (+3–4 мин к ожиданию PR). Если очередь вырастет — вторая ВМ с тем же ярлыком `kniga-heavy` (GitHub раздаст job обоим). **Два раннера на одной ВМ не ставить:** обоим нужны порты Supabase (54321…) и сайта (3000).

Исходящий доступ: github.com, api.github.com, `*.githubusercontent.com`, `ghcr.io`, `mcr.microsoft.com` (образ Playwright), `public.ecr.aws` (образы Supabase), registry.npmjs.org. Входящий — не нужен (раннер сам опрашивает GitHub), SSH закрыть по IP.

### ARM64 или x86_64
- **Supabase CLI** — `.github/actions/supabase-cli` теперь сам берёт `supabase_linux_arm64` / `_amd64` по `uname -m`.
- **Образ Playwright** `mcr.microsoft.com/playwright:v<версия>-noble` — по документации Playwright мультиархитектурный (amd64 + arm64); браузеры и их системные библиотеки внутри образа, на хосте ставить ничего не надо.
- **Образы локального Supabase** (postgres, gotrue, postgrest, storage, kong…) — мультиархитектурные (на них работают Mac на Apple Silicon); в CI часть сервисов отключена (`-x studio,…`).
- **Не проверено на живой ВМ** (ВМ ещё нет). Проверка перед включением — §8. Если `supabase start` или образ Playwright на ARM64 не поднимаются — **ставьте x86_64 (Hetzner CPX/CX)**; в workflows ничего менять не нужно.

## 3. Подготовка ВМ (Ubuntu 24.04, от пользователя с sudo)

```bash
sudo apt-get update && sudo apt-get -y upgrade
sudo apt-get install -y ca-certificates curl git jq unzip build-essential python3 uidmap dbus-user-session
# GitHub CLI (нужен supabase-cli action и flag-line)
sudo mkdir -p -m 755 /etc/apt/keyrings
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg >/dev/null
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list
sudo apt-get update && sudo apt-get install -y gh
# Docker Engine (официальный репозиторий Docker)
curl -fsSL https://get.docker.com | sudo sh
# Node 22 на хосте (для удобства отладки; сами job ставят Node через actions/setup-node, оба архитектуры поддерживаются)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs
sudo apt-get install -y unattended-upgrades   # автообновления безопасности
```

Playwright на хосте **не нужен**: тесты запускаются внутри образа `mcr.microsoft.com/playwright` (workflow скачивает его сам, при повторных запусках берёт из локального кэша Docker). Хостовые зависимости браузеров (`npx playwright install-deps`) нужны только для запуска тестов вручную на самой ВМ.

## 4. Отдельный пользователь для раннера (без sudo)

```bash
sudo adduser --disabled-password --gecos "" gha-runner       # без пароля, без sudo, не в группе sudo
sudo loginctl enable-linger gha-runner                       # нужно для rootless Docker
```

### Docker для этого пользователя — rootless (рекомендуется)
Доступ к обычному Docker (`docker` group) = root на хосте: любой job может смонтировать `/` в контейнер. Rootless Docker этого лишён.

```bash
sudo apt-get install -y docker-ce-rootless-extras
sudo systemctl disable --now docker.service docker.socket    # системный Docker не нужен
sudo -iu gha-runner env XDG_RUNTIME_DIR=/run/user/$(id -u gha-runner) bash    # дальше — внутри этой оболочки
dockerd-rootless-setuptool.sh install
echo 'export DOCKER_HOST=unix:///run/user/$(id -u)/docker.sock' >> ~/.bashrc
systemctl --user enable --now docker
docker run --rm hello-world
```
Если Supabase CLI под rootless не стартует (`supabase start` ругается на сокет или сеть) — запасной вариант: оставить системный Docker и добавить пользователя в группу `docker` (`sudo usermod -aG docker gha-runner`). Тогда ВМ должна быть **выделенной**: на ней нет ничего, кроме раннера, ни секретов, ни других сервисов; и этот риск принимается осознанно (раннер — только этот приватный репозиторий, §7).

## 5. Установка и регистрация раннера

От имени `gha-runner`:

```bash
mkdir -p ~/actions-runner && cd ~/actions-runner
# Архитектура: x64 для x86_64, arm64 для aarch64
ARCH=$([ "$(uname -m)" = "aarch64" ] && echo arm64 || echo x64)
VER=$(curl -fsSL https://api.github.com/repos/actions/runner/releases/latest | jq -r .tag_name | sed 's/^v//')
curl -fsSL -o runner.tgz "https://github.com/actions/runner/releases/download/v${VER}/actions-runner-linux-${ARCH}-${VER}.tar.gz"
tar xzf runner.tgz && rm runner.tgz
```

Регистрация — **на уровне репозитория** (не организации), чтобы раннер видел только `prokodan/kniga-semyi`:
в репозитории Settings → Actions → Runners → **New self-hosted runner** → Linux → выбрать архитектуру → скопировать токен (живёт ~1 час, никуда не записывать и в чат/PR не вставлять):

```bash
./config.sh --url https://github.com/prokodan/kniga-semyi --token <ТОКЕН> \
  --name kniga-heavy-1 --labels kniga-heavy --work _work --unattended --replace
```

Метка `kniga-heavy` — именно та, что подставляет `vars.HEAVY_RUNNER`. (К стандартным меткам `self-hosted, Linux, ARM64|X64` она добавляется автоматически.)

## 6. Запуск как сервис

Служба ставится один раз администратором (sudo), работает от пользователя без sudo:

```bash
cd /home/gha-runner/actions-runner
sudo ./svc.sh install gha-runner
sudo ./svc.sh start
sudo ./svc.sh status        # active (running)
```
Если Docker rootless — службе нужен его сокет: добавьте в `/home/gha-runner/actions-runner/.env` строку `DOCKER_HOST=unix:///run/user/<uid gha-runner>/docker.sock` (`id -u gha-runner`) и перезапустите службу (`sudo ./svc.sh stop && sudo ./svc.sh start`).

В Settings → Actions → Runners раннер `kniga-heavy-1` — **Idle**.

### Автоочистка диска
Образы Playwright (~2 ГБ), Supabase (~3 ГБ), сборки `.next`, `node_modules` и артефакты копятся. Очистка перед каждым job и по таймеру.

`/home/gha-runner/hooks/job-started.sh` (`chmod +x`):
```bash
#!/usr/bin/env bash
# перед каждым job: если диск занят > 75 % — чистим всё, что не используется
use=$(df --output=pcent / | tail -1 | tr -dc 0-9)
if [ "$use" -gt 75 ]; then
  docker container prune -f
  docker image prune -af --filter "until=72h"     # свежие образы Playwright/Supabase остаются
  docker volume prune -f
  docker builder prune -af --filter "until=72h"
fi
find "$HOME/actions-runner/_work/_temp" -mindepth 1 -mtime +1 -delete 2>/dev/null || true
exit 0
```
В `/home/gha-runner/actions-runner/.env` добавить `ACTIONS_RUNNER_HOOK_JOB_STARTED=/home/gha-runner/hooks/job-started.sh`, перезапустить службу.

Раз в неделю — полная очистка (`crontab -e` от `gha-runner`; в воскресенье ночью, когда ночной e2e уже прошёл):
```
17 4 * * 0  docker system prune -af --filter "until=168h" && docker builder prune -af
```
Папка `_work` чистится самим `actions/checkout` (git clean) перед каждым job. Алерт «диск > 85 %» — по желанию, через cron-пульс или монитор провайдера.

## 7. Безопасность

- **Раннер только для этого репозитория** (регистрация на уровне репо, §5). Репозиторий приватный; в организационный пул не добавлять.
- **Не для PR из форков.** В `ci.yml` / `eval.yml` для PR из форка `runs-on` принудительно `ubuntu-latest`. Дополнительно — «Require approval for all outside collaborators» (Settings → Actions → General).
- Пользователь `gha-runner` — без sudo и без пароля; rootless Docker (§4). На ВМ нет ничего, кроме раннера: никаких ключей облака, SSH-ключей от других систем, `.env` продукта.
- Секреты в этих job не нужны: e2e идёт на локальной базе Supabase (публичный демо-ключ CLI) в `AI_MODE=mock`; `eval` получает ключи ИИ из GitHub Secrets только при ручном запуске / в PR своей ветки. Секреты не печатать, в логи не выводить (как и раньше).
- Раннер обновляется сам (авто-обновление бинарника включено по умолчанию); ОС — `unattended-upgrades`, раз в месяц `sudo apt-get dist-upgrade` и перезагрузка.
- ВМ выключена или раннер офлайн → job с `runs-on: kniga-heavy` **ждут до 24 часов** и PR зависает. Что делать: удалить переменную `HEAVY_RUNNER` (§1 п. 4) — а при включённом боте это сделает за вас сторож, см. §10.

## 8. Проверка перед включением переменной

На ВМ от `gha-runner` (раннер уже запущен):
```bash
uname -m && docker info --format '{{.Architecture}}'
docker pull mcr.microsoft.com/playwright:v1.65.1-noble   # сейчас 1.65.1; актуальная — в package-lock.json, @playwright/test
docker run --rm mcr.microsoft.com/playwright:v1.65.1-noble node -v
git clone --depth 1 https://github.com/prokodan/kniga-semyi /tmp/k && cd /tmp/k && supabase start -x studio,imgproxy,mailpit,realtime,edge-runtime,logflare,vector,supavisor,postgres-meta && supabase stop --no-backup
```
(Supabase CLI — `gh release download --repo supabase/cli --pattern "supabase_linux_$(dpkg --print-architecture).tar.gz"`.) Затем — ручной запуск **ci** с `HEAVY_RUNNER=kniga-heavy` (§1 п. 3). Не удалось — x86_64.

Ожидаемое время на ВМ 4 vCPU — оценка, не замер: e2e ≈ как сейчас на облачном раннере (≈ 10–13 мин), e2e-prod ≈ 3 мин; первый запуск дольше на скачивание образов Docker. Реальные цифры — после первого прогона.

## 9. Что и когда запускается (после диеты)

| Событие | ci | e2e | e2e-prod | flag-line |
|---|---|---|---|---|
| PR, код | полный | полный | полный | да |
| PR, только `docs/**` и `*.md` в корне | линтер + 3 теста, читающие `docs/` (остальное пропущено) | зелёный, шаги пропущены | зелёный, шаги пропущены | да |
| Новый пуш в тот же PR | старый прогон отменяется | отменяется | отменяется | отменяется |
| push в `main` (слияние) | да | **нет** (дублирует PR) | да | — |
| Ночью (02:37 Алматы) на `main` | — | да, тревога в Telegram при падении | — | — |
| `eval` на PR | `opened` / `reopened` — один раз; повтор — метка **`eval`** (снять и поставить); пока метка стоит — на каждый пуш | | | |

Облегчённый режим — **только для PR** (на push в `main` и в ночном / ручном запуске всегда полный прогон). Новый тест, читающий `docs/` или корневой `*.md`, нужно добавить в список шага «Тесты, читающие docs/» в `ci.yml`. Пропуск для docs-only сделан **шагами внутри job** (`.github/actions/docs-only`), а не `paths:` на уровне workflow: обязательная проверка всегда отчитывается и PR сливается. Любая неясность (не удалось получить список файлов, ≥ 300 файлов, перенос кода в docs) — полный прогон.

Расписания: `cron-pulse` — раз в 2 часа (был раз в час), `staging-ping` — раз в 3 дня (пауза Supabase Free — после ~7 дней), `digest` — только вручную (как и было).

## 10. Если ВМ остановили

Oracle Always Free останавливает ВМ после 7 дней «простоя». Раннер уходит офлайн, тяжёлые job (`e2e`, `e2e-prod`, `eval`) висят «Waiting for a runner» до 24 ч. За этим следит **сторож** в боте (чат P1e, флаг `bot_v2`): он работает в существующем тике тревог (раз в 5 мин, `/api/cron/alerts`), нового pg_cron нет.

### Что делает бот

1. Смотрит `GET /actions/runners` и ищет раннеры с меткой `kniga-heavy` (и `kniga-light`, если задана `LIGHT_RUNNER`). Нет ни одного в сети — раннер «офлайн»; отсчёт идёт с первой проверки, на которой его не было.
2. Раннер офлайн дольше `RUNNER_OFFLINE_MIN` (по умолчанию 20 мин), а `HEAVY_RUNNER = kniga-heavy` (аналогично `LIGHT_RUNNER = kniga-light`):
   - ставит переменную `ubuntu-latest` (`PATCH /actions/variables/<имя>`) и **запоминает в `bot_settings`**, что переключил он, а не человек;
   - шлёт в группу тревогу: «🛑 Раннер <имя> не в сети N мин. Проверки переключены в облако. Запустить ВМ: <ссылка> → кнопка Start (2–3 мин). Если «Out of capacity» — повторить через 15–30 мин.»;
   - job, стоящие в очереди на метке раннера дольше 20 мин: **отменяет их прогон** (`POST /actions/runs/<id>/cancel`) и, когда прогон остановился (следующий заход, ≈ 5 мин), **перезапускает упавшие и отменённые job** (`POST /actions/runs/<id>/rerun-failed-jobs`) — они уходят в облако. Не больше 10 прогонов за заход. Вместе с job в том же прогоне отменяется и то, что уже шло (например, `ci`), оно тоже перезапускается.
3. Пока раннер офлайн, тревога повторяется — **не чаще раза в 2 часа**.
4. Раннер снова в сети:
   - переключал бот и значение не менялось → переменная возвращается на метку раннера, сообщение «✅ Раннер <имя> снова в сети»;
   - значение менял человек (не то, что записал бот) → бот **ничего не трогает**, только сообщает.
5. `/runner` в Telegram: раннеры (в сети / офлайн / занят), текущие `HEAVY_RUNNER` / `LIGHT_RUNNER`, кто переключил (бот / вручную / не переключали), сколько job в очереди.
6. Нет прав у токена бота (403) — одна тревога «у токена бота нет прав Administration: Read / Variables: Read and write» и тишина до исправления.

### Что сделать Данилу

1. Получив «🛑 Раннер … не в сети»: открыть ссылку из сообщения (консоль Oracle → Compute → Instances → `kniga-heavy-1`) → **Start**; ВМ поднимется за 2–3 мин, служба раннера стартует сама (§6). «Out of capacity» — повторить через 15–30 мин.
2. Ничего больше делать не нужно: как только раннер появится в сети, бот сам вернёт переменную и пришлёт «✅ снова в сети». Проверка — `/runner`.
3. Если переменную переключали вы сами (например, на `ubuntu-latest` на время работ), бот её не трогает — верните `kniga-heavy` руками.
4. Один раз: права токена бота (`GITHUB_TOKEN`, fine-grained) — **Administration: Read-only** (список раннеров), **Variables: Read and write** (переключение), Actions: Read and write (уже есть — отмена и перезапуск прогонов). В Vercel — переменная `ORACLE_INSTANCE_URL` (прямая ссылка на ВМ в консоли Oracle; без неё в тревоге — https://cloud.oracle.com/compute/instances). Необязательно: `RUNNER_OFFLINE_MIN` (минуты, по умолчанию 20).

Проверка без остановки ВМ: на ВМ `cd ~/actions-runner && sudo ./svc.sh stop` (имитация офлайна) → через ~25 мин тревога и переключение; `sudo ./svc.sh start` → «✅ снова в сети», переменная возвращена.
