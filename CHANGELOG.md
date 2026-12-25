# Changelog

## 1.5.b3 — 2026-12-24

- The "Place inline" button stays hidden until the file is uploaded.

## 1.5.b2 — 2026-12-23

- The zip now holds the `aurum` folder itself. Upload it to your forum's `styles/` folder.
- Unused files removed.
- The Ctrl + Enter hint in quick reply is translated.

## 1.5.b1 — 2026-12-19 (beta)

Built and tested on phpBB 3.3.20.

### Fixed
- Every page scrolled sideways by a few pixels: the full-width footer band used `100vw`,
  which includes the scrollbar. It is now painted without affecting layout.
- Board index between about 980 and 1200px wide (laptops, tablets in landscape): forum
  names and descriptions were squeezed into a ~45px column. Forum and topic rows now
  adapt to the width of their own box (CSS container queries), so they also stay
  correct when a sidebar or an extension takes space.
- Long words or URLs in topic titles and posts widened the page on phones.
- Mobile menu: the backdrop was drawn over the drawer, so the menu was blurred and any
  tap closed it. The Quick links label was missing in the drawer, its dropdown was
  pushed off the left edge, and keyboard focus did not move into the drawer on open.
- Polls: "Total votes" showed before results were visible (a style rule overrode
  phpBB's `.hidden`).
- Group-coloured usernames in the header could end up dark red on navy after switching
  colour scheme (contrast was measured mid-fade).
- Letter avatars showed "&" for names starting with `&`, `<` or `>`, and every name of
  the same length got the same colour.
- Share buttons were announced to screen readers as "View topic" and "Post"; they now
  read "Share" with a "Copy this link" tooltip.
- Topic header on mobile had double padding; post counts and page buttons were not
  aligned.
- Member list and Who is online tables wrapped dates over 4-6 lines on tablets; dates now
  stay on one line from 900px up and take at most two lines below that.

### Security
- Share buttons strip phpBB's `sid` session parameter from copied links and only
  accept http(s) URLs.
- Ported phpBB 3.3.20's JavaScript escaping of `T_ASSETS_PATH` in the footer.
- The saved colour scheme is validated before use.

### Changed
- Polls: options are full-width clickable rows with the radio/checkbox first; the
  vote button lines up with them.
- Forum and topic counts show the number above a small label ("1 / TOPICS"), which
  reads correctly in every language.
- Colour scheme buttons use `aria-pressed` toggles instead of an incomplete radio group.
- Share copies the link on boards without HTTPS too (no more prompt box).
- Quick reply hint shows ⌘ on Apple devices and says what the shortcut does.
- The forum row tooltip ("No unread posts") moved from the whole row to the icon.

### Added
- `template/aurum_lang.html`: translations for Aurum's own labels (en, de, fr, es,
  it, nl, pt, pl). Category collapse uses phpBB's own "Collapse view" / "Expand view".
- phpBB 3.3.20 template changes, including the new `forumlist_body_forum_desc_after`
  event.
- `build.php`: refreshes the CSS cache-busting hashes and builds the release zip.
- Notices: "Link copied" and colour-scheme changes now show a notice in the corner
  (above the tab bar on phones) with an icon, a close button and a gold countdown bar.
  Up to three stack; hovering or focusing one pauses it; Escape closes it.
- Online dot on avatars in profile pages and private messages, matching the one in
  posts. The post dot is now announced to screen readers ("Online" / "Offline").
- Gold shine: a band of light sweeps across primary buttons on hover and keyboard
  focus. It is off for disabled buttons and when the device asks for reduced motion.

## 1.3.0 — 2026-12-02

- **Standalone style.** Aurum no longer inherits from prosilver. Every template and
  stylesheet now ships inside `styles/aurum/`, so the board keeps working with prosilver
  deactivated or deleted. Previously, removing the parent caused a 500 error because
  templates Aurum did not override could not be found.
- Updated for **phpBB 3.3.19**. Base templates and structural CSS refreshed from 3.3.19,
  including its fixes: return links on message pages, safer unread-topic links in forum
  view, the new screen-reader-only text technique, and the corrected contact icon sprite.
- Fixed duplicate `id="team"` on the team page when there is more than one group.
- Removed the unused IE 8/9 stylesheet reference from popup pages.

## 1.2.0 — 2026-11-30

Full audit of every page type (59 pages, dark and light, desktop and mobile, with and
without JavaScript), with these fixes:

- phpBB's default group colours (admin red, moderator green) are adjusted automatically so
  usernames stay readable on dark backgrounds and on the navy header.
- Removed leftover prosilver fonts (Verdana, Trebuchet, Lucida) from forms, FAQ, private
  messages and notifications. One font family is used everywhere.
- Deleted and ignored posts now use the full post width instead of a narrow column.
- Reported posts no longer show a doubled warning icon.
- The last-post column on the board index wraps instead of cutting off the date.
- Long breadcrumb names end with an ellipsis instead of being clipped.
- Mobile: the menu works without JavaScript; the tab bar shows the username; the post
  tools stay visible on touch screens.
- Right-to-left boards: borders, accent bars, carets and breadcrumb arrows now mirror.
- Accessibility: valid navigation markup, unique landmark labels, names for avatar and
  icon-only links, keyboard-scrollable code boxes, focus kept inside the open mobile
  menu, no forced tab order, and better contrast for muted text, light-mode links and
  search highlights.
- Wide images no longer overflow on the print view.
- The footer timezone hook accepts list items from extensions.


## 1.1.0 — 2026-11-30

- Board index forums are now classic one-line rows under each category, separated by
  a divider bar (the 2-column card grid and its grid/list toggle were removed).
- New motion effects: a spinning gold border on the reply box while writing, a send
  button that lights up once there is text, a dot loader while posting, balloon
  tooltips, cascading dropdown items, staggered row entrances, pulse rings on unread
  forums and notification badges, shimmer while images load, a moving gradient on
  primary buttons, and floating notice icons.
- Fixed: the browser's Back button could leave the send button stuck in its loading state.

## 1.0.0 — 2026-11-30

- First release: header, board index, forum view, topic view, quick reply composer,
  light/dark/system schemes, mobile drawer and tab bar, messages and alerts, and
  Font Awesome 6 bundled.
