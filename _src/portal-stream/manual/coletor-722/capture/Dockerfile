# The collector's program (Kivy) on a virtual screen, for capture.py. Run with --network none.
FROM python:3.12-slim-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends \
    xvfb x11-utils xdotool openbox dbus-x11 onboard gir1.2-atspi-2.0 at-spi2-core gsettings-desktop-schemas gnome-icon-theme librsvg2-common gir1.2-ayatanaappindicator3-0.1 dconf-cli dconf-gsettings-backend \
    mariadb-server libgl1 libgl1-mesa-dri libgles2 libegl1 libmtdev1 xclip imagemagick \
    libsdl2-2.0-0 libsdl2-image-2.0-0 libsdl2-ttf-2.0-0 fonts-dejavu procps && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir "Kivy==2.3.1" "kivy_garden.matplotlib==0.1.1.dev0" matplotlib numpy pandas requests \
    "mysql-connector-python" msgpack pillow six "setuptools<75"
