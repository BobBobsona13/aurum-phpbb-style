#!/bin/sh
# Builds the install zip, with the aurum folder at the top.
set -e
cd "$(dirname "$0")"
VERSION=$(sed -n 's/^style_version = //p' styles/aurum/style.cfg)
mkdir -p dist
rm -f "dist/aurum-phpbb-style-$VERSION.zip"
(cd styles && zip -qr "../dist/aurum-phpbb-style-$VERSION.zip" aurum -x '*.DS_Store')
echo "dist/aurum-phpbb-style-$VERSION.zip"
