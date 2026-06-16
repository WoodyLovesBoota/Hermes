/* =========================================================================
   Charlos · App controller
   Router (directional slide), entrance stagger, micro-interactions,
   toasts, modal sheet, skeleton loading. Respects prefers-reduced-motion.
   ========================================================================= */
(function () {
  'use strict';

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function (e) { REDUCED = e.matches; });

  /* canonical order drives slide direction (forward = slide from right) */
  var ORDER = ['home', 'briefing', 'chat', 'skills', 'places', 'diet', 'groceries', 'fridge'];
  var current = null;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------------------------------------------------------------- ROUTER */
  function go(name, dirHint) {
    if (!name) name = 'home';
    var target = document.getElementById('route-' + name);
    if (!target || name === current) { if (target && name === current) return; }
    if (!target) { name = 'home'; target = document.getElementById('route-home'); }

    var dir;
    if (dirHint === 'back') dir = 'from-left';
    else if (dirHint === 'forward') dir = 'from-right';
    else {
      var a = ORDER.indexOf(current), b = ORDER.indexOf(name);
      dir = (b < a) ? 'from-left' : 'from-right';
    }

    var prev = current ? document.getElementById('route-' + current) : null;
    if (prev) { prev.classList.remove('is-active', 'from-left', 'from-right'); }

    target.classList.remove('from-left', 'from-right');
    target.classList.add('is-active');
    if (!REDUCED) {
      void target.offsetWidth;       /* restart animation */
      target.classList.add(dir);
    }
    current = name;
    window.scrollTo(0, 0);
    if (history.replaceState) history.replaceState(null, '', '#' + name);
    else location.hash = name;

    setNav(name);
    stagger(target);
  }

  function setNav(name) {
    $$('.nav-item').forEach(function (n) { n.classList.toggle('active', n.getAttribute('data-go') === name); });
    $$('.bottomnav a').forEach(function (n) {
      var g = n.getAttribute('data-go');
      n.classList.toggle('active', g === name || (g === 'skills' && ['places','diet','groceries','fridge'].indexOf(name) > -1));
    });
  }

  function stagger(route) {
    if (REDUCED) return;
    var items = $$('.hero-content > *, .board > *, .thread > *', route);
    items.forEach(function (el, i) {
      el.style.setProperty('--i', i);
      el.classList.remove('anim-in');
      void el.offsetWidth;
      el.classList.add('anim-in');
    });
  }

  /* ------------------------------------------------------------- NAV WIRING */
  function bindNav() {
    $$('[data-go]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        go(el.getAttribute('data-go'), el.getAttribute('data-dir'));
      });
    });
  }

  /* ----------------------------------------------------------------- TOASTS */
  var toastWrap;
  function toast(msg, opts) {
    opts = opts || {};
    if (!toastWrap) { toastWrap = document.createElement('div'); toastWrap.className = 'toast-wrap'; document.body.appendChild(toastWrap); }
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = '<svg class="mini-face" viewBox="0 0 168 168"><ellipse cx="84" cy="88" rx="64" ry="66" fill="#7BC95E"/><path d="M52 84 q11 14 22 0M94 84 q11 14 22 0" stroke="#2f5e2c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M64 110 q20 18 40 0" stroke="#2f5e2c" stroke-width="8" fill="none" stroke-linecap="round"/></svg><div class="tx">' + msg + '</div>';
    toastWrap.appendChild(t);
    setTimeout(function () {
      t.classList.add('out');
      t.addEventListener('animationend', function () { t.remove(); });
    }, opts.dur || 2600);
  }

  /* ------------------------------------------------------------- MODAL SHEET */
  function bindModal() {
    var backdrop = $('#backdrop'), sheet = $('#skill-sheet');
    if (!backdrop || !sheet) return;
    function open() { backdrop.classList.add('open'); sheet.classList.add('open'); }
    function close() { backdrop.classList.remove('open'); sheet.classList.remove('open'); }
    $$('[data-open-skill]').forEach(function (b) { b.addEventListener('click', open); });
    backdrop.addEventListener('click', close);
    $$('[data-close-sheet]', sheet).forEach(function (b) { b.addEventListener('click', close); });
    $$('.add-skill-opt', sheet).forEach(function (o) {
      o.addEventListener('click', function () {
        close();
        toast('<strong>' + o.getAttribute('data-name') + '</strong> 스킬을 추가했어요 ✨');
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ------------------------------------------------------- CHECKBOX / GROCERY */
  function bindChecklist() {
    $$('.crow').forEach(function (row) {
      row.addEventListener('click', function () {
        var done = row.classList.toggle('done');
        var cb = $('.cb', row);
        cb.classList.remove('tap'); void cb.offsetWidth; cb.classList.add('tap');
        updateBasket();
        if (done) toast('<strong>' + ($('.cn', row).textContent) + '</strong> 담았어요 🧺');
      });
    });
    updateBasket();
  }
  function updateBasket() {
    var rows = $$('#route-groceries .crow');
    if (!rows.length) return;
    var done = rows.filter(function (r) { return r.classList.contains('done'); }).length;
    var pn = $('#groceries-count'), bar = $('#groceries-bar');
    if (pn) pn.innerHTML = done + ' <small>/ ' + rows.length + ' 담음</small>';
    if (bar) bar.style.width = Math.round(done / rows.length * 100) + '%';
  }

  /* -------------------------------------------------------------- FILTER CHIPS */
  function bindFilters() {
    $$('[data-filter-group]').forEach(function (grp) {
      var chips = $$('.chip', grp);
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          chips.forEach(function (c) { c.classList.remove('active'); });
          chip.classList.add('active');
          chip.classList.remove('tap'); void chip.offsetWidth; chip.classList.add('tap');
          var f = chip.getAttribute('data-filter');
          var targetSel = grp.getAttribute('data-filter-group');
          var cards = $$(targetSel + ' [data-tags]');
          cards.forEach(function (card, i) {
            var match = (f === 'all') || (card.getAttribute('data-tags').split(' ').indexOf(f) > -1);
            if (match) {
              card.style.display = '';
              if (!REDUCED) { card.style.setProperty('--i', i); card.classList.remove('anim-in'); void card.offsetWidth; card.classList.add('anim-in'); }
            } else { card.style.display = 'none'; }
          });
        });
      });
    });
  }

  /* --------------------------------------------------------------- ADD BARS */
  function bindAddBars() {
    $$('[data-add-bar]').forEach(function (bar) {
      var input = $('input', bar), btn = $('button', bar);
      function submit() {
        var v = (input.value || '').trim();
        if (!v) { input.focus(); return; }
        input.value = '';
        toast('<strong>' + v + '</strong> 추가했어요 ✓');
      }
      if (btn) btn.addEventListener('click', submit);
      if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    });
  }

  /* ------------------------------------------------------------------- CHAT */
  var FACE = '<svg viewBox="0 0 168 168"><ellipse cx="84" cy="88" rx="64" ry="66" fill="#7BC95E"/><path d="M52 84 q11 14 22 0M94 84 q11 14 22 0" stroke="#2f5e2c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M64 110 q20 18 40 0" stroke="#2f5e2c" stroke-width="8" fill="none" stroke-linecap="round"/></svg>';
  var REPLIES = [
    '좋아요! 바로 정리해 드릴게요 🙂',
    '확인했어요. 관련 스킬에 반영해 둘까요?',
    '네! 필요한 것만 추려서 알려드릴게요 ✨',
    '오늘 일정과 겹치지 않게 챙겨둘게요 👍'
  ];
  var replyIdx = 0;
  function bindChat() {
    var thread = $('#chat-thread'), input = $('#chat-input'), send = $('#chat-send');
    if (!thread) return;
    function scrollDown() { thread.scrollTop = thread.scrollHeight; var r = document.getElementById('route-chat'); if (r) window.scrollTo(0, document.body.scrollHeight); }
    function addUser(text) {
      var m = document.createElement('div');
      m.className = 'msg user' + (REDUCED ? '' : ' pop');
      m.innerHTML = '<div class="bubble me"></div>';
      $('.bubble', m).textContent = text;
      thread.appendChild(m); scrollDown();
    }
    function addTyping() {
      var m = document.createElement('div');
      m.className = 'msg bot'; m.setAttribute('data-typing', '1');
      m.innerHTML = '<div class="av-sm">' + FACE + '</div><div class="bubble bot typing"><span></span><span></span><span></span></div>';
      thread.appendChild(m); scrollDown();
      return m;
    }
    function addBot(text) {
      var m = document.createElement('div');
      m.className = 'msg bot' + (REDUCED ? '' : ' pop');
      m.innerHTML = '<div class="av-sm">' + FACE + '</div><div class="bubble bot"></div>';
      $('.bubble', m).textContent = text;
      thread.appendChild(m); scrollDown();
    }
    function submit() {
      var v = (input.value || '').trim();
      if (!v) return;
      input.value = '';
      addUser(v);
      var typing = addTyping();
      setTimeout(function () {
        typing.remove();
        addBot(REPLIES[replyIdx % REPLIES.length]); replyIdx++;
      }, REDUCED ? 250 : 1100);
    }
    send.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    $$('#chat-chips .chip').forEach(function (c) {
      c.addEventListener('click', function () { input.value = c.getAttribute('data-q') || c.textContent.trim(); input.focus(); });
    });
  }

  /* -------------------------------------------------------- BRIEFING REFRESH */
  function bindRefresh() {
    var btn = $('#briefing-refresh'), wx = $('#wx-card');
    if (!btn || !wx) return;
    btn.addEventListener('click', function () {
      if (btn.dataset.busy) return;
      btn.dataset.busy = '1';
      var ico = $('.ico', btn);
      if (ico && !REDUCED) { ico.style.transition = 'transform 600ms var(--snap)'; ico.style.transform = 'rotate(360deg)'; }
      var html = wx.innerHTML;
      wx.innerHTML =
        '<div class="skeleton sk-line" style="width:48%;height:46px;margin:4px 0 16px"></div>' +
        '<div style="display:flex;gap:6px">' +
        '<div class="skeleton" style="flex:1;height:64px"></div><div class="skeleton" style="flex:1;height:64px"></div>' +
        '<div class="skeleton" style="flex:1;height:64px"></div><div class="skeleton" style="flex:1;height:64px"></div>' +
        '<div class="skeleton" style="flex:1;height:64px"></div></div>';
      setTimeout(function () {
        wx.innerHTML = html;
        if (ico) ico.style.transform = '';
        delete btn.dataset.busy;
        toast('브리핑을 <strong>새로고침</strong>했어요 ☀️');
      }, REDUCED ? 200 : 1200);
    });
  }

  /* ------------------------------------------------------------------- INIT */
  function init() {
    bindNav(); bindModal(); bindChecklist(); bindFilters(); bindAddBars(); bindChat(); bindRefresh();
    var start = (location.hash || '').replace('#', '');
    if (ORDER.indexOf(start) === -1) start = 'home';
    go(start, 'forward');
    window.addEventListener('hashchange', function () {
      var h = (location.hash || '').replace('#', '');
      if (h && h !== current && ORDER.indexOf(h) > -1) go(h);
    });
    window.charlosToast = toast;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
