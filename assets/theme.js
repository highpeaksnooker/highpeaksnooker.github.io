// Progressive enhancement: all links remain visible when JavaScript is unavailable.
(() => {
  const icons = {
    '/index.html': '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M4 9h16M4 14.5h16M9 9v11"/>',
    '/fixtures.html': '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M4 10h16M8 14h2m4 0h2m-8 3h2"/>',
    '/live.html': '<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M8 8a5.66 5.66 0 0 0 0 8m8-8a5.66 5.66 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
    '/results.html': '<rect x="5" y="4.5" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="4" fill="white" rx="1"/><path d="m9 14 2 2 4.4-5"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 6 0 0 1 14 0"/>'
  };

  function icon(name) {
    return `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  }

  function enhanceBanner(brand, captain) {
    const title = brand.querySelector('strong');
    const split = title.querySelector('br');
    const subtitle = document.createElement('span');
    subtitle.className = 'brand-subtitle';
    while (split.nextSibling) subtitle.append(split.nextSibling);
    subtitle.append(brand.querySelector('.season-chip'));
    split.replaceWith(subtitle);

    captain.className = 'captain-link';
    captain.insertAdjacentHTML('afterbegin', icon('user'));
    brand.append(captain);
  }

  function enhanceNavigation(nav) {
    const inner = nav.querySelector('.nav-inner');
    const captain = inner.querySelector('a[href="/captain.html"]');
    enhanceBanner(document.querySelector('.masthead .brand'), captain);

    const more = document.createElement('div');
    more.className = 'nav-more';
    more.innerHTML = `<button type="button" class="mobile-nav-toggle" aria-controls="league-links" aria-expanded="false">
      ${icon('more')}More${icon('down')}
    </button><div id="league-links" hidden></div>`;
    const button = more.querySelector('button');
    const menu = more.querySelector('#league-links');
    const wideLinks = [];
    const shortNames = { '/index.html': 'Table', '/live.html': 'Live' };
    for (const link of inner.querySelectorAll('a')) {
      const path = link.pathname;
      if (path === '/merit.html' && location.pathname === '/player.html') link.setAttribute('aria-current', 'location');
      if (path === '/knockouts.html' || path === '/merit.html') {
        wideLinks.push(link);
      } else if (icons[path]) {
        if (shortNames[path]) {
          const full = document.createElement('span');
          full.className = 'nav-full';
          full.textContent = link.textContent;
          link.setAttribute('aria-label', full.textContent);
          const short = document.createElement('span');
          short.className = 'nav-short';
          short.textContent = shortNames[path];
          link.replaceChildren(full, short);
        }
        link.insertAdjacentHTML('afterbegin', icon(path));
      } else menu.append(link);
    }
    inner.append(more);
    nav.id = 'primary-navigation';
    document.documentElement.classList.add('navigation-ready');

    // A tap outside More closes it without opening an underlying row or match.
    const backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.hidden = true;
    nav.before(backdrop);
    function expand(open) {
      menu.hidden = !open;
      backdrop.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    }
    // Keep a single set of links for keyboard navigation in both layouts.
    const desktop = window.matchMedia('(min-width: 1000px)');
    function layout() {
      const wasFocused = menu.contains(document.activeElement) || wideLinks.includes(document.activeElement);
      expand(false);
      if (desktop.matches) more.before(...wideLinks);
      else menu.prepend(...wideLinks);
      button.classList.toggle('nav-current', !!menu.querySelector('[aria-current]'));
      if (wasFocused) button.focus({preventScroll: true});
    }
    layout();
    desktop.addEventListener('change', layout);
    button.addEventListener('click', () => expand(menu.hidden));
    more.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) {
        expand(false);
        button.focus();
      }
    });
    function dismiss(event) {
      if (!menu.hidden && !more.contains(event.target)) expand(false);
    }
    document.addEventListener('click', dismiss);
    document.addEventListener('focusin', dismiss);
    menu.addEventListener('click', () => expand(false));
  }

  const nav = document.querySelector('.site-nav');
  if (nav) enhanceNavigation(nav);
  // Make wide data tables keyboard-scrollable, including tables rendered after refresh.
  const main = document.querySelector('main');
  function enhanceTables() {
    main?.querySelectorAll('.table-scroll').forEach(wrapper => {
      if (wrapper.hasAttribute('tabindex')) return;
      wrapper.setAttribute('tabindex', '0');
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', wrapper.querySelector('caption')?.textContent || 'Table; scroll horizontally to see all columns');
    });
  }
  enhanceTables();
  if (main && window.MutationObserver) new window.MutationObserver(enhanceTables).observe(main, {childList:true, subtree:true});
})();

// Resolve the active season after the administrator opens a new one.
import('./client.js?v=season-lifecycle-20261119').then(async ({loadSeasonCatalog})=>{
 const catalog=await loadSeasonCatalog();
 if(catalog.active_season)document.querySelectorAll('.season-chip').forEach(node=>node.textContent=catalog.active_season.replace('-','–')+' season');
}).catch(()=>{});
