#!/bin/sh
set -e
PUID=${PUID:-1000}
PGID=${PGID:-1000}
APP_HOME=/home/harbormaster

# create a user for PUID:PGID so ssh has a home dir to read ~/.ssh from
if ! getent group "$PGID" >/dev/null; then
    groupadd -g "$PGID" harbormaster
fi
if ! getent passwd "$PUID" >/dev/null; then
    useradd -u "$PUID" -g "$PGID" -d "$APP_HOME" -m -s /bin/sh harbormaster
fi
APP_HOME=$(getent passwd "$PUID" | cut -d: -f6)

# copy mounted ssh keys (read-only mount at /ssh) with the permissions ssh requires
if [ -d /ssh ]; then
    mkdir -p "$APP_HOME/.ssh"
    cp -r /ssh/. "$APP_HOME/.ssh/"
    chown -R "$PUID:$PGID" "$APP_HOME/.ssh"
    chmod 700 "$APP_HOME/.ssh"
    find "$APP_HOME/.ssh" -type f -exec chmod 600 {} +
fi

# config folder must be writable by the app (PUT /api/config)
mkdir -p /config
if [ "$(stat -c %u:%g /config)" != "$PUID:$PGID" ]; then
    echo "Setting owner of /config to $PUID:$PGID"
    chown -R "$PUID:$PGID" /config
fi

export HOME="$APP_HOME"

# drop root and start the app as PUID:PGID
exec setpriv --reuid="$PUID" --regid="$PGID" --clear-groups \
    uvicorn main:app --host 0.0.0.0 --port 8000
