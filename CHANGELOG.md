# Changelog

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
