# Aurum — a dark gold style for phpBB 3.3

By **Beyondchat Team**

Aurum is a modern, card-based style for phpBB 3.3 with a glowing gold accent bar,
classic one-line forum rows, light/dark/system colour schemes, Font Awesome 6 icons,
and smooth motion throughout. Aurum is a **standalone style**: it has no parent, ships
every template and stylesheet it needs, and keeps working with prosilver deactivated
or deleted.

![Board index, dark](screenshots/index-dark.png)

| Topic view | Light scheme |
| --- | --- |
| ![Topic view](screenshots/topic-dark.png) | ![Light scheme](screenshots/topic-light.png) |

| Quick reply | Mobile |
| --- | --- |
| ![Quick reply composer](screenshots/quick-reply.png) | ![Mobile menu](screenshots/mobile-menu.png) |

| Light board index | Menus |
| --- | --- |
| ![Light board index](screenshots/index-light.png) | ![Quick links menu](screenshots/menu.png) |

## Features

- **Header**: text or image logo, icon-over-label navigation, user bar with
  notifications and private messages, and an inline search field.
- **Board index**: categories with the glowing gold bar and one forum per line underneath
  (icon, title and description, topic/post counts, last post). Rows are separated by a
  divider bar, and categories collapse. A sticky sidebar holds login, statistics, who is
  online and birthdays.
- **Forum view**: accent page header, topic rows with letter avatars, and status flags for
  sticky, announcement, locked, poll and unread.
- **Topic view**: post cards with a large avatar, online dot, rank, post count, AUTHOR badge,
  hover tools, share-link button, styled quotes and code boxes, and an animated poll.
- **Quick reply**: the composer expands when clicked and has a BBCode toolbar.
  <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> posts, and empty posts are blocked.
- **Colour schemes**: dark (gold) and light (blue). Visitors switch between light, dark
  and system in the footer, and the choice is remembered.
- **Mobile**: a bottom tab bar, a slide-in menu drawer, and compact posts and rows.
- **Messages**: info, success, warning and error boxes, the notice page, and phpBB's
  ajax alert and confirm modals.
- **Accessible**: keyboard focus rings, a skip link, a focus-trapped mobile drawer,
  automatic contrast correction for group colours (phpBB's default admin red and moderator
  green stay readable on the dark background), and right-to-left language support.
- **Works without JavaScript**: every page stays usable, and the mobile menu falls back
  to a scrollable strip.
- **Extension friendly**: every standard phpBB template event is kept, so extensions that
  add menu items, header links or post content have the same hooks as on prosilver
  (see the note on extensions below).

### Motion


- a slow sheen across the gold bar
- staggered fade-in for rows and boxes as they scroll into view
- dropdown menus that cascade open
- balloon tooltips
- a spinning gold border around the reply box while you write
- a send button that lights up and pops once there is text, and a dot loader while posting
- click ripples and tactile button presses
- pulse rings on unread forums and notification badges
- shimmer while avatars load

Every animation turns off automatically for visitors whose device asks for reduced motion.

## Requirements

- phpBB 3.3.19 (built and tested on 3.3.19; works on any 3.3.x release)
- No other style is needed. prosilver can be deactivated or deleted.

No external services, CDNs or API keys are needed. All fonts and icons ship with the style.

## Installation

1. Download `aurum-phpbb-style-<version>.zip` from the [Releases](../../releases) page.
2. Unzip it in your forum's root folder. The files land in `styles/aurum/`.
3. In the ACP go to **Customise → Styles → Install Styles**, find **Aurum** and click **Install**.
4. Optional: set it as the default under **General → Board settings → Default style**.
5. Purge the cache from the ACP front page.

### Upgrading from 1.2.x

Versions up to 1.2.0 inherited from prosilver. To move to the standalone 1.3.0:

1. Upload the new `styles/aurum/` folder over the old one.
2. In **Customise → Styles**, open Aurum's **Details** and set **Parent style** to none.
3. Purge the cache.

prosilver can then be deactivated or uninstalled from the same page.

### A note on extensions

phpBB loads an extension's templates from `ext/<vendor>/<name>/styles/<style>/` for the
active style, plus `styles/all/`. Because Aurum has no parent, an extension that only
ships a `styles/prosilver/` folder will not show its templates on Aurum. Most extensions
use `styles/all/` and work as normal. For one that does not, copy its
`styles/prosilver/` folder to `styles/aurum/` inside that extension's folder and purge
the cache.

To update, unzip the new release over the old files and purge the cache.

## Customising

All colours are CSS variables at the top of `styles/aurum/theme/aurum.css`:
`:root` holds the dark scheme and `html[data-au-scheme="light"]` the light one.
Changing `--au-accent` and `--au-accent-rgb` recolours the whole style.

**Logo image**: add to the end of `theme/aurum.css`:

```css
.au-logo .site_logo { display: inline-block; background-image: url("images/your-logo.png"); }
.au-logo__text { display: none; }
```

**Per-forum title colour**:

```css
.au-forum[data-forum-id="5"] { --au-forum-color: #8fd18f; }
```

**Divider between forum rows**: edit `--au-row-sep` (thickness) and `--au-row-sep-color`
in the `.au-forumlist` rule.

**Forum images**: set a *Forum image* in **ACP → Forums → edit forum**. It replaces the
row icon as a rounded thumbnail.

**Other languages**: the style ships `theme/en/stylesheet.css`. For another language pack,
copy that folder to `theme/<lang>/`.

## Building a release zip

```sh
./build.sh            # writes dist/aurum-phpbb-style-<version>.zip
```

Pushing a tag such as `v1.3.0` makes the included GitHub Action build the zip and attach
it to a GitHub release automatically.

## Credits and licence

- Aurum © 2026 Beyondchat Team.
- Aurum is released under the **GNU General Public License v2.0** (see `LICENSE`), the same
  licence as phpBB. Its base templates and structural CSS are derived from prosilver.
- [Font Awesome Free 6.7.2](https://fontawesome.com). Icons are CC BY 4.0, fonts SIL OFL 1.1,
  and code MIT. See `styles/aurum/theme/fa/LICENSE.txt`.
- Base templates and structural CSS derived from prosilver © phpBB Limited (GPL-2.0).
