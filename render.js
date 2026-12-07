/* Renders product-driven pages from RTS.getProducts(). */
(function () {
  var RTS = window.RTS;
  if (!RTS) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function href(p) { return 'product.html?p=' + encodeURIComponent(p.id); }
  function sub(p) { return p.size + ' / ' + p.condition; }
  function media(p) {
    return p.image
      ? '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy">'
      : 'Photo';
  }

  function card(p) {
    var inCart = RTS.cart.has(p.id);
    return '<li class="pcard">' +
      '<a class="pc-head" href="' + href(p) + '"><h3 class="pc-title">' + esc(p.title) + '</h3><p class="pc-sub">' + esc(sub(p)) + '</p></a>' +
      '<a class="pc-media" href="' + href(p) + '" aria-label="View ' + esc(p.title) + '"><div class="cimg"><span class="ctag">' + esc(p.tag || '1 of 1') + '</span>' + media(p) + '</div></a>' +
      '<div class="pc-foot"><span class="disp pc-price">' + RTS.money(p.price) + '</span>' +
      '<button class="pc-add" type="button" data-id="' + esc(p.id) + '" aria-label="' + (inCart ? 'Remove ' : 'Add ') + esc(p.title) + (inCart ? ' from cart' : ' to cart') + '" aria-pressed="' + inCart + '">' +
      '<svg class="ic-plus" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M12 4v16M4 12h16"></path></svg>' +
      '<svg class="ic-check" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"></path></svg>' +
      '</button></div></li>';
  }

  function fillGrid(el, list, emptyMsg) {
    el.innerHTML = list.length ? list.map(card).join('') : '<li class="mono" style="grid-column:1/-1;padding:24px 0;">' + esc(emptyMsg) + '</li>';
  }

  function showError(el) {
    if (el) el.innerHTML = '<li class="mono" style="grid-column:1/-1;padding:24px 0;">Could not load products. If you opened this file directly, serve the folder instead (python3 -m http.server).</li>';
  }

  /* ---------- cart badge + add buttons (all pages) ---------- */
  function syncCartUi() {
    var n = RTS.cart.ids().length;
    document.querySelectorAll('.badge').forEach(function (b) { b.textContent = n; });
    document.querySelectorAll('a.ibtn[href="cart.html"]').forEach(function (a) {
      a.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items'));
    });
    document.querySelectorAll('.pc-add[data-id]').forEach(function (b) {
      var on = RTS.cart.has(b.getAttribute('data-id'));
      b.setAttribute('aria-pressed', String(on));
      var t = b.getAttribute('aria-label').replace(/^(Add|Remove) /, '').replace(/ (to|from) cart$/, '');
      b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + t + (on ? ' from cart' : ' to cart'));
    });
    document.querySelectorAll('[data-pdp-add]').forEach(function (b) {
      var on = RTS.cart.has(b.getAttribute('data-pdp-add'));
      b.textContent = on ? 'In your cart' : 'Add to cart';
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.pc-add[data-id]');
    if (b) { RTS.cart.toggle(b.getAttribute('data-id')); }
  });
  document.addEventListener('rts:cart', syncCartUi);
  window.addEventListener('storage', syncCartUi);
  syncCartUi();

  /* ---------- home ---------- */
  var home = document.querySelector('[data-grid="home"]');
  if (home) {
    RTS.getProducts().then(function (all) { fillGrid(home, all.slice(0, 8), 'Nothing on the racks yet.'); syncCartUi(); })
      .catch(function () { showError(home); });
  }

  /* ---------- shop ---------- */
  var shop = document.querySelector('[data-grid="shop"]');
  if (shop) {
    var form = document.querySelector('.fpanel');
    var sort = document.getElementById('sort');
    var count = document.querySelector('[data-count]');

    var bucket = function (s) {
      s = String(s).toUpperCase();
      if (s === 'XS' || s === 'S') return 'XS / S';
      if (s === 'M') return 'M';
      if (s === 'L') return 'L';
      if (s === 'XL' || s === 'XXL') return 'XL +';
      return null;
    };
    var checked = function (name) {
      return Array.prototype.map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (i) {
        return i.parentNode.textContent.trim().toLowerCase();
      });
    };

    RTS.getProducts().then(function (all) {
      function apply() {
        var cats = checked('cat'), sizes = checked('size'), conds = checked('cond');
        var list = all.filter(function (p) {
          if (cats.length && cats.indexOf(p.category.toLowerCase()) === -1) return false;
          if (conds.length && conds.indexOf(p.condition.toLowerCase()) === -1) return false;
          if (sizes.length) {
            var b = bucket(p.size);
            if (!b || sizes.indexOf(b.toLowerCase()) === -1) return false;
          }
          return true;
        });
        var s = sort && sort.value;
        if (s === 'Price: low to high') list.sort(function (a, b) { return a.price - b.price; });
        if (s === 'Price: high to low') list.sort(function (a, b) { return b.price - a.price; });
        fillGrid(shop, list, 'Nothing matches. Loosen the filters.');
        if (count) count.textContent = list.length + (list.length === 1 ? ' item' : ' items');
        syncCartUi();
      }
      form.addEventListener('submit', function (e) { e.preventDefault(); apply(); });
      form.addEventListener('change', apply);
      if (sort) sort.addEventListener('change', apply);
      apply();
    }).catch(function () { showError(shop); });
  }

  /* ---------- product page ---------- */
  var pdp = document.querySelector('[data-pdp]');
  if (pdp) {
    var id = new URLSearchParams(location.search).get('p');
    RTS.getProducts().then(function (all) {
      var p = all.filter(function (x) { return x.id === id; })[0] || all[0];
      if (!p) return;
      document.title = p.title + ' | Ripped to Shreds';
      var set = function (sel, v) { var el = document.querySelector(sel); if (el) el.textContent = v; };
      set('[data-pdp-crumb]', p.title);
      set('[data-pdp-name]', p.title);
      set('[data-pdp-price]', RTS.money(p.price));
      if (p.story) set('[data-pdp-story]', p.story);
      set('[data-pdp-condition]', p.condition);
      set('[data-pdp-era]', p.era || '[Decade]');
      set('[data-pdp-pit]', p.pitToPit ? p.pitToPit + ' in' : '00 in');
      set('[data-pdp-length]', p.length ? p.length + ' in' : '00 in');
      var sizes = document.querySelector('[data-pdp-sizes]');
      if (sizes) sizes.innerHTML = '<button class="size" type="button" aria-pressed="true">' + esc(p.size) + '</button>';
      var main = document.querySelector('[data-pdp-main]');
      if (main && p.image) main.innerHTML = '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '">';
      var add = document.querySelector('[data-pdp-add]');
      if (add) {
        add.setAttribute('data-pdp-add', p.id);
        add.addEventListener('click', function () {
          if (!RTS.cart.has(p.id)) RTS.cart.add(p.id);
          else location.href = 'cart.html';
        });
      }
      var more = document.querySelector('[data-grid="more"]');
      if (more) fillGrid(more, all.filter(function (x) { return x.id !== p.id; }).slice(0, 4), '');
      syncCartUi();
    }).catch(function () { var m = document.querySelector('[data-grid="more"]'); showError(m); });
  }

  /* ---------- cart page ---------- */
  var lines = document.querySelector('[data-cart-items]');
  if (lines) {
    RTS.getProducts().then(function (all) {
      function draw() {
        var ids = RTS.cart.ids();
        var items = ids.map(function (i) { return all.filter(function (p) { return p.id === i; })[0]; }).filter(Boolean);
        if (!items.length) { location.replace('cart-empty.html'); return; }
        lines.innerHTML = items.map(function (p) {
          return '<li class="line-item"><div class="ph" role="img" aria-label="' + esc(p.title) + ' photo placeholder">' + (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '">' : 'Image') + '</div>' +
            '<div class="line-meta"><span class="card-tag" style="align-self:flex-start;">' + esc(p.tag || '1 of 1') + '</span>' +
            '<h3><a href="' + href(p) + '">' + esc(p.title) + '</a></h3><span class="card-meta">' + esc(sub(p)) + '</span><span class="card-price">' + RTS.money(p.price) + '</span></div>' +
            '<div class="line-actions"><button class="btn btn--sm" type="button" data-remove="' + esc(p.id) + '">Remove</button></div></li>';
        }).join('');
        var total = items.reduce(function (s, p) { return s + p.price; }, 0);
        var set = function (k, v) { var el = document.querySelector('[data-sum="' + k + '"]'); if (el) el.textContent = v; };
        set('subtotal', RTS.money(total));
        set('shipping', 'At checkout');
        set('tax', 'At checkout');
        set('total', RTS.money(total));
      }
      lines.addEventListener('click', function (e) {
        var b = e.target.closest('[data-remove]');
        if (b) RTS.cart.remove(b.getAttribute('data-remove'));
      });
      document.addEventListener('rts:cart', draw);
      draw();
    }).catch(function () { lines.innerHTML = '<li class="mono">Could not load your cart. Serve the folder over http.</li>'; });
  }
})();
