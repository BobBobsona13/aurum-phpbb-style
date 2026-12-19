// Test-only: loads pages in same-origin iframes at several widths and runs probe.js in each.
window.auPages = ['/index.php', '/viewforum.php?f=5', '/viewtopic.php?t=3', '/viewtopic.php?t=36', '/viewtopic.php?t=37', '/viewforum.php?f=9', '/posting.php?mode=reply&t=3', '/ucp.php', '/memberlist.php', '/search.php?search_id=active_topics', '/mcp.php', '/memberlist.php?mode=team', '/viewonline.php', '/ucp.php?i=pm&folder=inbox', '/memberlist.php?mode=viewprofile&u=2', '/search.php', '/app.php/help/faq', '/search.php?keywords=topic&terms=all&sr=posts'];
window.auMatrix = async function (pages, widths, scheme) {
	var out = [];
	for (var w of widths) for (var p of pages) {
		var f = document.createElement('iframe');
		f.style.cssText = 'position:fixed;left:0;top:0;width:' + w + 'px;height:900px;border:0;opacity:0.01;z-index:-1';
		document.body.appendChild(f);
		await new Promise(function (r) { f.onload = r; f.src = p; });
		var d = f.contentWindow;
		if (scheme) d.document.documentElement.setAttribute('data-au-scheme', scheme);
		await new Promise(function (r) { var s = d.document.createElement('script'); s.src = '/probe.js?' + Date.now(); s.onload = r; d.document.head.appendChild(s); });
		await new Promise(function (r) { setTimeout(r, 200); });
		var res = d.auProbe();
		var errs = d.__auErrors || [];
		if (res.overflow.length || res.squeezed.length || res.clipped.length || res.brokenImg.length || res.scrollW > res.w) {
			out.push({ w: w, p: p, s: res.scrollW + '/' + res.w, ov: res.overflow, sq: res.squeezed, cl: res.clipped, img: res.brokenImg });
		}
		f.remove();
	}
	return out.length ? out : 'all clean';
};
window.auRun = function (widths, scheme, pages) {
	window.auResult = null;
	window.auMatrix(pages || window.auPages, widths, scheme).then(function (r) { window.auResult = r; }, function (e) { window.auResult = 'ERR ' + e; });
	return 'started';
};
