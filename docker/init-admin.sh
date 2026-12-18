#!/bin/sh
set -eu

# The initial schema has no admin account and t_adminUser.id is not auto-incrementing.
# Encode input as hex so passwords and user names cannot break the SQL statement.
username_hex=$(printf '%s' "$TF_ADMIN_USERNAME" | od -An -tx1 | tr -d ' \n')
password_hex=$(printf '%s' "$TF_ADMIN_PASSWORD" | od -An -tx1 | tr -d ' \n')
MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql --protocol=socket -uroot "$MYSQL_DATABASE" <<SQL
ALTER TABLE t_adminUser MODIFY id INT NOT NULL AUTO_INCREMENT;
INSERT INTO t_adminUser (username, password, phone, state)
VALUES (UNHEX('$username_hex'), MD5(UNHEX('$password_hex')), '', 1);
SQL
