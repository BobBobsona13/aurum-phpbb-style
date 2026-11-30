#!/bin/sh
# Builds the install zip: unzip it in the phpBB root and the files land in styles/aurum/.
set -e
cd "$(dirname "$0")"
VERSION=$(sed -n 's/^style_version = //p' styles/aurum/style.cfg)
mkdir -p dist
rm -f "dist/aurum-phpbb-style-$VERSION.zip"
zip -qr "dist/aurum-phpbb-style-$VERSION.zip" styles -x '*.DS_Store'
echo "dist/aurum-phpbb-style-$VERSION.zip"
