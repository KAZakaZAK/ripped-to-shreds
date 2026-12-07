/* Data layer. Everything the pages need from "the store" goes through here,
   so swapping products.json for the Shopify Storefront API later only
   touches getProducts() and the cart functions. */
(function () {
  var CART_KEY = 'rts-cart';
  var cache = null;

  function getProducts() {
    if (cache) return cache;
    cache = fetch('products.json', { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('products.json ' + r.status);
        return r.json();
      })
      .then(function (d) { return d.products || []; });
    return cache;
  }

  function readCart() {
    try {
      var v = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  function writeCart(ids) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(ids)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('rts:cart', { detail: ids }));
  }

  // Every piece is one of one, so a cart line is just a product id.
  var cart = {
    ids: readCart,
    has: function (id) { return readCart().indexOf(id) !== -1; },
    add: function (id) {
      var ids = readCart();
      if (ids.indexOf(id) === -1) { ids.push(id); writeCart(ids); }
    },
    remove: function (id) { writeCart(readCart().filter(function (x) { return x !== id; })); },
    toggle: function (id) { if (cart.has(id)) cart.remove(id); else cart.add(id); },
    clear: function () { writeCart([]); }
  };

  function money(n) { return '$' + Number(n).toFixed(0); }

  window.RTS = { getProducts: getProducts, cart: cart, money: money };
})();
