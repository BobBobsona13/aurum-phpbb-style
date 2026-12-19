# Aurum test board

Local tooling used to test Aurum. Nothing here ships in the style zip.

## Set up

1. Get PHP 8.x (Windows: the "nts x64" zip from windows.php.net). Copy
   `php.ini-development` to `php.ini` and enable `sqlite3`, `pdo_sqlite`, `mbstring`,
   `openssl`, `zip`, `gd`, `fileinfo`.
2. Get the phpBB source for the version you target, e.g.
   `https://codeload.github.com/phpbb/phpbb/zip/refs/tags/release-3.3.20`.
   In its `phpBB/` folder run `php ../composer.phar install --no-dev`.
3. Copy that `phpBB/` folder to `board/` next to this file's parent folder of your
   choice. In `install.yml` replace `BOARD_DIR` with that folder, then:
   `php board/install/phpbbcli.php install install.yml` and delete `board/install/`.
4. Copy `styles/aurum` into `board/styles/aurum` (a copy, not a symlink or junction:
   phpBB resolves real paths and the JS would 404).
5. Edit the `$phpbb_root_path` line in `seed.php` if needed and run `php seed.php`.
   It installs Aurum as the default style and adds forums, subforums, a link forum,
   users with accented/CJK names, ~50 topics, a poll, and long-word test posts.
   Then clear `user_permissions` in `phpbb_users` and purge `board/cache/production/`.
6. `php -S localhost:8088 -t board`

The admin login for this throwaway board is in `install.yml`.

Note: `seed.php` calls `submit_post()` directly, which skips phpBB's request layer,
so titles are stored unescaped. A real post is always HTML-escaped. Run any
"XSS" test content through the posting form, or escape it in the seed first.

## Layout probe

Copy `probe.js` and `matrix.js` into `board/`, open the board in Chrome, and run in the
console:

```js
await new Promise(r => { const s = document.createElement('script'); s.src = '/matrix.js'; s.onload = r; document.head.appendChild(s); });
auRun([1440, 1024, 990, 768, 390], 'light');   // later: auResult
```

Each page in `auPages` loads in an iframe of each width. The probe reports horizontal
overflow, text squeezed into narrow columns, clipped text and broken images.
"all clean" means nothing was found. Test logged in and as a guest.
