// Test-only layout probe for the Aurum style (served from the local board, never shipped).
window.auProbe = function () {
	var W = document.documentElement.clientWidth;
	var res = { w: W, scrollW: document.documentElement.scrollWidth, overflow: [], squeezed: [], clipped: [], brokenImg: [], lowContrast: [] };
	function name(e) { return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : ''); }
	function visible(e) { var s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getClientRects().length; }
	document.querySelectorAll('body *').forEach(function (e) {
		if (!visible(e)) return;
		if (e.closest('.au-nav') && W <= 980) return; // off-canvas drawer
		if (e.closest('.sr-only, .dropdown, script, style, noscript')) return;
		var r = e.getBoundingClientRect();
		if (r.width && r.right > W + 1 && !e.closest('[style*="overflow"], .codebox, pre, .au-crumbbar')) {
			var p = e.parentElement, scrolls = false;
			while (p && p !== document.body) { var o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') { scrolls = true; break; } p = p.parentElement; }
			if (!scrolls) res.overflow.push(name(e) + ' right=' + Math.round(r.right));
		}
		// text squeezed into a narrow column (many lines, narrow box)
		var hasText = Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim().length > 6; });
		if (hasText && r.width > 0 && r.width < 110) {
			var lh = parseFloat(getComputedStyle(e).lineHeight) || 18;
			if (r.height / lh > 2.6) res.squeezed.push(name(e) + ' w=' + Math.round(r.width) + ' lines=' + Math.round(r.height / lh) + ' "' + e.textContent.trim().slice(0, 30) + '"');
		}
		// content clipped horizontally inside its own box
		if (hasText && e.scrollWidth > e.clientWidth + 2) {
			var s = getComputedStyle(e);
			if (s.overflowX === 'visible' && s.textOverflow !== 'ellipsis') res.clipped.push(name(e) + ' sw=' + e.scrollWidth + ' cw=' + e.clientWidth);
		}
	});
	document.querySelectorAll('img').forEach(function (i) { if (i.complete && !i.naturalWidth && visible(i)) res.brokenImg.push(i.src.slice(-60)); });
	res.overflow = res.overflow.slice(0, 12); res.squeezed = res.squeezed.slice(0, 12); res.clipped = res.clipped.slice(0, 12);
	res.alerted = !!window.__auAlert;
	return res;
};
window.alert = function () { window.__auAlert = true; };
