# С2: служебный образ kz1 — psql и pg_dump той же версии, что база (17), миграции из репозитория и сценарии. Секретов нет.
#   docker build -f deploy/kz1/ops.Dockerfile -t kniga-ops --build-arg GIT_SHA=$(git rev-parse HEAD) .
FROM postgres:17-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends curl openssl ca-certificates && apt-get clean
ARG GIT_SHA
ENV KZ1_COMMIT=${GIT_SHA}
COPY supabase/migrations /kz1/migrations
COPY deploy/kz1/ops /kz1
COPY deploy/kz1/compose.yaml deploy/kz1/Caddyfile deploy/kz1/host /kz1/host/
RUN mkdir -p /state && chown postgres /state
USER postgres
ENTRYPOINT []
CMD ["/kz1/migrate.sh", "--dry-run"]
