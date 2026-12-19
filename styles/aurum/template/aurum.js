/**
 * Aurum for phpBB 3.3 - interface behaviour.
 * Author: Beyondchat Team
 * No dependencies beyond what phpBB already loads; works without jQuery too.
 * Everything degrades gracefully: if this file fails, the board stays fully usable.
 */
(function (window, document) {
	'use strict';

	var root = document.documentElement;
	var store = {
		get: function (key, fallback) {
			try {
				var value = window.localStorage.getItem(key);
				return value === null ? fallback : value;
			} catch (e) {
				return fallback;
			}
		},
		set: function (key, value) {
			try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
		}
	};
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* interface strings come from the template (aurum_lang.html), English as a fallback */
	function label(name, fallback) {
		var value = document.body ? document.body.getAttribute('data-au-l-' + name) : null;
		return value || fallback;
	}

	function $all(selector, scope) {
		return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
	}

	function on(el, type, handler, options) {
		if (el) {
			el.addEventListener(type, handler, options || false);
		}
	}

	/* ---------------------------------------------------------------- toast
	   Notices stack in the corner (above the tab bar on phones), newest at the
	   bottom, at most three. Each has an icon, a close button and a gold bar
	   that drains while it counts down; hovering or focusing pauses it.
	   The same message twice restarts the first notice instead of stacking. */
	var TOAST_TIME = 3600;
	var TOAST_MAX = 3;
	var TOAST_ICONS = { success: 'fa-check', info: 'fa-info', error: 'fa-exclamation' };

	function toastRegion() {
		var region = document.getElementById('au-toasts');
		if (!region) {
			region = document.createElement('div');
			region.id = 'au-toasts';
			region.className = 'au-toasts';
			document.body.appendChild(region);
		}
		return region;
	}

	/* screen readers hear only the message, not the close button */
	function announce(message) {
		var live = document.getElementById('au-toast-live');
		if (!live) {
			live = document.createElement('div');
			live.id = 'au-toast-live';
			live.className = 'sr-only';
			live.setAttribute('role', 'status');
			live.setAttribute('aria-live', 'polite');
			document.body.appendChild(live);
		}
		live.textContent = '';
		window.setTimeout(function () { live.textContent = message; }, 60);
	}

	function closeToast(item) {
		if (!item || item.auClosing) {
			return;
		}
		item.auClosing = true;
		window.clearTimeout(item.auTimer);
		item.classList.remove('is-visible');
		item.classList.add('is-leaving');
		window.setTimeout(function () {
			if (item.parentNode) {
				item.parentNode.removeChild(item);
			}
		}, reduceMotion ? 0 : 320);
	}

	function runToastTimer(item) {
		window.clearTimeout(item.auTimer);
		item.auStarted = Date.now();
		item.auTimer = window.setTimeout(function () { closeToast(item); }, item.auLeft);
	}

	function pauseToast(item) {
		if (item.auPaused || item.auClosing) {
			return;
		}
		item.auPaused = true;
		window.clearTimeout(item.auTimer);
		item.auLeft = Math.max(400, item.auLeft - (Date.now() - item.auStarted));
		item.classList.add('is-paused');
	}

	function resumeToast(item) {
		if (!item.auPaused || item.auClosing) {
			return;
		}
		item.auPaused = false;
		item.classList.remove('is-paused');
		runToastTimer(item);
	}

	function restartToast(item) {
		item.auLeft = TOAST_TIME;
		item.auPaused = false;
		item.classList.remove('is-paused', 'is-bumped');
		var bar = item.querySelector('.au-toast__bar');
		if (bar) {
			bar.style.animation = 'none';
			void bar.offsetWidth;
			bar.style.animation = '';
		}
		void item.offsetWidth;
		item.classList.add('is-bumped');
		runToastTimer(item);
	}

	function toast(message, type) {
		if (!message || !document.body) {
			return;
		}
		type = TOAST_ICONS[type] ? type : 'success';
		announce(message);
		var region = toastRegion();
		var open = $all('.au-toast:not(.is-leaving)', region);

		for (var i = 0; i < open.length; i++) {
			if (open[i].auMessage === message) {
				restartToast(open[i]);
				return;
			}
		}
		while (open.length >= TOAST_MAX) {
			closeToast(open.shift());
		}

		var item = document.createElement('div');
		item.className = 'au-toast au-toast--' + type;
		item.auMessage = message;
		item.auLeft = TOAST_TIME;
		item.style.setProperty('--au-toast-time', TOAST_TIME + 'ms');

		var icon = document.createElement('span');
		icon.className = 'au-toast__icon';
		icon.setAttribute('aria-hidden', 'true');
		icon.innerHTML = '<i class="icon ' + TOAST_ICONS[type] + ' fa-fw"></i>';

		var text = document.createElement('span');
		text.className = 'au-toast__text';
		text.textContent = message;

		var close = document.createElement('button');
		close.type = 'button';
		close.className = 'au-toast__close';
		close.setAttribute('aria-label', label('close', 'Close'));
		close.innerHTML = '<i class="icon fa-times fa-fw" aria-hidden="true"></i>';
		on(close, 'click', function () { closeToast(item); });

		var bar = document.createElement('span');
		bar.className = 'au-toast__bar';
		bar.setAttribute('aria-hidden', 'true');

		item.appendChild(icon);
		item.appendChild(text);
		item.appendChild(close);
		item.appendChild(bar);
		region.appendChild(item);

		on(item, 'mouseenter', function () { pauseToast(item); });
		on(item, 'mouseleave', function () { resumeToast(item); });
		on(item, 'focusin', function () { pauseToast(item); });
		on(item, 'focusout', function (event) {
			if (!item.contains(event.relatedTarget)) {
				resumeToast(item);
			}
		});

		void item.offsetWidth;
		item.classList.add('is-visible');
		runToastTimer(item);
	}

	on(document, 'keydown', function (event) {
		if (event.key === 'Escape') {
			var region = document.getElementById('au-toasts');
			var item = region && document.activeElement && region.contains(document.activeElement)
				? document.activeElement.closest('.au-toast') : null;
			if (item) {
				closeToast(item);
			}
		}
	});

	/* --------------------------------------------------------- colour scheme */
	var systemQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

	function validScheme(pref) {
		return pref === 'light' || pref === 'system' ? pref : 'dark';
	}

	function resolveScheme(pref) {
		if (pref === 'system') {
			return systemQuery && systemQuery.matches ? 'light' : 'dark';
		}
		return pref === 'light' ? 'light' : 'dark';
	}

	function applyScheme(pref, animate) {
		var scheme = resolveScheme(pref);
		if (animate && !reduceMotion) {
			root.classList.add('au-scheme-anim');
			window.setTimeout(function () { root.classList.remove('au-scheme-anim'); }, 450);
		}
		root.setAttribute('data-au-scheme', scheme);
		root.setAttribute('data-au-pref', pref);
		var meta = document.querySelector('meta[name="theme-color"]');
		if (meta) {
			meta.setAttribute('content', scheme === 'light' ? '#121b31' : '#121417');
		}
		$all('[data-au-scheme-set]').forEach(function (btn) {
			btn.setAttribute('aria-pressed', btn.getAttribute('data-au-scheme-set') === pref ? 'true' : 'false');
		});
	}

	function initScheme() {
		var pref = validScheme(store.get('aurum-scheme', 'dark'));
		applyScheme(pref, false);
		$all('[data-au-scheme-set]').forEach(function (btn) {
			on(btn, 'click', function () {
				var value = validScheme(btn.getAttribute('data-au-scheme-set'));
				var changed = validScheme(store.get('aurum-scheme', 'dark')) !== value;
				store.set('aurum-scheme', value);
				applyScheme(value, true);
				if (changed) {
					var name = btn.querySelector('.sr-only');
					var group = btn.closest('[aria-label]');
					var title = group ? group.getAttribute('aria-label') : '';
					toast((title ? title + ': ' : '') + (name ? name.textContent : value), 'info');
				}
			});
		});
		if (systemQuery) {
			var onSystemChange = function () {
				if (store.get('aurum-scheme', 'dark') === 'system') {
					applyScheme('system', true);
				}
			};
			if (systemQuery.addEventListener) {
				systemQuery.addEventListener('change', onSystemChange);
			} else if (systemQuery.addListener) {
				systemQuery.addListener(onSystemChange);
			}
		}
	}

	/* ---------------------------------------------------------------- drawer */
	function initDrawer() {
		var openers = $all('[data-au-open-drawer]');
		var nav = document.getElementById('au-nav');
		if (!nav || !openers.length) {
			return;
		}
		var lastFocus = null;

		function setOpen(open) {
			root.classList.toggle('au-drawer-open', open);
			openers.forEach(function (btn) {
				btn.setAttribute('aria-expanded', open ? 'true' : 'false');
			});
			if (open) {
				lastFocus = document.activeElement;
				var first = nav.querySelector('a, button');
				if (first) {
					window.setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
				}
			} else if (lastFocus && lastFocus.focus) {
				lastFocus.focus({ preventScroll: true });
			}
		}

		openers.forEach(function (btn) {
			on(btn, 'click', function () {
				setOpen(!root.classList.contains('au-drawer-open'));
			});
		});
		$all('[data-au-close-drawer]').forEach(function (el) {
			on(el, 'click', function () { setOpen(false); });
		});
		on(document, 'keydown', function (event) {
			if (!root.classList.contains('au-drawer-open')) {
				return;
			}
			if (event.key === 'Escape') {
				setOpen(false);
				return;
			}
			// keep keyboard focus inside the open drawer
			if (event.key === 'Tab') {
				var focusable = $all('a[href], button:not([disabled]), input, select, textarea', nav).filter(function (el) {
					return el.offsetParent !== null;
				});
				if (!focusable.length) {
					return;
				}
				var first = focusable[0];
				var last = focusable[focusable.length - 1];
				if (event.shiftKey && document.activeElement === first) {
					event.preventDefault();
					last.focus();
				} else if (!event.shiftKey && document.activeElement === last) {
					event.preventDefault();
					first.focus();
				}
			}
		});
		// close the drawer if the viewport grows back to desktop size
		if (window.matchMedia) {
			var desktop = window.matchMedia('(min-width: 981px)');
			var onDesktop = function () {
				if (desktop.matches) {
					setOpen(false);
				}
			};
			if (desktop.addEventListener) {
				desktop.addEventListener('change', onDesktop);
			} else if (desktop.addListener) {
				desktop.addListener(onDesktop);
			}
		}
	}

	/* ---------------------------------------------------------- back to top */
	function initToTop() {
		var btn = document.querySelector('.au-totop');
		if (!btn) {
			return;
		}
		var ticking = false;
		function update() {
			btn.classList.toggle('is-visible', window.pageYOffset > 600);
			ticking = false;
		}
		on(window, 'scroll', function () {
			if (!ticking) {
				ticking = true;
				window.requestAnimationFrame(update);
			}
		}, { passive: true });
		on(btn, 'click', function (event) {
			event.preventDefault();
			window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
			var top = document.getElementById('top');
			if (top && top.focus) {
				top.setAttribute('tabindex', '-1');
				top.focus({ preventScroll: true });
			}
		});
		update();
	}

	/* ------------------------------------------------- category collapsing */
	function initCategories() {
		var saved = store.get('aurum-collapsed', '');
		var collapsed = saved ? saved.split(',') : [];

		$all('.au-category').forEach(function (cat) {
			var id = cat.getAttribute('data-au-cat');
			var btn = cat.querySelector('[data-au-collapse]');
			if (!btn || !id) {
				return;
			}
			var heading = cat.querySelector('.au-box__title');
			var catName = heading ? heading.textContent.trim() : '';
			function render(isCollapsed) {
				cat.classList.toggle('is-collapsed', isCollapsed);
				btn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
				var text = btn.getAttribute(isCollapsed ? 'data-label-expand' : 'data-label-collapse');
				if (text) {
					// the balloon tooltip parks the title in data-au-title while it is shown
					btn.setAttribute(btn.hasAttribute('data-au-title') ? 'data-au-title' : 'title', text);
					btn.setAttribute('aria-label', catName ? text + ': ' + catName : text);
				}
				var body = cat.querySelector('.au-category__body');
				if (body) {
					if (isCollapsed) {
						body.setAttribute('inert', '');
					} else {
						body.removeAttribute('inert');
					}
				}
			}
			render(collapsed.indexOf(id) !== -1);
			on(btn, 'click', function () {
				var index = collapsed.indexOf(id);
				if (index === -1) {
					collapsed.push(id);
				} else {
					collapsed.splice(index, 1);
				}
				store.set('aurum-collapsed', collapsed.join(','));
				render(index === -1);
			});
		});
	}

	/* --------------------------------------------------------- quick reply */
	function wrapSelection(textarea, tag) {
		var start = textarea.selectionStart;
		var end = textarea.selectionEnd;
		var value = textarea.value;
		var selected = value.substring(start, end);
		var open = '[' + tag + ']';
		var close = '[/' + tag + ']';
		var insert;

		if (tag === 'list') {
			var lines = selected ? selected.split(/\r?\n/) : [''];
			insert = '[list]\n' + lines.map(function (line) { return '[*]' + line; }).join('\n') + '\n[/list]';
			open = '[list]\n[*]';
		} else if (tag === 'url' && selected && !/^https?:\/\//i.test(selected)) {
			insert = '[url=https://]' + selected + close;
			open = '[url=';
		} else {
			insert = open + selected + close;
		}

		textarea.focus();
		if (document.execCommand && typeof textarea.setRangeText !== 'function') {
			document.execCommand('insertText', false, insert);
		} else {
			textarea.setRangeText(insert, start, end, 'end');
			textarea.dispatchEvent(new Event('input', { bubbles: true }));
		}
		if (!selected) {
			var caret = start + open.length;
			textarea.setSelectionRange(caret, caret);
		}
	}

	function initQuickReply() {
		var form = document.getElementById('qr_postform');
		if (!form) {
			return;
		}
		var textarea = form.querySelector('textarea[name="message"]');
		var subject = form.querySelector('input[name="subject"]');
		var postButton = form.querySelector('button[name="post"], input[name="post"]');
		if (!textarea) {
			return;
		}

		function expand() {
			form.classList.add('is-expanded');
		}
		function maybeCollapse() {
			window.setTimeout(function () {
				if (!form.contains(document.activeElement) && !textarea.value.trim()) {
					form.classList.remove('is-expanded');
				}
			}, 160);
		}

		function syncHasText() {
			form.classList.toggle('has-text', textarea.value.trim().length > 0);
		}
		on(textarea, 'input', syncHasText);
		syncHasText();
		// coming back with the browser's back button must not leave the button spinning
		on(window, 'pageshow', function () { form.classList.remove('is-sending'); syncHasText(); });

		on(textarea, 'focus', expand);
		on(form, 'focusin', expand);
		on(form, 'focusout', maybeCollapse);
		on(form, 'click', function (event) {
			if (event.target === textarea || form.contains(event.target)) {
				expand();
			}
		});

		// gentle auto-grow once expanded
		on(textarea, 'input', function () {
			if (!form.classList.contains('is-expanded')) {
				return;
			}
			textarea.style.height = 'auto';
			textarea.style.height = Math.min(Math.max(textarea.scrollHeight + 2, 170), window.innerHeight * 0.6) + 'px';
		});

		$all('[data-au-bbcode]', form).forEach(function (btn) {
			on(btn, 'mousedown', function (event) { event.preventDefault(); });
			on(btn, 'click', function () {
				expand();
				wrapSelection(textarea, btn.getAttribute('data-au-bbcode'));
			});
		});

		on(textarea, 'keydown', function (event) {
			if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && postButton) {
				event.preventDefault();
				postButton.click();
			}
		});

		on(form, 'submit', function (event) {
			var submitter = event.submitter || document.activeElement;
			if (submitter && submitter.name === 'post') {
				if (!textarea.value.trim()) {
					event.preventDefault();
					textarea.focus();
					form.classList.remove('au-shake');
					void form.offsetWidth;
					form.classList.add('au-shake');
					return;
				}
				form.classList.add('is-sending');
			}
		});

		// the shortcut is Cmd + Enter on Apple keyboards
		if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
			var key = form.querySelector('.au-qr__hint kbd');
			if (key) {
				key.textContent = '⌘';
			}
		}

		// keep the subject from collapsing away if the server sent one back with an error
		if (textarea.value.trim() || (subject && document.activeElement === subject)) {
			expand();
		}
	}

	/* --------------------------------------------------------------- share */
	function initShare() {
		on(document, 'click', function (event) {
			var btn = event.target.closest ? event.target.closest('[data-au-share]') : null;
			if (!btn) {
				return;
			}
			event.preventDefault();
			var url = shareUrl(btn.getAttribute('data-au-share'));
			var title = document.title;
			if (navigator.share && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
				navigator.share({ title: title, url: url }).catch(function () { /* dismissed */ });
				return;
			}
			var done = function () { toast(label('copied', 'Link copied')); };
			if (navigator.clipboard && window.isSecureContext) {
				navigator.clipboard.writeText(url).then(done, function () { copyFallback(url, done); });
			} else {
				copyFallback(url, done);
			}
		});
	}

	// Absolute http(s) link without phpBB's session id: phpBB appends ?sid=
	// until the visitor's cookies are set, and a shared link must never carry it.
	function shareUrl(raw) {
		var url;
		try {
			url = new URL(raw || '', window.location.href);
		} catch (e) {
			url = new URL(window.location.href);
		}
		if (url.protocol !== 'http:' && url.protocol !== 'https:') {
			url = new URL(window.location.href);
		}
		url.searchParams.delete('sid');
		return url.href;
	}

	// Boards served over plain http have no async clipboard API
	function copyFallback(text, done) {
		var area = document.createElement('textarea');
		area.value = text;
		area.setAttribute('readonly', '');
		area.style.position = 'fixed';
		area.style.top = '0';
		area.style.opacity = '0';
		document.body.appendChild(area);
		area.select();
		var copied = false;
		try {
			copied = document.execCommand('copy');
		} catch (e) { /* not supported */ }
		document.body.removeChild(area);
		if (copied) {
			done();
			return;
		}
		try {
			window.prompt(label('copy', 'Copy this link'), text);
		} catch (e) { /* prompts disabled */ }
	}

	/* -------------------------------------------------------------- ripple */
	function initRipple() {
		if (reduceMotion) {
			return;
		}
		var selector = '.button, .au-btn, a.button1, input.button1, button.button1, a.button2, input.button2, button.button2, .au-mobilebar__item';
		on(document, 'pointerdown', function (event) {
			if (event.button !== 0 || !event.target.closest) {
				return;
			}
			var btn = event.target.closest(selector);
			// <input> elements cannot hold children
			if (!btn || btn.tagName === 'INPUT') {
				return;
			}
			var rect = btn.getBoundingClientRect();
			var size = Math.max(rect.width, rect.height);
			var ripple = document.createElement('span');
			ripple.className = 'au-ripple';
			ripple.style.width = ripple.style.height = size + 'px';
			ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
			ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';
			btn.appendChild(ripple);
			window.setTimeout(function () {
				if (ripple.parentNode) {
					ripple.parentNode.removeChild(ripple);
				}
			}, 650);
		}, { passive: true });
	}

	/* -------------------------------------------------------------- reveal */
	function initReveal() {
		if (reduceMotion || !('IntersectionObserver' in window)) {
			return;
		}
		var items = $all('.au-page-body .au-pagehead, .au-page-body .au-box, .au-page-body .post, .au-page-body .au-widget, .au-page-body .forabg, .au-page-body .forumbg, .au-page-body .au-qr');
		if (!items.length) {
			return;
		}
		// do not animate the item someone is jumping to (#p123)
		var targetId = window.location.hash ? window.location.hash.slice(1) : '';
		root.classList.add('au-anim');

		var visibleAtLoad = 0;
		var viewportBottom = window.innerHeight;
		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-in');
					observer.unobserve(entry.target);
				}
			});
		}, { rootMargin: '0px 0px -40px 0px', threshold: 0.04 });

		items.forEach(function (el) {
			if (el.id && el.id === targetId) {
				return;
			}
			el.classList.add('au-reveal');
			var rect = el.getBoundingClientRect();
			if (rect.top < viewportBottom) {
				el.style.setProperty('--au-delay', Math.min(visibleAtLoad, 6) * 0.06 + 's');
				visibleAtLoad++;
			}
			observer.observe(el);
		});

		// safety net: never leave content hidden
		window.setTimeout(function () {
			items.forEach(function (el) { el.classList.add('is-in'); });
		}, 4000);
	}


	/* ------------------------------------------------------- balloon tooltips */
	function initTooltips() {
		if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) {
			return;
		}
		var selector = '.au-post__tools [title], .au-scheme__btn[title], .au-usernav__icon[title], .au-flag[title], .au-qr__tool[title], .au-category__toggle[title], .au-icon-btn[title], .au-pagehead__actions [title], .au-dot[title], .au-badge[title]';
		var tip = null;
		var current = null;

		function restoreTitle() {
			if (current) {
				current.setAttribute('title', current.getAttribute('data-au-title'));
				current.removeAttribute('data-au-title');
				current = null;
			}
		}

		function hide() {
			restoreTitle();
			if (!tip) {
				return;
			}
			var old = tip;
			tip = null;
			old.classList.add('is-leaving');
			window.setTimeout(function () {
				if (old.parentNode) {
					old.parentNode.removeChild(old);
				}
			}, 160);
		}

		function show(el) {
			var text = el.getAttribute('title');
			if (!text) {
				return;
			}
			hide();
			current = el;
			// park the native title so the browser tooltip does not double up
			el.setAttribute('data-au-title', text);
			el.removeAttribute('title');
			if (!el.hasAttribute('aria-label') && !el.textContent.trim()) {
				el.setAttribute('aria-label', text);
			}
			tip = document.createElement('div');
			tip.className = 'au-tip';
			tip.setAttribute('role', 'tooltip');
			tip.textContent = text;
			document.body.appendChild(tip);
			var r = el.getBoundingClientRect();
			var t = tip.getBoundingClientRect();
			var left = Math.max(8, Math.min(window.innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2));
			var top = r.top - t.height - 8;
			if (top < 8) {
				top = r.bottom + 8;
				tip.classList.add('is-below');
			}
			tip.style.left = left + 'px';
			tip.style.top = top + 'px';
		}

		function find(target) {
			if (!target || !target.closest) {
				return null;
			}
			if (current && current.contains(target)) {
				return current;
			}
			return target.closest(selector);
		}

		on(document, 'mouseover', function (event) {
			var el = find(event.target);
			if (el && el !== current) {
				show(el);
			} else if (!el && current) {
				hide();
			}
		});
		on(document, 'focusin', function (event) {
			var el = find(event.target);
			if (el && el !== current) {
				show(el);
			}
		});
		on(document, 'focusout', hide);
		on(window, 'scroll', hide, { passive: true });
		on(document, 'click', hide, true);
	}

	/* ------------------------------------------------------ image shimmer */
	function initShimmer() {
		$all('.au-avatar img, .au-forum__thumb img').forEach(function (img) {
			if (img.complete && img.naturalWidth > 0) {
				return;
			}
			var holder = img.parentNode;
			holder.classList.add('au-shimmer');
			var done = function () { holder.classList.remove('au-shimmer'); };
			img.addEventListener('load', done);
			img.addEventListener('error', done);
		});
	}

	/* ------------------------------------------------ staggered row order */
	function initRowStagger() {
		$all('.au-forumlist, ul.topiclist.au-topiclist').forEach(function (list) {
			Array.prototype.forEach.call(list.children, function (row, index) {
				row.style.setProperty('--au-i', Math.min(index, 10));
			});
		});
	}


	/* ------------------------------------------- readable group colours */
	/* phpBB's default group colours (#AA0000 admins, #00AA00 moderators...) are
	   made for white backgrounds. Lighten or darken each one just enough to stay
	   readable on the current scheme, keeping its hue. */
	function parseColour(value) {
		var m = String(value).match(/rgba?\(([^)]+)\)/);
		if (!m) {
			return null;
		}
		var p = m[1].split(',').map(function (x) { return parseFloat(x); });
		return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
	}
	function luminance(c) {
		var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
		return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
	}
	function contrast(a, b) {
		var x = luminance(a), y = luminance(b);
		return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
	}
	function mix(c, target, t) {
		return { r: Math.round(c.r + (target - c.r) * t), g: Math.round(c.g + (target - c.g) * t), b: Math.round(c.b + (target - c.b) * t), a: 1 };
	}
	function backgroundOf(el) {
		// stack translucent backgrounds (e.g. tinted notices) over the first opaque one
		var layers = [];
		var base = null;
		while (el && el !== document.documentElement) {
			var bg = parseColour(getComputedStyle(el).backgroundColor);
			if (bg && bg.a >= 0.99) {
				base = bg;
				break;
			}
			if (bg && bg.a > 0) {
				layers.push(bg);
			}
			el = el.parentElement;
		}
		base = base || parseColour(getComputedStyle(document.body).backgroundColor) || { r: 18, g: 20, b: 23, a: 1 };
		for (var i = layers.length - 1; i >= 0; i--) {
			var l = layers[i];
			base = { r: l.r * l.a + base.r * (1 - l.a), g: l.g * l.a + base.g * (1 - l.a), b: l.b * l.a + base.b * (1 - l.a), a: 1 };
		}
		return base;
	}
	function fixGroupColours() {
		var nodes = $all('.username-coloured, [style*="color"]:not(.au-letter)');
		nodes.forEach(function (el) {
			// colours chosen by posters only get rescued when they are nearly invisible
			var minimum = el.closest('.content, .signature, .notice') && !el.classList.contains('username-coloured') ? 3 : 4.5;
			var original = el.getAttribute('data-au-colour');
			if (original === null) {
				if (!el.style.color) {
					return;
				}
				original = el.style.color;
				el.setAttribute('data-au-colour', original);
			}
			el.style.color = original;
			// read the stored value, not the computed one: during the scheme cross-fade
			// the computed colour is a half-way mix and gives a wrong result
			var fg = parseColour(el.style.color) || parseColour(getComputedStyle(el).color);
			if (!fg) {
				return;
			}
			var bg = backgroundOf(el.parentElement);
			// lighten on dark surfaces (including the navy header in light mode), darken on light ones
			var towardsLight = luminance(bg) < 0.4;
			var t = 0;
			var out = fg;
			while (contrast(out, bg) < minimum && t < 1) {
				t += 0.05;
				out = mix(fg, towardsLight ? 255 : 0, t);
			}
			if (t > 0) {
				el.style.color = 'rgb(' + out.r + ', ' + out.g + ', ' + out.b + ')';
			}
		});
	}
	function initGroupColours() {
		fixGroupColours();
		// re-run after a scheme switch (the attribute changes on <html>)
		if ('MutationObserver' in window) {
			var timer;
			new MutationObserver(function () {
				window.requestAnimationFrame(fixGroupColours);
				// backgrounds fade for 0.4s after a switch: measure again once they settle
				window.clearTimeout(timer);
				timer = window.setTimeout(fixGroupColours, 480);
			})
				.observe(root, { attributes: true, attributeFilter: ['data-au-scheme'] });
		}
	}

	/* --------------------------------------- keyboard access for code */
	function initCodeFocus() {
		$all('.codebox code, .codebox pre').forEach(function (el) {
			if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
				el.setAttribute('tabindex', '0');
			}
		});
	}


	/* ------------------------------ names for icon-only links (prosilver) */
	function initLinkNames() {
		$all('a[href]').forEach(function (a) {
			if (a.textContent.trim() || a.getAttribute('aria-label') || a.querySelector('img[alt]:not([alt=""])')) {
				return;
			}
			var title = (a.getAttribute('title') || '').trim();
			var holder = a.closest('.post, .panel, li, td');
			var heading = holder ? holder.querySelector('h3, h4, .topictitle') : null;
			var name = title || (heading ? heading.textContent.trim() : '');
			if (name) {
				a.setAttribute('aria-label', name);
			}
		});
	}

	/* ------------------------------------------------------------ boot */
	function boot() {
		root.classList.add('au-ready');
		var steps = [initScheme, initDrawer, initToTop, initCategories, initQuickReply, initShare, initRipple, initTooltips, initShimmer, initRowStagger, initGroupColours, initCodeFocus, initLinkNames, initReveal];
		steps.forEach(function (step) {
			try {
				step();
			} catch (e) {
				if (window.console && window.console.error) {
					window.console.error('Aurum:', e);
				}
			}
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', boot);
	} else {
		boot();
	}
})(window, document);
