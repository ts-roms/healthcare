#!/bin/sh
# Writes .env from .env.example with every secret filled in with fresh random values (infrastructure/self-host/README.md).
# Refuses to overwrite an existing .env: its secrets protect data already stored (keys) and existing sessions.
set -eu
cd "$(dirname "$0")"
if [ -e .env ]; then
  echo ".env already exists; not overwriting it (its keys encrypt data that is already stored)." >&2
  exit 1
fi
command -v openssl > /dev/null || { echo "openssl is required" >&2; exit 1; }

hex() { openssl rand -hex "$1"; }
b64() { openssl rand -base64 "$1" | tr -d '\n'; }

set_value() { # set_value NAME VALUE — replaces "NAME=" (empty) in .env
  value=$(printf '%s' "$2" | sed 's/[\/&|]/\\&/g')
  sed -i.bak "s|^$1=\$|$1=$value|" .env && rm -f .env.bak
}

cp .env.example .env
set_value POSTGRES_PASSWORD "$(hex 24)"
set_value APP_DATABASE_PASSWORD "$(hex 24)"
set_value JWT_ACCESS_SECRET "$(b64 48)"
set_value MFA_ENCRYPTION_KEY "$(b64 32)"
set_value INTEGRATION_PAYLOAD_KEY "$(b64 32)"
set_value S3_ACCESS_KEY_ID "$(hex 16)"
set_value S3_SECRET_ACCESS_KEY "$(hex 32)"
set_value S3_SSE_MASTER_KEY "$(b64 32)"
set_value SEED_ADMIN_PASSWORD "$(hex 12)"
set_value SPEECH_API_KEY "$(hex 24)"
chmod 600 .env
echo "Wrote .env with new secrets. Now set the domains, ACME_EMAIL, the organization and SEED_ADMIN_EMAIL in it."
echo "Keep a copy of .env somewhere safe: without MFA_ENCRYPTION_KEY and INTEGRATION_PAYLOAD_KEY stored data cannot be read."
