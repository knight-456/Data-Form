# Automated PostgreSQL backup script for Windows PowerShell (local Docker)
param(
  [string]$BackupDir = ".\backups",
  [string]$Container = "btl-postgres",
  [string]$DbUser = "btl",
  [string]$DbName = "btl_dev",
  [int]$RetentionDays = 14
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
$timestamp = (Get-Date).ToUniversalTime().ToString("yyyyMMddTHHmmssZ")
$outFile = Join-Path $BackupDir "btl-$DbName-$timestamp.sql"

docker exec $Container pg_dump -U $DbUser $DbName | Out-File -FilePath $outFile -Encoding utf8

Get-ChildItem -Path $BackupDir -Filter "btl-*.sql" |
  Where-Object { $_.LastWriteTimeUtc -lt (Get-Date).ToUniversalTime().AddDays(-$RetentionDays) } |
  Remove-Item -Force

Write-Host "Backup written to $outFile"
