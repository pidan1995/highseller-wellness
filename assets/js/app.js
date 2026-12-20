/* Local demo bridge for the replicated storefront. */
(function () {
  'use strict';

  window.__cloneAppLoaded = true;

  // Keep the header-height custom property in sync with the rendered header,
  // matching the original theme's ResizeObserver-driven layout variable.
  function syncHeaderHeight() {
    const header = document.querySelector('.shopify-section-header');
    if (!header) return;
    const update = () => {
      document.documentElement.style.setProperty(
        '--header-height',
        `${header.getBoundingClientRect().height.toFixed(2)}px`
      );
    };
    update();
    if ('ResizeObserver' in window) {
      new ResizeObserver(update).observe(header);
    }
    window.addEventListener('resize', update);
  }
  syncHeaderHeight();

  // Serve mirrored quick-view product fragments for the four homepage products.
  const nativeFetch = window.fetch.bind(window);
  const appScript = document.currentScript || document.querySelector('script[src*="assets/js/app.js"]');
  const CLONE_ROOT = appScript ? new URL('../../', appScript.src) : new URL('/', window.location.href);
  const localAsset = (path) => new URL(path, CLONE_ROOT).href;

  const variantToSlug = {
    '55498461806929': 'antioxidant-defense-blend',
    '55498462888273': 'lymphatic-water-release',
    '55498463314257': 'dopamine-habit-blend',
    '55498462626129': 'collagen-glow-powder'
  };
  const cartSnippetCache = {};
  async function loadCartSnippet(slug) {
    if (!cartSnippetCache[slug]) {
      cartSnippetCache[slug] = Promise.all([
        nativeFetch(localAsset(`snippets/cart/${slug}-drawer.html`)).then(r => r.text()),
        nativeFetch(localAsset(`snippets/cart/${slug}-icon.html`)).then(r => r.text())
      ]).then(([drawer, icon]) => ({ drawer, icon }));
    }
    return cartSnippetCache[slug];
  }
  let currentCartSlug = null;
  let emptyCartSnippet = null;
  async function loadEmptyCartSnippet() {
    if (!emptyCartSnippet) {
      emptyCartSnippet = Promise.all([
        nativeFetch(localAsset('snippets/cart/empty-drawer.html')).then(r => r.text()),
        nativeFetch(localAsset('snippets/cart/empty-icon.html')).then(r => r.text())
      ]).then(([drawer, icon]) => ({ drawer, icon }));
    }
    return emptyCartSnippet;
  }
  function formatWon(value) {
    return '₩' + Math.round(value).toLocaleString('en-US');
  }
  function adjustCartSnippets(base, qty) {
    let { drawer, icon } = base;
    // Header count and pluralization
    icon = icon.replace(/(aria-hidden="true" class="body-weight-up">)1(<\/span>)/, `$1${qty}$2`)
               .replace(/(<span class="visually-hidden">)1 item(<\/span>)/, `$1${qty} item${qty === 1 ? '' : 's'}$2`);
    drawer = drawer.replace(/(<span class="cart-drawer__count" aria-hidden="true">)1(<\/span>)/, `$1${qty}$2`)
                   .replace(/(<span class="visually-hidden">)\(1 item\)(<\/span>)/, `$1(${qty} item${qty === 1 ? '' : 's'})$2`)
                   .replace(/(<span class="loading-overlay hidden" aria-hidden="true">)/, '$1');
    // Quantity field
    drawer = drawer.replace(/(<input[^>]*class="quantity__input[^>]*value=")1(")/, `$1${qty}$2`);
    // Line item total (data-price is on the cart item in the original theme)
    const subtotalMatch = drawer.match(/<bdi>(₩[0-9,]+) KRW<\/bdi>/);
    if (subtotalMatch) {
      const unit = Number(subtotalMatch[1].replace(/[^0-9]/g, ''));
      const total = formatWon(unit * qty) + ' KRW';
      drawer = drawer.replace(/<bdi>₩[0-9,]+ KRW<\/bdi>/, `<bdi>${total}</bdi>`);
    }
    return { drawer, icon };
  }
  const quickViewSlugs = new Set([
    'antioxidant-defense-blend',
    'lymphatic-water-release',
    'dopamine-habit-blend',
    'collagen-glow-powder'
  ]);
  window.fetch = function (input, init) {
    try {
      const rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
      const url = new URL(rawUrl, window.location.href);
      if (url.origin === window.location.origin) {
        const method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (url.pathname === '/cart/add' && method === 'POST') {
          let variantId = '';
          try {
            if (init && init.body instanceof FormData) variantId = String(init.body.get('id') || '');
            else if (init && init.body instanceof URLSearchParams) variantId = init.body.get('id') || '';
            else if (init && typeof init.body === 'string') variantId = new URLSearchParams(init.body).get('id') || '';
          } catch (e) { /* ignore */ }
          const slug = variantToSlug[variantId];
          if (slug) {
            currentCartSlug = slug;
            return loadCartSnippet(slug).then(({ drawer, icon }) => new Response(JSON.stringify({
              status: 0,
              id: variantId,
              sections: {
                'cart-drawer': drawer,
                'cart-icon-bubble': `<div class="shopify-section">${icon}</div>`
              }
            }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
          }
        }
        if (url.pathname === '/cart/change' && method === 'POST') {
          let payload = {};
          try { payload = JSON.parse(typeof init.body === 'string' ? init.body : '{}'); } catch (e) {}
          const qty = Number(payload.quantity);
          const slug = currentCartSlug;
          if (!slug || !Number.isFinite(qty) || qty <= 0) {
            currentCartSlug = null;
            return loadEmptyCartSnippet().then(({ drawer, icon }) => Promise.resolve(new Response(JSON.stringify({
              item_count: 0,
              items: [],
              total_price: 0,
              sections: {
                'cart-drawer': drawer,
                'cart-icon-bubble': `<div class="shopify-section">${icon}</div>`
              }
            }), { status: 200, headers: { 'Content-Type': 'application/json' } })));
          }
          return loadCartSnippet(slug).then(base => {
            const { drawer, icon } = adjustCartSnippets(base, qty);
            return new Response(JSON.stringify({
              item_count: qty,
              items: [{ id: Object.keys(variantToSlug).find(k => variantToSlug[k] === slug), quantity: qty }],
              sections: {
                'cart-drawer': drawer,
                'cart-icon-bubble': `<div class="shopify-section">${icon}</div>`
              }
            }), { status: 200, headers: { 'Content-Type': 'application/json' } });
          });
        }
        if (url.pathname === '/cart/update' && method === 'POST') {
          let payload = {};
          try { payload = JSON.parse(typeof init.body === 'string' ? init.body : '{}'); } catch (e) {}
          return Promise.resolve(new Response(JSON.stringify({ note: payload.note || '' }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }
        if (/^\/cart\.js$/.test(url.pathname) && url.origin === window.location.origin) {
          return Promise.resolve(new Response(JSON.stringify({
            item_count: currentCartSlug ? 1 : 0,
            items: currentCartSlug ? [{ id: Object.keys(variantToSlug).find(k => variantToSlug[k] === currentCartSlug), quantity: 1 }] : [],
            total_price: currentCartSlug ? 6200000 : 0
          }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }
        if (url.pathname === '/cart' && url.searchParams.get('sections')) {
          const sectionsWanted = url.searchParams.get('sections').split(',');
          const sections = {};
          if (currentCartSlug) {
            const slug = currentCartSlug;
            return loadCartSnippet(slug).then(({ drawer, icon }) => {
              for (const key of sectionsWanted) {
                if (key === 'cart-drawer' || key === 'main-cart-items') sections[key] = drawer;
                else if (key === 'cart-icon-bubble') sections[key] = `<div class="shopify-section">${icon}</div>`;
              }
              return new Response(JSON.stringify(sections), { status: 200, headers: { 'Content-Type': 'application/json' } });
            });
          }
          return Promise.resolve(new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }
        if (url.pathname === '/search/suggest') {
          const query = (url.searchParams.get('q') || '').toLowerCase();
          let name = 'zzzz';
          if (/green/.test(query)) name = 'green';
          else if (/powder|collagen|glow/.test(query)) name = 'powder';
          else if (/blend|antioxidant|dopamine|lymphatic|release/.test(query)) name = 'blend';
          return nativeFetch(localAsset(`snippets/search/${name}.html`));
        }
        const match = url.pathname.match(/^\/products\/([^/]+)\/?$/);
        if (match && quickViewSlugs.has(match[1])) {
          return nativeFetch(localAsset(`snippets/quickview/${match[1]}.html`), init);
        }
      }
    } catch (e) { /* fall through to native fetch */ }
    return nativeFetch(input, init);
  };

  function initThemeExtras() {
    if (window.__themePopupController && !window.__clonePopupStarted) {
      window.__clonePopupStarted = true;
      window.__themePopupController.init(document);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeExtras, { once: true });
  } else {
    initThemeExtras();
  }

  // Keep demo-only forms on the homepage instead of navigating to pages that
  // are not part of the mirrored homepage.
  document.addEventListener('submit', function (event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const action = form.getAttribute('action') || '';
    let path = '';
    try { path = new URL(action, window.location.href).pathname; } catch (e) {}
    const demoOnly = path === '/search' || path === '/contact' || path === '/localization' || path === '/cart' ||
      form.classList.contains('newsletter-form') || form.matches('.search-form');
    if (demoOnly) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  // Keep internal storefront links from navigating to pages that have not been
  // mirrored yet while preserving their original paths. Routes that do exist
  // locally (home and /pages/about) are allowed to navigate.
  document.addEventListener('click', function (event) {
    const link = event.target.closest && event.target.closest('a[data-original-href]');
    if (!link) return;
    const original = link.getAttribute('data-original-href') || '';
    if (original === '/' || original === '/pages/about' || original === '/pages/about/') return;
    event.preventDefault();
  });
})();
