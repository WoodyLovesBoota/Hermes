/* Charlos icon sprite — rounded line icons, uniform 1.9 stroke.
   Injects a hidden <svg> sprite; use anywhere via:
   <svg class="ico"><use href="#ic-chat"></use></svg>                       */
(function () {
  var ICONS = {
    'chat':    '<path d="M4 12.5a7.5 7.5 0 0 1 7.5-7.5h1A7.5 7.5 0 0 1 20 12.5 7.5 7.5 0 0 1 12.5 20H7l-3 2v-4.2A7.5 7.5 0 0 1 4 12.5Z"/><path d="M9 11.5h6M9 14.5h3.5"/>',
    'report':  '<path d="M4 18h16"/><path d="M12 4v4"/><circle cx="12" cy="13" r="4"/><path d="M6.5 7.5 5 6M17.5 7.5 19 6"/>',
    'restaurant':'<path d="M6 3v7a2 2 0 0 0 2 2v9M6 3v4M9 3v4"/><path d="M16 3c-1.5 0-2.5 1.8-2.5 4.5S15 12 16 12v9"/>',
    'places':  '<path d="M12 21s7-5.6 7-11a7 7 0 0 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    'diet':    '<path d="M12 21c5-2 8-6 8-11 0-1-.2-2-.5-3-2.5 0-6 1-8 4.5C9 8 5.5 7 3 7c-.3 1-.5 2-.5 3 0 5 3 9 8 11Z"/><path d="M12 21V9"/>',
    'cart':    '<circle cx="9.5" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 4h2l2.2 11.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.3L21 8H6"/>',
    'mail':    '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="m4.5 8 6.4 4.6a2 2 0 0 0 2.2 0L19.5 8"/>',
    'send':    '<path d="M5 12 20 5l-4.5 15-3.5-6-6-2Z"/><path d="m11.5 13 4-4"/>',
    'plus':    '<path d="M12 5v14M5 12h14"/>',
    'refresh': '<path d="M20 11a8 8 0 0 0-14.3-4.3M4 5v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.3M20 19v-4h-4"/>',
    'search':  '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.5-3.5"/>',
    'star':    '<path d="m12 4 2.3 4.9 5.2.6-3.9 3.6 1.1 5.2L12 16.2 7.2 18.9l1.1-5.2L4.4 10l5.2-.6L12 4Z"/>',
    'pin':     '<path d="M12 21s6-5 6-10a6 6 0 0 0-12 0c0 5 6 10 6 10Z"/><circle cx="12" cy="11" r="2"/>',
    'external':'<path d="M14 5h5v5"/><path d="M19 5l-7 7"/><path d="M18 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.5"/>',
    'check':   '<path d="m5 12.5 4.2 4.5L19 7"/>',
    'chevron-right':'<path d="m9 6 6 6-6 6"/>',
    'arrow-right':'<path d="M4 12h15M13 6l6 6-6 6"/>',
    'weather': '<circle cx="9" cy="9" r="3.2"/><path d="M9 2.5v1.6M9 13.9v1.6M2.5 9h1.6M13.9 9h1.6M4.4 4.4l1.1 1.1M12.5 12.5l1.1 1.1M13.6 4.4l-1.1 1.1M5.5 12.5l-1.1 1.1"/><path d="M11 17.5a3.5 3.5 0 0 1 6.8-1.2 2.8 2.8 0 0 1-.3 5.2H12a3 3 0 0 1-1-4Z"/>',
    'clock':   '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    'sparkle': '<path d="M12 3c.4 3.6 1.9 5.1 5.5 5.5C13.9 8.9 12.4 10.4 12 14c-.4-3.6-1.9-5.1-5.5-5.5C10.1 8.1 11.6 6.6 12 3Z"/><path d="M18.5 14c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5Z"/>',
    'bell':    '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    'more':    '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    'edit':    '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m14 6 4 4"/>',
    'calendar':'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 9.5h16M8 3v4M16 3v4"/>',
    'flame':   '<path d="M12 3c1 3.5 5 5 5 9a5 5 0 0 1-10 0c0-1.6.7-2.7 1.5-3.5C9 10 9 11.5 10 12c0-3 1-5 2-9Z"/>',
    'protein': '<path d="M5 19 19 5M9 5h5a5 5 0 0 1 5 5v5M5 9v5a5 5 0 0 0 5 5h5"/>',
    'leaf':    '<path d="M5 19c0-8 6-13 14-14-1 8-6 14-14 14Z"/><path d="M5 19c3-3 6-5 9-6"/>',
    'menu':    '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'close':   '<path d="m6 6 12 12M18 6 6 18"/>',
    'thumb':   '<path d="M7 11v8H4v-8h3Zm0 0 4-7c1.4 0 2 .9 2 2v3h4.5a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 16.3 19H7"/>',
    'archive': '<rect x="3" y="4" width="18" height="4.5" rx="1.5"/><path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 13h4"/>',
    'newspaper':'<path d="M4 6a1.5 1.5 0 0 1 1.5-1.5H17A1.5 1.5 0 0 1 18.5 6v12a1.5 1.5 0 0 0 1.5 1.5 1.5 1.5 0 0 0 1.5-1.5V9"/><path d="M4 6v12A1.5 1.5 0 0 0 5.5 19.5H19"/><path d="M7.5 8h7M7.5 11.5h7M7.5 15h4"/>',
    'home':    '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.5"/><path d="M10 20v-5h4v5"/>',
    'grid':    '<rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="4" width="7" height="7" rx="2.2"/><rect x="4" y="13" width="7" height="7" rx="2.2"/><rect x="13" y="13" width="7" height="7" rx="2.2"/>',
    'user':    '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    'chevron-left':'<path d="m15 6-6 6 6 6"/>',
    'play':    '<path d="M7 5.5v13l11-6.5-11-6.5Z"/>',
    'mic':     '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3"/>',
    'sun':     '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M19 5l-1.6 1.6M6.6 17.4 5 19"/>'
  };
  function build() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    var defs = '';
    for (var k in ICONS) {
      defs += '<symbol id="ic-' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
              'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + '</symbol>';
    }
    svg.innerHTML = defs;
    document.body.insertBefore(svg, document.body.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
