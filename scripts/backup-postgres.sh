# Automated PostgreSQL backup script for Beyond The Limits (Linux / Docker VPS cron)
# Example cron (daily at 03:00 UTC): 0 3 * * * /opt/btl/scripts/backup-postgres.sh
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
CONTAINER_NAME="${POSTGRES_CONTAINER:-btl-postgres}"
DB_USER="${POSTGRES_USER:-btl}"
DB_NAME="${POSTGRES_DB:-btl_dev}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="${BACKUP_DIR}/btl-${DB_NAME}-${TIMESTAMP}.sql.gz"

mkdir -p "$BACKUP_DIR"

if [ -n "${DATABASE_URL:-}" ]; then
  pg_dump "$DATABASE_URL" | gzip > "$OUT_FILE"
else
  docker exec "$CONTAINER_NAME" pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$OUT_FILE"
fi

find "$BACKUP_DIR" -type f -name "btl-*.sql.gz" -mtime +"$RETENTION_DAYS" -delete
echo "Backup written to $OUT_FILE"
