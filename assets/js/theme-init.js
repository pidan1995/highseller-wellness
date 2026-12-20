/* Theme runtime configuration mirrored from the original storefront. */
(function () {
  window.Shopify = window.Shopify || {};
  window.Shopify.routes = window.Shopify.routes || {};
  window.Shopify.routes.root = '/';
  window.Shopify.currency = { active: 'KRW', rate: '1370.37' };
  window.Shopify.country = 'KR';
  window.Shopify.locale = 'en';
  window.Shopify.shop = 'highseller-wellness.myshopify.com';
  window.Shopify.theme = {
    name: 'highseller/demo1-highseller-wellness',
    id: 209491067217,
    schema_name: 'Highseller',
    schema_version: '1.0.2',
    theme_store_id: null,
    role: 'main',
    handle: 'null',
    style: { id: null, handle: null }
  };
  window.Shopify.cdnHost = 'highseller-wellness.myshopify.com/cdn';
  window.shopUrl = window.location.origin;

  // Lightweight stubs for optional Shopify-hosted feature loaders. The
  // replicated homepage does not use 3D models or dynamic payment buttons.
  window.Shopify.loadFeatures = function (features, callback) {
    (features || []).forEach(function (feature) {
      if (feature && typeof feature.onLoad === 'function') feature.onLoad();
    });
    if (typeof callback === 'function') callback();
    return Promise.resolve();
  };
  window.Shopify.designMode = false;

  window.routes = {
    cart_add_url: '/cart/add',
    cart_change_url: '/cart/change',
    cart_update_url: '/cart/update',
    cart_url: '/cart',
    predictive_search_url: '/search/suggest',
    root_url: '/'
  };

  window.cartStrings = {
    error: 'There was an error while updating your cart. Please try again.',
    quantityError: 'You can only add [quantity] of this item to your cart.'
  };
  window.variantStrings = {
    addToCart: 'Add to Cart',
    soldOut: 'Sold Out',
    unavailable: 'Unavailable',
    unavailable_with_option: '[value] - Unavailable'
  };
  window.quickOrderListStrings = {
    min_error: 'This item has a minimum of [min]',
    max_error: 'This item has a maximum of [max]',
    step_error: 'You can only add this item in increments of [step]'
  };
  window.sliderStrings = {
    previousSlide: 'Previous slide',
    nextSlide: 'Next slide',
    firstSlide: 'This is the first slide',
    lastSlide: 'This is the last slide',
    goToSlide: 'Go to slide [index]'
  };
  window.theme = {
    moneyFormat: '₩{{amount_no_decimals}}',
    quickviewMore: 'View Full Details'
  };

  const calcVh = () => {
    document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
  };
  calcVh();
  window.addEventListener('load', calcVh);
  window.addEventListener('resize', calcVh);
})();
