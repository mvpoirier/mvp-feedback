// MVP Feedback website: fills in the version and What's New from the repo itself, so the page
// updates at each release with no edits. The text already in index.html shows if this can't load.
(function () {
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var nice = function (iso) {   // "2026-12-04" → "4 Dec 2026"
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? (+m[3]) + ' ' + months[+m[2] - 1] + ' ' + m[1] : '';
  };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  fetch('CHANGELOG.md', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (md) {
    // Sections look like "## 1.0.5 (2026-12-04)" followed by "- " lines
    var versions = [], cur = null;
    md.split('\n').forEach(function (line) {
      var h = /^## ([0-9.]+) \((\d{4}-\d{2}-\d{2})\)/.exec(line);
      if (h) { cur = { v: h[1], date: h[2], notes: [] }; versions.push(cur); return; }
      if (cur && /^- /.test(line)) cur.notes.push(line.slice(2).replace(/\*\*|`/g, '').trim());   // shown as plain text
    });
    if (!versions.length) return;
    var latest = versions[0];
    document.querySelectorAll('[data-version]').forEach(function (e) { e.textContent = latest.v; });
    document.querySelectorAll('[data-version-date]').forEach(function (e) { e.textContent = nice(latest.date); });
    var list = document.getElementById('news');
    if (!list) return;
    list.textContent = '';
    versions.slice(0, 1).forEach(function (ver) {
      var li = el('li');
      li.appendChild(el('span', 'mf-ver', ver.v + ' · ' + nice(ver.date)));
      var ul = el('ul');
      ver.notes.forEach(function (n) { ul.appendChild(el('li', '', n)); });
      li.appendChild(ul);
      list.appendChild(li);
    });
  }).catch(function () {});
})();
