/* nav.js: the one menu shared by every page of Haseebkhan Web3 Growth Portfolio.
   To rename, add or reorder pages, edit PAGES. To change the links in the second row, edit SECTIONS.
   Each page loads this file with data-page="..." (and optionally data-sections="..."). */
(function () {
  'use strict';
  var me = document.currentScript, root = document.documentElement;
  var page = me.dataset.page, group = me.dataset.sections || page;

  var CALL = 'https://calendly.com/haseebsiddiqi480/30min';

  var PAGES = [
    ['portfolio', 'index.html', 'Portfolio'],
    ['case-studies', 'case-studies.html', 'Case studies'],
    ['kol-management', 'kol-management.html', 'KOL management'],
    ['stats', 'stats.html', 'Stats'],
    ['pricing', 'pricing.html', 'Pricing'],
    ['kol-stats', 'kol-stats.html', 'KOL & creator stats']
  ];

  var PROJECTS = [
    ['poise-finance.html', 'Poise Finance'], ['vertical.html', 'Vertical'],
    ['nodiens.html', 'Nodiens'], ['no-sell-dao.html', 'No Sell DAO']
  ];
  var SECTIONS = {
    'portfolio': [['#about', 'About'], ['#work', 'Featured work'], ['#spaces', 'X Spaces'], ['#amas', 'Game nights'],
      ['#kol', 'KOL campaigns'], ['#record', 'Track record'], ['#services', 'Services'], ['#contact', 'Contact']],
    'kol-management': [['#gigs', 'Content'], ['#work', 'Posts and Spaces'], ['#reach', 'Reach'], ['#kols', 'KOLs']],
    'stats': [['#recent', 'Recent launches'], ['#record', 'Track record'], ['#services', 'What I do'], ['#more', 'CV and links'], ['#contact', 'Contact']],
    'pricing': [['#packages', 'Packages'], ['#kol-prices', 'KOL management'], ['#custom', 'Custom plan']],
    'kol-stats': [['#results', 'Client results'], ['#list', 'Creators']].concat(PROJECTS),
    'projects': [['kol-stats.html#results', 'All client results']].concat(PROJECTS)
  };

  /* Extra buttons that only the KOL management page has */
  var TOOLS = {
    'kol-management': '<button class="sound" id="sound" type="button" aria-pressed="false"><i></i><span id="soundLabel">Play sound</span><time id="clock">00:00:00</time></button>' +
      '<a class="hk-brief" href="#brief">Start a brief <span class="count" id="count" hidden></span></a>'
  };
  var DARK_ONLY = ['kol-management', 'kol-stats'];   // these two designs have no light version

  var here = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
  var esc = function (s) { return s.replace(/&/g, '&amp;'); };
  var link = function (href, label, current) { return '<a href="' + href + '"' + (current ? ' aria-current="' + current + '"' : '') + '>' + esc(label) + '</a>'; };
  var sections = (SECTIONS[group] || []).map(function (s) {
    return link(s[0], s[1], s[0].charAt(0) !== '#' && s[0].replace('.html', '') === here ? 'page' : '');
  }).join('');
  var pages = PAGES.map(function (p) {
    return '<li>' + link(p[1], p[2], p[0] === page ? (group === 'projects' ? 'true' : 'page') : '') +
      (p[0] === page && sections ? '<div class="hk-in">' + sections + '</div>' : '') + '</li>';
  }).join('');
  var themed = DARK_ONLY.indexOf(page) < 0, tools = TOOLS[page] || '';

  me.insertAdjacentHTML('afterend',
    '<div class="hkbar' + (tools ? ' has-tools' : '') + '" role="banner"><div class="hk-r1">' +
      '<a class="hk-brand" href="index.html" aria-label="Haseebkhan Web3 Growth Portfolio, home"><strong>haseeb<b>khan</b></strong><span>Web3 Growth Portfolio</span></a>' +
      '<nav class="hk-pages" id="hkPages" aria-label="Website pages"><ul>' + pages + '</ul></nav>' +
      (themed ? '<button class="hk-ico" id="hkTheme" type="button" aria-label="Switch light or dark theme" title="Switch theme"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg></button>' : '') +
      '<a class="hk-call" href="' + CALL + '" target="_blank" rel="noopener">Book a call</a>' +
      '<button class="hk-ico hk-burger" id="hkBurger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="hkPages"><i></i><i></i></button>' +
    '</div>' +
    (sections || tools ? '<div class="hk-r2"><nav class="hk-secs" aria-label="On this page">' + sections + '</nav>' + (tools ? '<div class="hk-tools">' + tools + '</div>' : '') + '</div>' : '') +
    '</div>');
  root.classList.toggle('hk-two', !!(sections || tools));
  root.classList.toggle('hk-has-tools', !!tools);

  var bar = document.querySelector('.hkbar'), burger = document.getElementById('hkBurger'), toggle = document.getElementById('hkTheme');

  function menu(open) {
    bar.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
  }
  burger.addEventListener('click', function () { menu(!bar.classList.contains('open')); });
  bar.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('click', function (e) { if (!bar.contains(e.target)) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); burger.focus(); } });

  /* One light or dark choice for the whole website */
  if (toggle) toggle.addEventListener('click', function () {
    var light = !root.classList.contains('light');
    root.classList.toggle('light', light); root.setAttribute('data-theme', light ? 'light' : 'dark');
    try { localStorage.setItem('hk-theme', light ? 'light' : 'dark'); } catch (e) { /* private mode */ }
  });

  document.addEventListener('DOMContentLoaded', function () {
    /* The same page links again at the bottom, so nobody has to scroll back up */
    var foot = document.querySelector('body > footer');
    if (foot) foot.insertAdjacentHTML('afterend', '<nav class="hk-foot" aria-label="Website pages, bottom"><span>Haseebkhan Web3 Growth Portfolio</span><div>' +
      PAGES.map(function (p) { return link(p[1], p[2], p[0] === page ? 'page' : ''); }).join('') + '</div></nav>');

    /* Light up the section being read */
    var links = [].slice.call(bar.querySelectorAll('.hk-secs a[href^="#"], .hk-in a[href^="#"]'));
    var ids = links.map(function (a) { return a.hash.slice(1); }).filter(function (id, i, all) { return all.indexOf(id) === i; });
    var els = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean), queued = false, last = null;
    function spy() {
      queued = false;
      var line = innerHeight * 0.4, now = '';
      els.forEach(function (el) { if (el.getBoundingClientRect().top <= line) now = el.id; });
      if (els.length && scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 4 && group === 'portfolio') now = els[els.length - 1].id;
      if (now === last) return; last = now;
      links.forEach(function (a) { if (a.hash === '#' + now) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    }
    if (els.length) { addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true }); spy(); }
  });
})();
