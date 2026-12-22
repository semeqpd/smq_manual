#!/bin/sh
# usage: run.sh <the collector's repository> <output folder> [script]
# Builds nothing by itself: docker build -t coletor-capture . first.
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$2"
exec docker run --rm --network none -v "$1":/app:ro -v "$HERE":/cap:ro -v "$2":/out coletor-capture sh -c '
mkdir -p /run/mysqld && chown mysql /run/mysqld
mariadbd --user=mysql --skip-grant-tables --skip-networking >/tmp/db.log 2>&1 &
Xvfb :9 -screen 0 800x480x24 >/dev/null 2>&1 &
export DISPLAY=:9 KIVY_NO_ARGS=1 LIBGL_ALWAYS_SOFTWARE=1 PYTHONPATH=/cap PYTHONDONTWRITEBYTECODE=1 SDL_VIDEODRIVER=x11
for i in $(seq 60); do [ -S /run/mysqld/mysqld.sock ] && break; sleep 0.25; done; sleep 1
python -u /cap/'"${3:-capture.py}"'; r=$?; chown -R '"$(id -u):$(id -g)"' /out; exit $r'
