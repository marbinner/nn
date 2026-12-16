// Hover cards for symbols and defined terms, and the highlight in the contents.
(function () {
  'use strict';

  var glossary = JSON.parse(document.getElementById('glossary').textContent);
  var tip = document.getElementById('tip');
  var highlight = document.getElementById('hl-style');
  var anchor = null;
  var pinned = false;
  var timer = 0;

  function entry(el) {
    var term = el.getAttribute('data-term');
    if (term) {
      var t = glossary.terms[term];
      return t && { head: '<span class="tip-name">' + t.n + '</span>', body: t.h, href: t.href, sec: t.sec };
    }
    var s = glossary.symbols[el.getAttribute('data-sym')];
    if (!s) return null;
    return {
      head: '<span class="tip-sym">' + s.s + '</span><span class="tip-name">' + s.n + '</span>',
      body: s.h,
      mod: glossary.modifiers[el.getAttribute('data-mod')],
      href: s.href,
      sec: s.sec
    };
  }

  function place() {
    var rect = anchor.getBoundingClientRect();
    var gap = 9;
    var width = tip.offsetWidth;
    var height = tip.offsetHeight;
    var left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(10, Math.min(left, document.documentElement.clientWidth - width - 10));
    var below = rect.bottom + gap;
    var top = below + height > window.innerHeight && rect.top - gap - height > 0
      ? rect.top - gap - height
      : below;
    tip.style.left = left + window.scrollX + 'px';
    tip.style.top = top + window.scrollY + 'px';
  }

  function show(el, pin) {
    var e = entry(el);
    if (!e) return;
    if (anchor) anchor.classList.remove('on');
    anchor = el;
    pinned = pin;
    el.classList.add('on');
    tip.innerHTML =
      '<div class="tip-head">' + e.head + '</div>' +
      '<div class="tip-body">' + e.body + '</div>' +
      (e.mod ? '<div class="tip-mod">' + e.mod + '</div>' : '') +
      '<div class="tip-foot">Introduced in <a href="' + e.href + '">' + e.sec + '</a></div>';
    tip.hidden = false;
    place();
    // Tint every other occurrence of the same symbol.
    var sym = el.getAttribute('data-sym');
    highlight.textContent = sym
      ? 'main .katex [data-sym="' + sym + '"] { color: var(--teal); }'
      : '';
  }

  function hide() {
    if (anchor) anchor.classList.remove('on');
    anchor = null;
    pinned = false;
    tip.hidden = true;
    highlight.textContent = '';
  }

  function target(node) {
    if (!node || !node.closest || tip.contains(node)) return null;
    return node.closest('[data-sym], [data-term]');
  }

  document.addEventListener('mouseover', function (event) {
    if (tip.contains(event.target)) { clearTimeout(timer); return; }
    var el = target(event.target);
    clearTimeout(timer);
    if (el) { if (!pinned || el !== anchor) show(el, false); }
    else if (!pinned) timer = setTimeout(hide, 160);
  });

  document.addEventListener('click', function (event) {
    if (tip.contains(event.target)) { if (event.target.closest('a')) hide(); return; }
    var el = target(event.target);
    if (!el) { hide(); return; }
    if (pinned && el === anchor) hide(); else show(el, true);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') hide();
  });
  window.addEventListener('resize', function () { if (anchor) place(); });

  // A link such as index.html#sym=state opens the card of that symbol.
  function openFromHash() {
    var m = /^#sym=([A-Za-z]+)$/.exec(location.hash);
    if (!m) return;
    var el = document.querySelector('main section:not(#notation) .katex [data-sym="' + m[1] + '"]');
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    show(el, true);
  }
  window.addEventListener('hashchange', openFromHash);
  window.addEventListener('load', openFromHash);

  // Mark the section in view in the contents.
  var links = {};
  document.querySelectorAll('.toc a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var visible = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var current = null;
      document.querySelectorAll('main section').forEach(function (s) {
        if (!current && visible[s.id]) current = s.id;
      });
      Object.keys(links).forEach(function (id) { links[id].classList.toggle('active', id === current); });
    }, { rootMargin: '-10% 0px -70% 0px' });
    document.querySelectorAll('main section').forEach(function (s) { observer.observe(s); });
  }
})();
