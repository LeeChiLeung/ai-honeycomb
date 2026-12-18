#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ -e .env ]; then
    printf '%s\n' '.env 已存在，保留现有配置。'
    exit 0
fi
umask 077
set -C
cat > .env <<ENV
MYSQL_ROOT_PASSWORD=$(openssl rand -hex 24)
MYSQL_PASSWORD=$(openssl rand -hex 24)
REDIS_PASSWORD=$(openssl rand -hex 24)
RABBITMQ_PASSWORD=$(openssl rand -hex 24)
USER_TOKEN_SECRET=$(openssl rand -hex 32)
ADMIN_TOKEN_SECRET=$(openssl rand -hex 32)
KEY_SALT=$(openssl rand -hex 32)
SALT_KEY=$(openssl rand -hex 32)
SALT_CAPTCHA=$(openssl rand -hex 32)
TF_ADMIN_USERNAME=admin
TF_ADMIN_PASSWORD=$(openssl rand -hex 16)
# Optional external services; fill in when using their functionality.
OSS_REGION=
OSS_ACCESSKEYID=
OSS_ACCESSKEYSECRET=
OSS_BUCKET=
OSS_BASE_URL=
TENCENT_SECRET_ID=
TENCENT_SECRET_KEY=
ENV
printf '%s\n' '已生成 .env，初始管理员账号和密码见 TF_ADMIN_USERNAME / TF_ADMIN_PASSWORD。'
