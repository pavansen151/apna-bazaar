/* Apna Bazaar – core: storage, cart, wishlist, UI components, header, drawer, toasts. DEMO only. */
(function () {
  var D = window.AB_DATA, t = I18N.t;
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var byId = {}; D.PRODUCTS.forEach(function (p) { byId[p.id] = p; });
  var catById = {}; D.CATEGORIES.forEach(function (c) { catById[c.id] = c; });

  function hi() { return I18N.lang() === 'hi'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function pname(p) { return hi() ? p.name_hi : p.name_en; }
  function cname(c) { c = typeof c === 'string' ? catById[c] : c; return c ? (hi() ? c.name_hi : c.name_en) : ''; }
  function pct(v) { return Math.round((v.mrp - v.price) / v.mrp * 100); }
  function qs(k) { return new URLSearchParams(location.search).get(k); }
  function icons() { if (window.lucide) { try { lucide.createIcons(); } catch (e) {} } }
  function compact(n) { return n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n); }

  function allCoupons() { return D.COUPONS.concat(LS.get('ab_mycoupons', [])); }
  // ---------- Cart ----------
  var Cart = {
    items: function () { return LS.get('ab_cart', []).filter(function (i) { return byId[i.id] && byId[i.id].variants[i.vi]; }); },
    save: function (items) { LS.set('ab_cart', items); emit('cart'); },
    qty: function (id, vi) { var f = Cart.items().find(function (i) { return i.id === id && i.vi === vi; }); return f ? f.qty : 0; },
    add: function (id, vi, n) {
      var items = Cart.items(), f = items.find(function (i) { return i.id === id && i.vi === vi; });
      if (f) f.qty = Math.min(20, f.qty + (n || 1)); else items.push({ id: id, vi: vi, qty: n || 1 });
      Cart.save(items);
    },
    set: function (id, vi, q) {
      var items = Cart.items().map(function (i) { if (i.id === id && i.vi === vi) i.qty = Math.min(20, q); return i; }).filter(function (i) { return i.qty > 0; });
      Cart.save(items);
    },
    remove: function (id, vi) { Cart.save(Cart.items().filter(function (i) { return !(i.id === id && i.vi === vi); })); },
    clear: function () { Cart.save([]); },
    count: function () { return Cart.items().reduce(function (s, i) { return s + i.qty; }, 0); },
    totals: function () {
      var items = Cart.items(), mrp = 0, sub = 0;
      items.forEach(function (i) { var v = byId[i.id].variants[i.vi]; mrp += v.mrp * i.qty; sub += v.price * i.qty; });
      var code = LS.get('ab_coupon', null), coupon = code && allCoupons().find(function (c) { return c.code === code; }), cdisc = 0, couponOk = false, freeship = false;
      if (coupon && sub >= coupon.min && items.length) {
        couponOk = true;
        if (coupon.type === 'flat') cdisc = coupon.value;
        if (coupon.type === 'percent') cdisc = Math.min(coupon.max, Math.round(sub * coupon.value / 100));
        if (coupon.type === 'freeship') freeship = true;
      }
      var feeBase = D.STORE.smallOrderFee, fee = (sub >= D.STORE.freeDeliveryMin || freeship || !items.length) ? 0 : feeBase;
      var pay = Math.max(0, sub - cdisc + fee);
      return { items: items, mrp: mrp, sub: sub, productDisc: mrp - sub, coupon: coupon, couponOk: couponOk, couponDisc: cdisc, fee: fee, feeBase: feeBase,
        pay: pay, savings: (mrp - sub) + cdisc + (fee === 0 && items.length ? feeBase : 0), toFree: Math.max(0, D.STORE.freeDeliveryMin - sub) };
    }
  };

  var Wish = {
    all: function () { return LS.get('ab_wish', []).filter(function (id) { return byId[id]; }); },
    has: function (id) { return Wish.all().indexOf(id) > -1; },
    toggle: function (id) {
      var w = Wish.all(), i = w.indexOf(id);
      if (i > -1) { w.splice(i, 1); toast(t('wishlist_remove'), 'heart'); } else { w.unshift(id); toast(t('wishlist_add'), 'heart'); }
      LS.set('ab_wish', w); emit('wish');
    }
  };

  var Recent = {
    all: function () { return LS.get('ab_rv', []).filter(function (id) { return byId[id]; }); },
    push: function (id) { var r = Recent.all().filter(function (x) { return x !== id; }); r.unshift(id); LS.set('ab_rv', r.slice(0, 12)); }
  };

  var Points = {
    get: function () { return LS.get('ab_points', { balance: 250, history: [{ d: Date.now(), n: 250, en: 'Welcome bonus', hi: 'वेलकम बोनस' }] }); },
    add: function (n, en, h) { var p = Points.get(); p.balance += n; p.history.unshift({ d: Date.now(), n: n, en: en, hi: h }); LS.set('ab_points', p); return p; }
  };

  // ---------- events ----------
  var listeners = {};
  function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); }
  function emit(ev) { (listeners[ev] || []).forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); }

  // ---------- toast ----------
  function toast(msg, icon) {
    var box = document.getElementById('toasts'); if (!box) return;
    var el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = '<i data-lucide="' + (icon || 'check-circle-2') + '"></i><span>' + esc(msg) + '</span>';
    box.appendChild(el); icons();
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 350); }, 2600);
  }

  // ---------- components ----------
  function stars(r) {
    var s = ''; for (var i = 1; i <= 5; i++) s += '<i data-lucide="star" class="star ' + (r >= i - 0.25 ? 'on' : (r >= i - 0.75 ? 'half' : '')) + '"></i>';
    return '<span class="stars">' + s + '</span>';
  }
  function ctl(id, vi, big) {
    var q = Cart.qty(id, vi);
    if (!q) return '<button class="btn-add' + (big ? ' big' : '') + '" data-add="' + id + '" data-vi="' + vi + '"><span>' + t('add') + '</span><i data-lucide="plus"></i></button>';
    return '<div class="stepper' + (big ? ' big' : '') + '"><button data-dec="' + id + '" data-vi="' + vi + '" aria-label="-"><i data-lucide="minus"></i></button><span>' + q + '</span><button data-inc="' + id + '" data-vi="' + vi + '" aria-label="+"><i data-lucide="plus"></i></button></div>';
  }
  function card(p, opts) {
    opts = opts || {};
    var vi = 0, v = p.variants[vi], off = pct(v), wished = Wish.has(p.id);
    var sizes = p.variants.length > 1
      ? '<select class="pc-size" data-variant="' + p.id + '" aria-label="' + t('select_size') + '">' + p.variants.map(function (x, i) { return '<option value="' + i + '">' + esc(x.size) + '</option>'; }).join('') + '</select>'
      : '<div class="pc-size single">' + esc(v.size) + '</div>';
    var tag = p.tags.indexOf('bestseller') > -1 ? '<span class="pc-tag best">★ Bestseller</span>' : (p.tags.indexOf('combo') > -1 ? '<span class="pc-tag combo">Combo</span>' : '');
    return '<article class="pcard fade-up" data-pid="' + p.id + '" data-vi="0">' +
      '<a class="pc-img" href="./product.html?id=' + p.id + '" style="background:' + (catById[p.category] || {}).color + '">' +
        '<img src="' + p.image + '" alt="' + esc(pname(p)) + '" loading="lazy" width="320" height="320">' +
        (off > 0 ? '<span class="pc-off">' + off + '% ' + t('off') + '</span>' : '') + tag + '</a>' +
      '<button class="pc-wish' + (wished ? ' on' : '') + '" data-wish="' + p.id + '" aria-label="' + t('wishlist') + '"><i data-lucide="heart"></i></button>' +
      '<div class="pc-body">' +
        '<div class="pc-meta"><span class="pc-brand">' + esc(p.brand) + '</span><span class="pc-rate"><i data-lucide="star"></i>' + p.rating + ' <em>(' + compact(p.reviews) + ')</em></span></div>' +
        '<a class="pc-name" href="./product.html?id=' + p.id + '">' + esc(pname(p)) + '</a>' + sizes +
        '<div class="pc-foot"><div class="pc-price"><b data-price>' + fmt(v.price) + '</b><s data-mrp>' + fmt(v.mrp) + '</s></div>' +
        '<div class="pc-ctl" data-ctl="' + p.id + '">' + ctl(p.id, vi) + '</div></div>' +
        '<div class="pc-save" data-save>' + t('you_save') + ' ' + fmt(v.mrp - v.price) + '</div>' +
      '</div></article>';
  }
  function comboCard(p) {
    var v = p.variants[0], items = hi() ? p.items_hi : p.items_en;
    return '<article class="combo-card fade-up" data-pid="' + p.id + '" data-vi="0">' +
      '<a class="cc-img" href="./product.html?id=' + p.id + '"><img src="' + p.image + '" alt="' + esc(pname(p)) + '" loading="lazy"><span class="pc-off">' + pct(v) + '% ' + t('off') + '</span></a>' +
      '<div class="cc-body"><span class="pc-tag combo static">Combo</span><a class="cc-name" href="./product.html?id=' + p.id + '">' + esc(pname(p)) + '</a>' +
      '<ul class="cc-items">' + items.map(function (x) { return '<li><i data-lucide="check"></i>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="pc-foot"><div class="pc-price"><b>' + fmt(v.price) + '</b><s>' + fmt(v.mrp) + '</s></div><div class="pc-ctl" data-ctl="' + p.id + '">' + ctl(p.id, 0) + '</div></div>' +
      '<div class="pc-save">' + t('you_save') + ' ' + fmt(v.mrp - v.price) + '</div></div></article>';
  }
  function skeletons(n) { var s = ''; for (var i = 0; i < n; i++) s += '<div class="pcard skel"><div class="sk-img"></div><div class="sk-l w60"></div><div class="sk-l"></div><div class="sk-l w40"></div></div>'; return s; }
  var booted = {};
  function fill(el, html, key, n) {
    if (!el) return;
    if (!booted[key]) {
      booted[key] = true; el.innerHTML = skeletons(n || 4);
      setTimeout(function () { el.innerHTML = html; icons(); }, 320);
    } else { el.innerHTML = html; icons(); }
  }
  function empty(icon, title, sub, href, cta) {
    return '<div class="empty fade-up"><div class="empty-ic"><i data-lucide="' + icon + '"></i></div><h3>' + esc(title) + '</h3><p>' + esc(sub) + '</p>' +
      (href ? '<a class="btn btn-primary" href="' + href + '">' + esc(cta) + '</a>' : '') + '</div>';
  }

  // refresh every visible cart control on the page
  function refreshCtls() {
    document.querySelectorAll('[data-ctl]').forEach(function (el) {
      var art = el.closest('[data-pid]'), vi = art ? +art.getAttribute('data-vi') : 0;
      el.innerHTML = ctl(el.getAttribute('data-ctl'), vi, el.hasAttribute('data-big'));
    });
    document.querySelectorAll('[data-wish]').forEach(function (b) { b.classList.toggle('on', Wish.has(b.getAttribute('data-wish'))); });
    icons();
  }
  function badges() {
    var c = Cart.count(), tt = Cart.totals();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = c; el.classList.toggle('hide', !c); });
    document.querySelectorAll('[data-cart-total]').forEach(function (el) { el.textContent = c ? fmt(tt.pay) : t('cart'); });
    var bar = document.getElementById('cartBar');
    if (bar) {
      var hideOn = ['cart', 'checkout'].indexOf(document.body.dataset.page) > -1;
      bar.classList.toggle('show', c > 0 && !hideOn);
      bar.querySelector('[data-bar-count]').textContent = c + ' ' + t('items');
      bar.querySelector('[data-bar-total]').textContent = fmt(tt.pay);
    }
    var w = Wish.all().length;
    document.querySelectorAll('[data-wish-count]').forEach(function (el) { el.textContent = w; el.classList.toggle('hide', !w); });
  }
  function bump() {
    document.querySelectorAll('[data-cart-count], .cart-btn, #cartBar').forEach(function (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  }

  // ---------- cart drawer ----------
  function billRows(tt) {
    return '<div class="bill">' +
      '<div><span>' + t('mrp_total') + '</span><span>' + fmt(tt.mrp) + '</span></div>' +
      '<div class="green"><span>' + t('product_discount') + '</span><span>− ' + fmt(tt.productDisc) + '</span></div>' +
      (tt.couponOk && tt.couponDisc ? '<div class="green"><span>' + t('coupon_discount') + ' (' + tt.coupon.code + ')</span><span>− ' + fmt(tt.couponDisc) + '</span></div>' : '') +
      '<div><span>' + t('delivery_fee') + '</span><span>' + (tt.fee ? fmt(tt.fee) : '<s>' + fmt(tt.feeBase) + '</s> <b class="green">' + t('free') + '</b>') + '</span></div>' +
      '<div class="total"><span>' + t('to_pay') + '</span><span>' + fmt(tt.pay) + '</span></div>' +
      '<div class="saving-pill"><i data-lucide="badge-percent"></i>' + t('total_savings') + ' <b>' + fmt(tt.savings) + '</b></div></div>';
  }
  function lineItem(i, compactMode) {
    var p = byId[i.id], v = p.variants[i.vi];
    return '<div class="line fade-up" data-pid="' + p.id + '" data-vi="' + i.vi + '">' +
      '<a class="line-img" href="./product.html?id=' + p.id + '" style="background:' + (catById[p.category] || {}).color + '"><img src="' + p.image + '" alt=""></a>' +
      '<div class="line-info"><a href="./product.html?id=' + p.id + '" class="line-name">' + esc(pname(p)) + '</a><div class="line-size">' + esc(v.size) + '</div>' +
      '<div class="pc-price"><b>' + fmt(v.price * i.qty) + '</b><s>' + fmt(v.mrp * i.qty) + '</s></div>' +
      (compactMode ? '' : '<button class="link-btn danger" data-remove="' + p.id + '" data-vi="' + i.vi + '"><i data-lucide="trash-2"></i>' + t('remove') + '</button>') + '</div>' +
      '<div class="pc-ctl" data-ctl="' + p.id + '">' + ctl(p.id, i.vi) + '</div></div>';
  }
  function renderDrawer() {
    var body = document.getElementById('drawerBody'); if (!body) return;
    var tt = Cart.totals();
    document.getElementById('drawerCount').textContent = Cart.count() + ' ' + t('items');
    if (!tt.items.length) { body.innerHTML = empty('shopping-basket', t('cart_empty'), t('cart_empty_s'), './categories.html', t('start_shopping')); document.getElementById('drawerFoot').innerHTML = ''; icons(); return; }
    body.innerHTML = freeBar(tt) + tt.items.map(function (i) { return lineItem(i, false); }).join('') + billRows(tt);
    document.getElementById('drawerFoot').innerHTML = '<a class="btn btn-ghost" href="./cart.html">' + t('view_cart') + '</a><a class="btn btn-primary" href="./checkout.html">' + t('checkout') + ' · ' + fmt(tt.pay) + '<i data-lucide="arrow-right"></i></a>';
    icons();
  }
  function freeBar(tt) {
    var p = Math.min(100, tt.sub / D.STORE.freeDeliveryMin * 100);
    return '<div class="freebar"><div class="fb-text"><i data-lucide="bike"></i>' + (tt.toFree > 0 ? '<span>' + (hi() ? fmt(tt.toFree) + ' ' + t('add_for_free_delivery') : 'Add ' + fmt(tt.toFree) + ' ' + t('add_for_free_delivery')) + '</span>' : '<span>' + t('free_delivery_unlocked') + '</span>') + '</div><div class="fb-track"><i style="width:' + p + '%"></i></div></div>';
  }
  function openDrawer() { renderDrawer(); document.body.classList.add('drawer-open'); }
  function closeDrawer() { document.body.classList.remove('drawer-open'); }

  // ---------- header / nav ----------
  function renderCatNav() {
    var nav = document.getElementById('catNav'); if (!nav) return;
    var cur = qs('c');
    nav.innerHTML = D.CATEGORIES.map(function (c) {
      return '<a href="./category.html?c=' + c.id + '" class="' + (document.body.dataset.page === 'category' && cur === c.id ? 'active' : '') + '"><img src="' + c.image + '" alt="">' + esc(cname(c)) + '</a>';
    }).join('');
  }
  function renderUser() {
    var u = LS.get('ab_user', null);
    document.querySelectorAll('[data-user-name]').forEach(function (el) { el.textContent = u ? u.name.split(' ')[0] : t('login'); });
  }
  function setupSearch() {
    document.querySelectorAll('.search-form').forEach(function (form) {
      var input = form.querySelector('input'), box = form.querySelector('.suggest');
      if (document.body.dataset.page === 'search' && qs('q')) input.value = qs('q');
      input.addEventListener('input', function () {
        var q = input.value.trim(); if (!box) return;
        if (q.length < 2) { box.classList.remove('show'); return; }
        var res = searchProducts(q).slice(0, 6);
        box.innerHTML = res.length ? res.map(function (p) {
          return '<a href="./product.html?id=' + p.id + '"><img src="' + p.image + '" alt=""><span><b>' + esc(pname(p)) + '</b><em>' + esc(p.brand) + ' · ' + fmt(p.variants[0].price) + '</em></span></a>';
        }).join('') + '<a class="all" href="./search.html?q=' + encodeURIComponent(q) + '">' + t('see_all') + ' “' + esc(q) + '” <i data-lucide="arrow-right"></i></a>' : '<div class="none">' + t('no_results') + '</div>';
        box.classList.add('show'); icons();
      });
      input.addEventListener('blur', function () { setTimeout(function () { box && box.classList.remove('show'); }, 180); });
      form.addEventListener('submit', function (e) { if (!input.value.trim()) { e.preventDefault(); input.focus(); } });
    });
  }
  var SYN = { atta: ['आटा', 'flour', 'gehu', 'wheat'], rice: ['चावल', 'chawal', 'basmati'], dal: ['दाल', 'pulses', 'lentil', 'arhar'], 'mustard-oil': ['sarso', 'sarson', 'सरसों', 'oil', 'tel', 'तेल'],
    'refined-oil': ['oil', 'tel', 'तेल', 'refined'], spices: ['masala', 'मसाला', 'मसाले', 'spice', 'haldi', 'mirch'], sugar: ['cheeni', 'chini', 'चीनी', 'shakkar'], tea: ['chai', 'चाय', 'patti'],
    biscuits: ['biscuit', 'बिस्कुट', 'cookies'], household: ['cleaning', 'safai', 'सफ़ाई', 'detergent', 'soap'], combos: ['combo', 'कॉम्बो', 'offer'] };
  function searchProducts(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    var words = q.split(/\s+/);
    return D.PRODUCTS.map(function (p) {
      var c = catById[p.category], hay = [p.name_en, p.name_hi, p.brand, c.name_en, c.name_hi, p.tags.join(' '), (SYN[p.category] || []).join(' ')].join(' ').toLowerCase();
      var score = 0; words.forEach(function (w) { if (hay.indexOf(w) > -1) score += 1; if (p.name_en.toLowerCase().indexOf(w) > -1 || p.name_hi.indexOf(w) > -1) score += 1; });
      return { p: p, s: score === 0 ? 0 : score + p.rating / 10 };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.p; });
  }
  function setActiveNav() {
    var pg = document.body.dataset.page, map = { index: 'home', categories: 'categories', category: 'categories', search: 'search', cart: 'cart', account: 'account', orders: 'account', login: 'account', register: 'account', wishlist: 'account', lists: 'account', rewards: 'account', coupons: 'account', tracking: 'account' };
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === map[pg]); });
  }
  function langButtons() { document.querySelectorAll('[data-lang-label]').forEach(function (el) { el.textContent = hi() ? 'EN' : 'हिं'; }); }

  // ---------- delegated events ----------
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-add]'))) {
      e.preventDefault(); var id = b.getAttribute('data-add'), art = b.closest('[data-pid]'), vi = art ? +art.getAttribute('data-vi') : +b.getAttribute('data-vi');
      Cart.add(id, vi, 1); toast(t('added') + ' · ' + pname(byId[id]), 'shopping-bag'); bump(); return;
    }
    if ((b = e.target.closest('[data-inc]'))) { e.preventDefault(); var id2 = b.getAttribute('data-inc'), vi2 = +b.getAttribute('data-vi'); Cart.set(id2, vi2, Cart.qty(id2, vi2) + 1); bump(); return; }
    if ((b = e.target.closest('[data-dec]'))) { e.preventDefault(); var id3 = b.getAttribute('data-dec'), vi3 = +b.getAttribute('data-vi'); Cart.set(id3, vi3, Cart.qty(id3, vi3) - 1); return; }
    if ((b = e.target.closest('[data-remove]'))) { e.preventDefault(); Cart.remove(b.getAttribute('data-remove'), +b.getAttribute('data-vi')); toast(t('removed'), 'trash-2'); return; }
    if ((b = e.target.closest('[data-wish]'))) { e.preventDefault(); Wish.toggle(b.getAttribute('data-wish')); b.classList.add('pop'); setTimeout(function () { b.classList.remove('pop'); }, 400); return; }
    if ((b = e.target.closest('[data-open-cart]'))) { e.preventDefault(); openDrawer(); return; }
    if (e.target.closest('[data-close-drawer]')) { closeDrawer(); return; }
    if (e.target.closest('[data-toggle-lang]')) { I18N.set(hi() ? 'en' : 'hi'); rerender(); toast(hi() ? 'भाषा: हिंदी' : 'Language: English', 'languages'); return; }
    if ((b = e.target.closest('[data-copy]'))) {
      var code = b.getAttribute('data-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).catch(function () {}).then(function () { toast(t('copied') + ': ' + code, 'copy'); });
      b.classList.add('done'); setTimeout(function () { b.classList.remove('done'); }, 1200); return;
    }
  });
  document.addEventListener('change', function (e) {
    var s = e.target.closest('[data-variant]'); if (!s) return;
    var art = s.closest('[data-pid]'), p = byId[s.getAttribute('data-variant')], vi = +s.value, v = p.variants[vi];
    art.setAttribute('data-vi', vi);
    art.querySelector('[data-price]').textContent = fmt(v.price); art.querySelector('[data-mrp]').textContent = fmt(v.mrp);
    art.querySelector('[data-save]').textContent = t('you_save') + ' ' + fmt(v.mrp - v.price);
    var off = art.querySelector('.pc-off'); if (off) off.textContent = pct(v) + '% ' + t('off');
    refreshCtls();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  on('cart', function () { badges(); refreshCtls(); if (document.body.classList.contains('drawer-open')) renderDrawer(); });
  on('wish', function () { badges(); refreshCtls(); });

  function rerender() {
    I18N.apply(); langButtons(); renderCatNav(); renderUser(); badges();
    if (App.page && App.page.render) App.page.render();
    if (document.body.classList.contains('drawer-open')) renderDrawer();
    icons();
  }

  function boot() {
    I18N.apply(); langButtons(); renderCatNav(); renderUser(); setupSearch(); setActiveNav(); badges();
    if (App.page && App.page.init) App.page.init();
    if (App.page && App.page.render) App.page.render();
    var flash = sessionStorage.getItem('ab_flash'); if (flash) { sessionStorage.removeItem('ab_flash'); setTimeout(function () { toast(flash, 'party-popper'); }, 400); }
    icons();
    var hdr = document.querySelector('.site-header');
    window.addEventListener('scroll', function () { hdr && hdr.classList.toggle('scrolled', window.scrollY > 8); }, { passive: true });
  }

  var App = window.App = {
    D: D, LS: LS, byId: byId, catById: catById, Cart: Cart, Wish: Wish, Recent: Recent, Points: Points,
    t: t, hi: hi, esc: esc, fmt: fmt, pname: pname, cname: cname, pct: pct, qs: qs, icons: icons, compact: compact,
    stars: stars, ctl: ctl, card: card, comboCard: comboCard, skeletons: skeletons, fill: fill, empty: empty, lineItem: lineItem, billRows: billRows, freeBar: freeBar,
    allCoupons: allCoupons, toast: toast, on: on, emit: emit, searchProducts: searchProducts, openDrawer: openDrawer, closeDrawer: closeDrawer, refreshCtls: refreshCtls, bump: bump, page: null
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
