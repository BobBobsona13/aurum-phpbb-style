# Aurum — phpBB 3.3 style

By **Beyondchat Team**.

Dark, card-based style with a glowing gold accent bar, light/dark/system colour
schemes, and Font Awesome 6 icons. Aurum is a **standalone style**: it has no
parent and does not need prosilver or any other style to be installed.

## Install

1. Unzip into your forum's root folder. The files land in `styles/aurum/`.
2. ACP → Customise → Styles → Install Styles → **Aurum** → Install.
3. Optional: make it the default (ACP → General → Board settings → Default style)
   and tick "Override user style" if you want everyone on it.
4. ACP → General → Purge the cache.

Built for phpBB 3.3.20 (works on any 3.3.x). No other style is required. No external
services or API keys are needed. Everything is served from your own site.

Upgrading from 1.3.x: upload this folder over the old one, then ACP → General →
Purge the cache.

Upgrading from 1.2.x (which inherited from prosilver): upload this folder over the old
one, set Aurum's Parent style to none under ACP → Customise → Styles → Details, then
purge the cache.

Extensions: phpBB loads extension templates from `styles/aurum/` and `styles/all/`
inside each extension. If an extension only ships `styles/prosilver/`, copy that folder
to `styles/aurum/` inside the extension and purge the cache.

## What's redesigned

- Header: text logo, icon-over-label navigation, user bar with notifications/PMs,
  and an inline search field. On mobile it becomes a slide-in drawer plus a bottom tab bar.
- Board index: categories as boxes with the gold bar, one forum per line underneath
  (icon, title + description, topic/post counts, last post) with a divider bar between rows,
  collapsible categories, and a sticky sidebar (login, statistics, who is online, birthdays).
- Forum view: accent page header, topic rows with letter avatars, status flags
  (sticky / announcement / locked / poll / unread), and reply/view counts.
- Topic view: post cards with a large avatar, online dot, rank, post count, AUTHOR badge,
  hover tools, share-link button, quote blocks, code boxes, and an animated poll.
- Quick reply: a collapsed composer that expands on focus, with a BBCode toolbar,
  Ctrl/⌘ + Enter to post, empty-post guard, and "send" animation.
- Messages and alerts: info/success/warning/error boxes, the notice page, and the
  phpBB ajax alert/confirm modal.
- Footer: breadcrumbs, light/dark/system switch, links, back-to-top button.
- Motion: a slow sheen on the gold bar, rows that fade in one after another, menus that
  cascade open, pop-in tooltips, a spinning gold border around the reply box while you
  write, a send button that lights up once there is text, a dot loader while posting,
  click ripples, pulse rings on unread forums and badges, and loading shimmer on images.
  Everything turns off for visitors whose device asks for reduced motion.

## Customising

All colours are CSS variables at the top of `theme/aurum.css`
(`:root` for dark, `html[data-au-scheme="light"]` for light).
Change `--au-accent` / `--au-accent-rgb` to recolour the whole style.

- **Logo image:** add this to the end of `theme/aurum.css`:
  ```css
  .au-logo .site_logo { display: inline-block; background-image: url("images/your-logo.png"); }
  .au-logo__text { display: none; }
  ```
- **Per-forum title colour** (like the demo's coloured forum titles):
  ```css
  .au-forum[data-forum-id="5"] { --au-forum-color: #8fd18f; }
  ```
- **Forum images:** set a "Forum image" in ACP → Forums → edit forum; it replaces the
  row icon as a small rounded thumbnail.
- **Divider between forum rows:** edit `--au-row-sep` (thickness) and `--au-row-sep-color`
  in the `.au-forumlist` rule of `theme/aurum.css`.
- **Default scheme:** visitors get dark until they pick one in the footer.

## Languages

Everything phpBB itself says comes from your installed language packs. The few labels
Aurum adds (colour scheme switch, Share, editor buttons, "Link copied"...) live in
`template/aurum_lang.html`. English, German, French, Spanish, Italian, Dutch,
Portuguese and Polish are included. To add a language, copy the `'en'` block there,
rename it to the language's first two letters (`sv`, `ru`...) and translate the values.
Missing strings fall back to English.

The style ships `theme/en/stylesheet.css`. For another language pack, copy that folder
to `theme/<lang>/` (e.g. `theme/de/`).

## Credits

- Aurum © 2026 Beyondchat Team, released under the GNU GPL v2.0.

- Font Awesome Free 6.7.2. Icons: CC BY 4.0, fonts: SIL OFL 1.1, code: MIT.
  See `theme/fa/LICENSE.txt`.
- Base templates and structural CSS derived from prosilver © phpBB Limited (GPL-2.0).
