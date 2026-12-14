/* Apna Bazaar – page controllers (one per data-page). DEMO only – everything lives in localStorage. */
(function () {
  var A = window.App, D = A.D, t = A.t, fmt = A.fmt, esc = A.esc, LS = A.LS, byId = A.byId;
  var page = document.body.dataset.page;
  function $(s) { return document.querySelector(s); }
  function prods(tag) { return D.PRODUCTS.filter(function (p) { return p.tags.indexOf(tag) > -1; }); }
  function cards(list) { return list.map(function (p) { return A.card(p); }).join(''); }
  function recommendFor(ids, exclude, n) {
    var cats = {}; ids.forEach(function (id) { if (byId[id]) cats[byId[id].category] = 1; });
    var pool = D.PRODUCTS.filter(function (p) { return exclude.indexOf(p.id) < 0 && p.category !== 'combos'; });
    pool.sort(function (a, b) { return ((cats[b.category] ? 2 : 0) + (b.tags.indexOf('recommended') > -1 ? 1 : 0) + b.rating / 5) - ((cats[a.category] ? 2 : 0) + (a.tags.indexOf('recommended') > -1 ? 1 : 0) + a.rating / 5); });
    return pool.slice(0, n || 10);
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  var Pages = {};

  // ================= HOME =================
  Pages.index = {
    init: function () {
      // carousel
      var track = $('#heroTrack'), dots = $('#heroDots'), slides = track.children, i = 0, timer;
      dots.innerHTML = Array.prototype.map.call(slides, function (_, k) { return '<button aria-label="Slide ' + (k + 1) + '"' + (k ? '' : ' class="on"') + '></button>'; }).join('');
      function go(n) { i = (n + slides.length) % slides.length; track.style.transform = 'translateX(-' + i * 100 + '%)'; Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === i); }); }
      function auto() { clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 5000); }
      dots.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { go(Array.prototype.indexOf.call(dots.children, b)); auto(); } });
      $('#heroPrev').onclick = function () { go(i - 1); auto(); }; $('#heroNext').onclick = function () { go(i + 1); auto(); };
      var sx = null; track.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
      track.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); auto(); } sx = null; });
      auto();
      // deals countdown to midnight
      function tick() {
        var n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); var s = Math.floor((m - n) / 1000);
        var h = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
        $('#dealTimer').innerHTML = [h, mm, ss].map(function (x) { return '<b>' + String(x).padStart(2, '0') + '</b>'; }).join(':');
      }
      tick(); setInterval(tick, 1000);
    },
    render: function () {
      $('#homeCats').innerHTML = D.CATEGORIES.map(function (c, k) {
        return '<a class="cat-tile fade-up" style="--bg:' + c.color + ';animation-delay:' + k * 30 + 'ms" href="./category.html?c=' + c.id + '"><img src="' + c.image + '" alt="" loading="lazy"><span>' + esc(A.cname(c)) + '</span></a>';
      }).join('');
      A.fill($('#bestRail'), cards(prods('bestseller').filter(function (p) { return p.category !== 'combos'; })), 'best', 6);
      A.fill($('#dealRail'), cards(prods('deal').filter(function (p) { return p.category !== 'combos'; }).sort(function (a, b) { return A.pct(b.variants[0]) - A.pct(a.variants[0]); })), 'deal', 6);
      A.fill($('#comboRail'), prods('combo').map(A.comboCard).join(''), 'combo', 3);
      var rv = A.Recent.all();
      A.fill($('#recoRail'), cards(recommendFor(rv.concat(A.Cart.items().map(function (i) { return i.id; })), [], 10)), 'reco', 6);
      $('#rvRail').innerHTML = rv.length ? cards(rv.map(function (id) { return byId[id]; })) : '<div class="hint-box"><i data-lucide="history"></i>' + t('rv_empty') + '</div>';
    }
  };

  // ================= CATEGORIES =================
  Pages.categories = {
    render: function () {
      $('#catGrid').innerHTML = D.CATEGORIES.map(function (c, k) {
        var ps = D.PRODUCTS.filter(function (p) { return p.category === c.id; }), brands = Array.from(new Set(ps.map(function (p) { return p.brand; }))).slice(0, 3).join(' · ');
        var best = Math.max.apply(null, ps.map(function (p) { return A.pct(p.variants[0]); }));
        return '<a class="cat-card fade-up" style="--bg:' + c.color + ';animation-delay:' + k * 40 + 'ms" href="./category.html?c=' + c.id + '">' +
          '<div class="cc-txt"><h3>' + esc(A.cname(c)) + '</h3><p>' + esc(brands) + '</p><span class="chip-sm">' + ps.length + ' ' + t('products_found') + ' · ' + (A.hi() ? 'तक ' + best + '% छूट' : 'up to ' + best + '% off') + '</span></div>' +
          '<img src="' + c.image + '" alt="" loading="lazy"></a>';
      }).join('');
    }
  };

  // ================= CATEGORY (filters) =================
  var F = { brands: [], min: 0, max: 0, disc: 0, rate: 0, sort: 'rel' };
  Pages.category = {
    init: function () {
      var c = A.qs('c') || 'all';
      Pages.category.list = c === 'all' ? D.PRODUCTS.slice() : D.PRODUCTS.filter(function (p) { return p.category === c; });
      if (!Pages.category.list.length) Pages.category.list = D.PRODUCTS.slice();
      var prices = Pages.category.list.map(function (p) { return p.variants[0].price; });
      Pages.category.lo = Math.min.apply(null, prices); Pages.category.hi = Math.max.apply(null, prices);
      F.min = Pages.category.lo; F.max = Pages.category.hi;
      document.addEventListener('change', function (e) {
        if (e.target.matches('[data-f-brand]')) { var b = e.target.value; F.brands = e.target.checked ? F.brands.concat(b) : F.brands.filter(function (x) { return x !== b; }); Pages.category.grid(); }
        if (e.target.matches('[name=fdisc]')) { F.disc = +e.target.value; Pages.category.grid(); }
        if (e.target.matches('[name=frate]')) { F.rate = +e.target.value; Pages.category.grid(); }
        if (e.target.id === 'sortSel') { F.sort = e.target.value; Pages.category.grid(); }
      });
      document.addEventListener('input', function (e) {
        if (e.target.id === 'fMax') { F.max = +e.target.value; $('#fMaxVal').textContent = fmt(F.max); Pages.category.grid(); }
      });
      document.addEventListener('click', function (e) {
        if (e.target.closest('#filterOpen')) document.body.classList.add('filters-open');
        if (e.target.closest('[data-close-filters]')) document.body.classList.remove('filters-open');
        if (e.target.closest('#filterClear')) { F.brands = []; F.disc = 0; F.rate = 0; F.max = Pages.category.hi; Pages.category.render(); }
      });
    },
    render: function () {
      var c = A.qs('c'), cat = A.catById[c];
      $('#catTitle').textContent = cat ? A.cname(cat) : t('all_products');
      $('#crumbCat').textContent = cat ? A.cname(cat) : t('all_products');
      $('#catChips').innerHTML = '<a href="./category.html?c=all" class="chip' + (!cat ? ' on' : '') + '">' + t('all_products') + '</a>' + D.CATEGORIES.map(function (x) { return '<a href="./category.html?c=' + x.id + '" class="chip' + (x.id === c ? ' on' : '') + '">' + esc(A.cname(x)) + '</a>'; }).join('');
      var brands = Array.from(new Set(Pages.category.list.map(function (p) { return p.brand; }))).sort();
      var lo = Pages.category.lo, hi = Pages.category.hi;
      $('#filterBody').innerHTML =
        '<div class="fgroup"><h4>' + t('brand') + '</h4>' + brands.map(function (b) { return '<label class="check"><input type="checkbox" data-f-brand value="' + esc(b) + '"' + (F.brands.indexOf(b) > -1 ? ' checked' : '') + '><span></span>' + esc(b) + '</label>'; }).join('') + '</div>' +
        '<div class="fgroup"><h4>' + t('price_range') + '</h4><input type="range" id="fMax" min="' + lo + '" max="' + hi + '" step="1" value="' + F.max + '"><div class="range-vals"><span>' + fmt(lo) + '</span><span id="fMaxVal">' + fmt(F.max) + '</span></div></div>' +
        '<div class="fgroup"><h4>' + t('discount') + '</h4>' + [0, 10, 15, 20].map(function (d) { return '<label class="radio"><input type="radio" name="fdisc" value="' + d + '"' + (F.disc === d ? ' checked' : '') + '><span></span>' + (d ? d + '% +' : (A.hi() ? 'कोई भी' : 'Any')) + '</label>'; }).join('') + '</div>' +
        '<div class="fgroup"><h4>' + t('rating') + '</h4><label class="radio"><input type="radio" name="frate" value="0"' + (!F.rate ? ' checked' : '') + '><span></span>' + (A.hi() ? 'कोई भी' : 'Any') + '</label><label class="radio"><input type="radio" name="frate" value="4.5"' + (F.rate === 4.5 ? ' checked' : '') + '><span></span>4.5★ +</label><label class="radio"><input type="radio" name="frate" value="4"' + (F.rate === 4 ? ' checked' : '') + '><span></span>' + t('rating_4') + '</label></div>';
      $('#sortSel').innerHTML = [['rel', 'relevance'], ['low', 'price_low'], ['high', 'price_high'], ['disc', 'discount'], ['rate', 'rating']].map(function (o) { return '<option value="' + o[0] + '"' + (F.sort === o[0] ? ' selected' : '') + '>' + t(o[1]) + '</option>'; }).join('');
      Pages.category.grid();
    },
    grid: function () {
      var list = Pages.category.list.filter(function (p) {
        var v = p.variants[0];
        return (!F.brands.length || F.brands.indexOf(p.brand) > -1) && v.price <= F.max && A.pct(v) >= F.disc && p.rating >= F.rate;
      });
      var s = { low: function (a, b) { return a.variants[0].price - b.variants[0].price; }, high: function (a, b) { return b.variants[0].price - a.variants[0].price; },
        disc: function (a, b) { return A.pct(b.variants[0]) - A.pct(a.variants[0]); }, rate: function (a, b) { return b.rating - a.rating; } }[F.sort];
      if (s) list.sort(s);
      $('#resultCount').textContent = list.length + ' ' + t('products_found');
      $('#filterCount').textContent = (F.brands.length + (F.disc ? 1 : 0) + (F.rate ? 1 : 0) + (F.max < Pages.category.hi ? 1 : 0)) || '';
      $('#showResults').textContent = t('show_results') + ' (' + list.length + ')';
      A.fill($('#grid'), list.length ? cards(list) : A.empty('search-x', t('no_products'), '', null), 'catgrid', 8);
    }
  };

  // ================= PRODUCT =================
  var reviewNames = ['Sunita Meena', 'Rakesh Nagar', 'Pooja Sharma', 'Mahesh Gurjar', 'Anjali Jain', 'Vikram Singh Hada', 'Kavita Suman', 'Deepak Goyal', 'Neha Agarwal', 'Ramesh Mali'];
  var reviewTexts = [
    ['Fresh stock and delivered in 35 minutes. Price is lower than the local market.', 'ताज़ा माल, 35 मिनट में डिलीवरी। बाज़ार से सस्ता मिला।'],
    ['Quality is exactly as expected. Packing was neat and sealed.', 'क्वालिटी बिल्कुल वैसी ही है। पैकिंग साफ़ और सील थी।'],
    ['Ordering monthly ration is so easy now. COD option is very helpful.', 'अब महीने का राशन मँगाना बहुत आसान है। COD बहुत काम का है।'],
    ['Good value for money. Delivery boy was polite.', 'पैसे वसूल। डिलीवरी वाले भैया बहुत विनम्र थे।'],
    ['Genuine brand product, will order again.', 'असली ब्रांड का सामान, फिर से ऑर्डर करूँगा।']
  ];
  function seedReviews(p) {
    var h = hash(p.id), out = [];
    for (var k = 0; k < 3; k++) {
      var r = (h >> (k * 3)) % 10 < 7 ? 5 : 4, tx = reviewTexts[(h + k * 7) % reviewTexts.length];
      out.push({ name: reviewNames[(h + k * 3) % reviewNames.length], rating: r, en: tx[0], hi: tx[1], date: Date.now() - (k + 1) * 86400000 * ((h % 9) + 2), seed: true });
    }
    return out;
  }
  Pages.product = {
    init: function () {
      var id = A.qs('id'); Pages.product.p = byId[id] || D.PRODUCTS[0]; Pages.product.vi = 0; Pages.product.qty = 1; Pages.product.img = 0; Pages.product.myRating = 5;
      A.Recent.push(Pages.product.p.id);
      document.addEventListener('click', function (e) {
        var b, P = Pages.product;
        if ((b = e.target.closest('[data-pd-variant]'))) { P.vi = +b.getAttribute('data-pd-variant'); P.render(); }
        if ((b = e.target.closest('[data-thumb]'))) { P.img = +b.getAttribute('data-thumb'); P.render(); }
        if (e.target.closest('#pdQtyMinus')) { P.qty = Math.max(1, P.qty - 1); P.render(); }
        if (e.target.closest('#pdQtyPlus')) { P.qty = Math.min(20, P.qty + 1); P.render(); }
        if (e.target.closest('#pdAdd')) { A.Cart.add(P.p.id, P.vi, P.qty); A.toast(t('added') + ' · ' + A.pname(P.p) + ' × ' + P.qty, 'shopping-bag'); A.bump(); var btn = $('#pdAdd'); btn.classList.remove('bounce'); void btn.offsetWidth; btn.classList.add('bounce'); }
        if (e.target.closest('#pdBuy')) { A.Cart.add(P.p.id, P.vi, P.qty); location.href = './checkout.html'; }
        if ((b = e.target.closest('[data-rate]'))) { P.myRating = +b.getAttribute('data-rate'); document.querySelectorAll('[data-rate]').forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-rate') <= P.myRating); }); }
        if (e.target.closest('#pinCheck')) {
          var v = ($('#pinInput').value || '').trim(), out = $('#pinOut');
          if (/^3252\d\d$/.test(v)) out.innerHTML = '<span class="ok"><i data-lucide="check-circle-2"></i>' + (A.hi() ? 'बढ़िया! ' + v + ' पर मुफ़्त डिलीवरी – 30–45 मिनट (डेमो)' : 'Great! Free delivery to ' + v + ' in 30–45 min (demo)') + '</span>';
          else out.innerHTML = '<span class="bad"><i data-lucide="alert-circle"></i>' + (A.hi() ? 'अभी हम केवल बारां (5–6 किमी) में डिलीवर करते हैं (डेमो)' : 'We currently deliver only within 5–6 km of Baran (demo)') + '</span>';
          A.icons();
        }
      });
      document.addEventListener('submit', function (e) {
        if (e.target.id !== 'reviewForm') return; e.preventDefault();
        var name = $('#rvName').value.trim(), text = $('#rvText').value.trim();
        if (!name || !text) { A.toast(A.hi() ? 'नाम और समीक्षा लिखें' : 'Please add your name and review', 'alert-circle'); return; }
        var all = LS.get('ab_reviews', {}), P = Pages.product; (all[P.p.id] = all[P.p.id] || []).unshift({ name: name, rating: P.myRating, en: text, hi: text, date: Date.now() });
        LS.set('ab_reviews', all); A.toast(t('review_saved'), 'message-square'); P.renderReviews(); e.target.reset();
      });
      var u = LS.get('ab_user', null); if (u && $('#rvName')) $('#rvName').value = u.name;
      A.on('cart', function () { Pages.product.render(); });
    },
    render: function () {
      var P = Pages.product, p = P.p, v = p.variants[P.vi], cat = A.catById[p.category];
      document.title = A.pname(p) + ' – Apna Bazaar';
      $('#crumbCat').textContent = A.cname(cat); $('#crumbCat').href = './category.html?c=' + cat.id; $('#crumbName').textContent = A.pname(p);
      var gallery = Array.from(new Set([p.image, cat.image, './img/banner_fresh.webp']));
      if (P.img >= gallery.length) P.img = 0;
      var inCart = A.Cart.qty(p.id, P.vi);
      var items = p.items_en ? '<div class="pd-combo"><h4><i data-lucide="package"></i>' + t('in_combo') + '</h4><ul>' + (A.hi() ? p.items_hi : p.items_en).map(function (x) { return '<li><i data-lucide="check"></i>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '';
      $('#pd').innerHTML =
        '<div class="pd-gallery fade-up"><div class="pd-main" style="background:' + cat.color + '"><img src="' + gallery[P.img] + '" alt="' + esc(A.pname(p)) + '" class="' + (P.img === 2 ? 'cover' : '') + '">' +
          '<span class="pc-off big">' + A.pct(v) + '% ' + t('off') + '</span><button class="pc-wish big' + (A.Wish.has(p.id) ? ' on' : '') + '" data-wish="' + p.id + '" aria-label="wishlist"><i data-lucide="heart"></i></button></div>' +
          '<div class="pd-thumbs">' + gallery.map(function (g, k) { return '<button data-thumb="' + k + '" class="' + (k === P.img ? 'on' : '') + '" style="background:' + cat.color + '"><img src="' + g + '" alt=""></button>'; }).join('') + '</div></div>' +
        '<div class="pd-info fade-up" data-pid="' + p.id + '" data-vi="' + P.vi + '">' +
          '<a class="pd-brand" href="./search.html?q=' + encodeURIComponent(p.brand) + '">' + esc(p.brand) + ' <i data-lucide="chevron-right"></i></a>' +
          '<h1>' + esc(A.pname(p)) + '</h1>' +
          '<div class="pd-rating"><span class="rate-chip">' + p.rating + ' <i data-lucide="star"></i></span>' + A.stars(p.rating) + '<a href="#reviews">' + p.reviews.toLocaleString('en-IN') + ' ' + t('reviews_word') + '</a></div>' +
          '<div class="pd-price"><b>' + fmt(v.price * P.qty) + '</b><s>' + t('mrp') + ' ' + fmt(v.mrp * P.qty) + '</s><span class="off-chip">' + A.pct(v) + '% ' + t('off') + '</span></div>' +
          '<div class="pd-save"><i data-lucide="piggy-bank"></i>' + t('you_save') + ' <b>' + fmt((v.mrp - v.price) * P.qty) + '</b></div><div class="muted small">' + t('incl_taxes') + '</div>' +
          '<h4 class="pd-h">' + t('select_size') + '</h4><div class="variants">' + p.variants.map(function (x, k) {
            return '<button data-pd-variant="' + k + '" class="variant' + (k === P.vi ? ' on' : '') + '"><b>' + esc(x.size) + '</b><span>' + fmt(x.price) + ' <s>' + fmt(x.mrp) + '</s></span><em>' + A.pct(x) + '% ' + t('off') + '</em></button>';
          }).join('') + '</div>' + items +
          '<div class="pd-actions"><div class="qty"><button id="pdQtyMinus" aria-label="-"><i data-lucide="minus"></i></button><span>' + P.qty + '</span><button id="pdQtyPlus" aria-label="+"><i data-lucide="plus"></i></button></div>' +
          '<button class="btn btn-primary grow" id="pdAdd"><i data-lucide="shopping-bag"></i>' + t('add_to_cart') + (inCart ? ' <span class="in-cart">' + inCart + ' ' + (A.hi() ? 'कार्ट में' : 'in cart') + '</span>' : '') + '</button>' +
          '<button class="btn btn-accent" id="pdBuy"><i data-lucide="zap"></i>' + t('buy_now') + '</button></div>' +
          '<div class="pd-pin"><i data-lucide="map-pin"></i><input id="pinInput" inputmode="numeric" maxlength="6" placeholder="' + t('pincode') + ' (e.g. 325205)"><button class="link-btn" id="pinCheck">' + t('check') + '</button></div><div id="pinOut" class="pin-out"></div>' +
          '<div class="pd-usps"><div><i data-lucide="bike"></i>' + t('usp_free') + '<small>' + t('usp_free_s') + '</small></div><div><i data-lucide="wallet"></i>' + t('usp_pay') + '<small>' + t('usp_pay_s') + '</small></div><div><i data-lucide="shield-check"></i>' + t('usp_fresh') + '<small>' + t('usp_fresh_s') + '</small></div></div>' +
          '<div class="pd-details"><h4>' + t('highlights') + '</h4><p>' + esc(A.hi() ? p.desc_hi : p.desc_en) + '</p><dl><dt>' + t('brand') + '</dt><dd>' + esc(p.brand) + '</dd><dt>' + t('category') + '</dt><dd>' + esc(A.cname(cat)) + '</dd><dt>' + (A.hi() ? 'पैक साइज़' : 'Pack sizes') + '</dt><dd>' + p.variants.map(function (x) { return esc(x.size); }).join(', ') + '</dd></dl></div>' +
        '</div>';
      P.renderReviews();
      var reco = recommendFor([p.id], [p.id], 10);
      A.fill($('#reco'), cards(reco), 'reco', 5);
      A.icons();
    },
    renderReviews: function () {
      var p = Pages.product.p, mine = (LS.get('ab_reviews', {})[p.id] || []), all = mine.concat(seedReviews(p));
      var dist = [5, 4, 3, 2, 1].map(function (s) { var base = { 5: 0.64, 4: 0.22, 3: 0.08, 2: 0.03, 1: 0.03 }[s]; return Math.round(base * 100 * (s >= 4 ? p.rating / 4.6 : 4.6 / p.rating) * 0.97); });
      $('#reviewSummary').innerHTML = '<div class="rs-big"><b>' + p.rating + '</b>' + A.stars(p.rating) + '<span>' + (p.reviews + mine.length).toLocaleString('en-IN') + ' ' + t('reviews_word') + '</span></div><div class="rs-bars">' +
        [5, 4, 3, 2, 1].map(function (s, k) { return '<div><span>' + s + '★</span><i><em style="width:' + Math.min(100, dist[k]) + '%"></em></i></div>'; }).join('') + '</div>';
      $('#reviewList').innerHTML = all.map(function (r) {
        return '<div class="review fade-up"><div class="rv-head"><span class="avatar">' + esc(r.name.charAt(0)) + '</span><div><b>' + esc(r.name) + '</b><small>' + (r.seed ? '<i data-lucide="badge-check"></i>' + t('verified_buyer') + ' · ' : (A.hi() ? 'आपकी समीक्षा (डेमो) · ' : 'Your review (demo) · ')) + new Date(r.date).toLocaleDateString(A.hi() ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }) + '</small></div>' + A.stars(r.rating) + '</div><p>' + esc(A.hi() ? r.hi : r.en) + '</p></div>';
      }).join('');
      A.icons();
    }
  };

  // ================= SEARCH =================
  Pages.search = {
    render: function () {
      var q = (A.qs('q') || '').trim();
      $('#searchTitle').innerHTML = q ? t('results_for') + ' “<b>' + esc(q) + '</b>”' : t('search_title');
      var pops = A.hi() ? ['आटा', 'सरसों तेल', 'दाल', 'चाय', 'मसाला', 'बिस्कुट', 'चीनी', 'कॉम्बो'] : ['Atta', 'Mustard oil', 'Toor dal', 'Chai', 'Masala', 'Basmati', 'Parle-G', 'Combo'];
      $('#popular').innerHTML = pops.map(function (x) { return '<a class="chip" href="./search.html?q=' + encodeURIComponent(x) + '"><i data-lucide="trending-up"></i>' + esc(x) + '</a>'; }).join('');
      if (!q) { A.fill($('#grid'), cards(prods('bestseller').slice(0, 10)), 'sgrid', 8); $('#resultCount').textContent = t('best_sellers'); return; }
      var res = A.searchProducts(q);
      $('#resultCount').textContent = res.length + ' ' + t('products_found');
      A.fill($('#grid'), res.length ? cards(res) : A.empty('search-x', t('no_results'), '', './categories.html', t('categories')), 'sgrid', 8);
      var input = $('#pageSearch'); if (input && !input.value) input.value = q;
    }
  };

  // ================= CART =================
  Pages.cart = {
    init: function () {
      A.on('cart', Pages.cart.render);
      document.addEventListener('submit', function (e) { if (e.target.id === 'couponForm') { e.preventDefault(); Pages.cart.apply($('#couponInput').value); } });
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-apply]'); if (b) Pages.cart.apply(b.getAttribute('data-apply'));
        if (e.target.closest('#couponRemove')) { LS.set('ab_coupon', null); Pages.cart.render(); A.badges && A.badges(); A.emit('cart'); }
      });
    },
    apply: function (code) {
      code = (code || '').trim().toUpperCase(); var c = A.allCoupons().find(function (x) { return x.code === code; });
      if (!c) { A.toast(t('coupon_invalid'), 'x-circle'); return; }
      var tt = A.Cart.totals();
      if (tt.sub < c.min) { A.toast(t('coupon_min') + ' ' + fmt(c.min), 'alert-circle'); return; }
      LS.set('ab_coupon', c.code); A.toast(t('coupon_applied') + ': ' + c.code, 'badge-percent'); A.emit('cart');
    },
    render: function () {
      var tt = A.Cart.totals();
      $('#cartHead').innerHTML = t('my_cart') + ' <span>(' + A.Cart.count() + ' ' + t('items') + ')</span>';
      if (!tt.items.length) { $('#cartWrap').innerHTML = A.empty('shopping-basket', t('cart_empty'), t('cart_empty_s'), './categories.html', t('start_shopping')); A.icons(); return; }
      var cps = A.allCoupons();
      $('#cartWrap').innerHTML =
        '<div class="cart-main"><div class="card-box">' + A.freeBar(tt) + tt.items.map(function (i) { return A.lineItem(i, false); }).join('') + '</div>' +
        '<a class="link-btn" href="./categories.html"><i data-lucide="arrow-left"></i>' + t('continue_shopping') + '</a></div>' +
        '<aside class="cart-side"><div class="card-box"><h3><i data-lucide="ticket-percent"></i>' + t('apply_coupon') + ' <span class="demo-tag">' + t('demo') + '</span></h3>' +
          (tt.coupon ? '<div class="applied ' + (tt.couponOk ? '' : 'warn') + '"><i data-lucide="' + (tt.couponOk ? 'check-circle-2' : 'alert-circle') + '"></i><div><b>' + tt.coupon.code + '</b><small>' + (tt.couponOk ? (A.hi() ? tt.coupon.title_hi : tt.coupon.title_en) : t('coupon_min') + ' ' + fmt(tt.coupon.min)) + '</small></div><button class="link-btn danger" id="couponRemove">' + t('remove') + '</button></div>' : '') +
          '<form id="couponForm" class="coupon-form"><input id="couponInput" placeholder="' + t('coupon_ph') + '" autocomplete="off"><button class="btn btn-primary sm">' + t('apply') + '</button></form>' +
          '<div class="coupon-chips">' + cps.map(function (c) { return '<button class="cchip' + (tt.sub < c.min ? ' dim' : '') + '" data-apply="' + c.code + '"><b>' + c.code + '</b><small>' + esc(A.hi() ? c.title_hi : c.title_en) + '</small></button>'; }).join('') + '</div></div>' +
          '<div class="card-box"><h3><i data-lucide="receipt"></i>' + t('bill_summary') + '</h3>' + A.billRows(tt) + '<a class="btn btn-primary block" href="./checkout.html">' + t('proceed_checkout') + '<i data-lucide="arrow-right"></i></a><p class="muted small center">' + t('free_delivery_note') + '</p></div></aside>';
      A.icons();
    }
  };

  // ================= CHECKOUT =================
  Pages.checkout = {
    init: function () {
      var addr = LS.get('ab_address', null), u = LS.get('ab_user', null);
      if (addr) ['name', 'phone', 'house', 'area', 'landmark', 'pincode'].forEach(function (k) { var el = document.querySelector('[name=' + k + ']'); if (el && addr[k]) el.value = addr[k]; });
      else if (u) document.querySelector('[name=name]').value = u.name;
      Pages.checkout.day = 0; Pages.checkout.slot = 'express'; Pages.checkout.pay = 'upi';
      document.addEventListener('click', function (e) {
        var b;
        if ((b = e.target.closest('[data-day]'))) { Pages.checkout.day = +b.getAttribute('data-day'); if (Pages.checkout.day && Pages.checkout.slot === 'express') Pages.checkout.slot = 's1'; Pages.checkout.renderSlots(); }
        if ((b = e.target.closest('[data-slot]'))) { Pages.checkout.slot = b.getAttribute('data-slot'); Pages.checkout.renderSlots(); }
        if ((b = e.target.closest('[data-pay]'))) { Pages.checkout.pay = b.getAttribute('data-pay'); Pages.checkout.renderPay(); }
      });
      $('#checkoutForm').addEventListener('submit', function (e) { e.preventDefault(); Pages.checkout.place(); });
      A.on('cart', function () { Pages.checkout.renderSummary(); });
    },
    slots: function () {
      var s = [{ id: 's1', en: '9 – 11 AM', hi: 'सुबह 9 – 11' }, { id: 's2', en: '12 – 2 PM', hi: 'दोपहर 12 – 2' }, { id: 's3', en: '4 – 6 PM', hi: 'शाम 4 – 6' }, { id: 's4', en: '7 – 9 PM', hi: 'शाम 7 – 9' }];
      return Pages.checkout.day ? s : [{ id: 'express', en: t('express'), hi: t('express'), fast: true }].concat(s.slice(2));
    },
    renderSlots: function () {
      var C = Pages.checkout;
      $('#days').innerHTML = [t('today'), t('tomorrow')].map(function (d, k) { var dt = new Date(Date.now() + k * 86400000); return '<button type="button" data-day="' + k + '" class="day' + (C.day === k ? ' on' : '') + '"><b>' + d + '</b><small>' + dt.toLocaleDateString(A.hi() ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + '</small></button>'; }).join('');
      $('#slots').innerHTML = C.slots().map(function (s) { return '<button type="button" data-slot="' + s.id + '" class="slot' + (C.slot === s.id ? ' on' : '') + (s.fast ? ' fast' : '') + '">' + (s.fast ? '<i data-lucide="zap"></i>' : '<i data-lucide="clock"></i>') + esc(A.hi() ? s.hi : s.en) + '</button>'; }).join('');
      if (!C.slots().some(function (s) { return s.id === C.slot; })) { C.slot = C.slots()[0].id; C.renderSlots(); }
      A.icons();
    },
    renderPay: function () {
      var C = Pages.checkout;
      document.querySelectorAll('[data-pay]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-pay') === C.pay); });
      $('#payDetail').innerHTML = C.pay === 'upi'
        ? '<div class="upi-box"><div class="qr" aria-hidden="true">' + Array.from({ length: 49 }).map(function (_, k) { return '<i class="' + ((hash('apna' + k) % 3) ? 'f' : '') + '"></i>'; }).join('') + '<span>DEMO</span></div><div><b>apnabazaar@upi</b><p class="muted small">' + t('upi_demo_note') + '</p><div class="upi-apps"><span>GPay</span><span>PhonePe</span><span>Paytm</span><span>BHIM</span></div></div></div>'
        : '<div class="cod-box"><i data-lucide="banknote"></i><p>' + t('cod_note') + '</p></div>';
      A.icons();
    },
    renderSummary: function () {
      var tt = A.Cart.totals();
      if (!tt.items.length) { $('#summary').innerHTML = A.empty('shopping-basket', t('cart_empty'), t('cart_empty_s'), './categories.html', t('start_shopping')); $('#placeBtn').disabled = true; A.icons(); return; }
      $('#placeBtn').disabled = false;
      $('#summary').innerHTML = '<div class="sum-items">' + tt.items.map(function (i) { var p = byId[i.id], v = p.variants[i.vi]; return '<div class="sum-row"><img src="' + p.image + '" alt=""><span>' + esc(A.pname(p)) + '<small>' + esc(v.size) + ' × ' + i.qty + '</small></span><b>' + fmt(v.price * i.qty) + '</b></div>'; }).join('') + '</div>' + A.billRows(tt);
      $('#placeBtn').innerHTML = '<i data-lucide="lock"></i>' + t('place_order') + ' · ' + fmt(tt.pay);
      A.icons();
    },
    render: function () { Pages.checkout.renderSlots(); Pages.checkout.renderPay(); Pages.checkout.renderSummary(); },
    place: function () {
      var f = $('#checkoutForm'), get = function (k) { return (f.querySelector('[name=' + k + ']').value || '').trim(); };
      if (!get('name') || !get('phone') || !get('house') || !get('area')) { A.toast(t('fill_address'), 'alert-circle'); f.querySelector('[name=name]').focus(); return; }
      var tt = A.Cart.totals(); if (!tt.items.length) return;
      var addr = { name: get('name'), phone: get('phone'), house: get('house'), area: get('area'), landmark: get('landmark'), pincode: get('pincode') || D.STORE.pincode, city: 'Baran' };
      LS.set('ab_address', addr);
      var slot = Pages.checkout.slots().find(function (s) { return s.id === Pages.checkout.slot; });
      var order = { id: 'AB' + Date.now().toString(36).toUpperCase().slice(-7), created: Date.now(), adv: 0, payment: Pages.checkout.pay, address: addr,
        slot: { day: Pages.checkout.day, en: slot.en, hi: slot.hi }, coupon: tt.couponOk ? tt.coupon.code : null,
        items: tt.items.map(function (i) { var p = byId[i.id], v = p.variants[i.vi]; return { id: i.id, vi: i.vi, qty: i.qty, price: v.price, mrp: v.mrp, size: v.size }; }),
        totals: { mrp: tt.mrp, sub: tt.sub, couponDisc: tt.couponDisc, fee: tt.fee, pay: tt.pay, savings: tt.savings }, demo: true };
      var orders = LS.get('ab_orders', []); orders.unshift(order); LS.set('ab_orders', orders);
      var pts = Math.floor(tt.pay / 10); A.Points.add(pts, 'Demo order ' + order.id, 'डेमो ऑर्डर ' + order.id);
      LS.set('ab_coupon', null); A.Cart.clear();
      sessionStorage.setItem('ab_flash', t('demo_order_created'));
      location.href = './tracking.html?id=' + order.id;
    }
  };

  // ================= AUTH =================
  function authInit(isReg) {
    $('#authForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (this.querySelector('[name=dname]').value || '').trim();
      if (!name) { A.toast(t('enter_name'), 'alert-circle'); return; }
      if (isReg) { var p1 = this.querySelector('[name=pw]').value, p2 = this.querySelector('[name=pw2]').value; if (p1 !== p2) { A.toast(t('passwords_mismatch'), 'alert-circle'); return; } }
      // DEMO: only the display name is stored. Password fields are cleared and never saved anywhere.
      this.querySelectorAll('input[type=password]').forEach(function (i) { i.value = ''; });
      LS.set('ab_user', { name: name.slice(0, 40) });
      sessionStorage.setItem('ab_flash', t('logged_in') + ' · ' + t('hi_user') + ' ' + name.split(' ')[0]);
      location.href = './account.html';
    });
  }
  Pages.login = { init: function () { authInit(false); } };
  Pages.register = { init: function () { authInit(true); } };

  // ================= WISHLIST =================
  Pages.wishlist = {
    init: function () { A.on('wish', Pages.wishlist.render); },
    render: function () {
      var w = A.Wish.all();
      $('#wishCount').textContent = w.length + ' ' + t('items');
      $('#grid').innerHTML = w.length ? cards(w.map(function (id) { return byId[id]; })) : A.empty('heart', t('wishlist_empty'), t('wishlist_empty_s'), './index.html', t('start_shopping'));
      $('#grid').classList.toggle('is-empty', !w.length); A.icons();
    }
  };

  // ================= ACCOUNT =================
  Pages.account = {
    init: function () {
      document.addEventListener('click', function (e) {
        if (e.target.closest('#logoutBtn')) { LS.set('ab_user', null); A.toast(A.hi() ? 'लॉगआउट हो गया (डेमो)' : 'Logged out (demo)', 'log-out'); Pages.account.render(); document.querySelectorAll('[data-user-name]').forEach(function (el) { el.textContent = t('login'); }); }
        if (e.target.closest('#resetBtn')) { ['ab_cart', 'ab_wish', 'ab_rv', 'ab_reviews', 'ab_lists', 'ab_orders', 'ab_user', 'ab_coupon', 'ab_points', 'ab_address', 'ab_mycoupons'].forEach(function (k) { localStorage.removeItem(k); }); A.toast(t('reset_done'), 'rotate-ccw'); setTimeout(function () { location.reload(); }, 700); }
      });
    },
    render: function () {
      var u = LS.get('ab_user', null), addr = LS.get('ab_address', null), orders = LS.get('ab_orders', []), pts = A.Points.get();
      var links = [['orders', 'package', './orders.html', orders.length], ['wishlist', 'heart', './wishlist.html', A.Wish.all().length], ['lists', 'list-checks', './lists.html', (LS.get('ab_lists', null) || [1]).length],
        ['rewards', 'gem', './rewards.html', pts.balance], ['coupons', 'ticket-percent', './coupons.html', A.allCoupons().length], ['contact', 'headphones', './contact.html', '']];
      $('#acct').innerHTML =
        '<div class="acct-hero fade-up"><div class="avatar xl">' + (u ? esc(u.name.charAt(0).toUpperCase()) : '<i data-lucide="user"></i>') + '</div><div><h1>' + (u ? t('hi_user') + ', ' + esc(u.name) : t('hi_user') + ', ' + t('guest')) + '</h1>' +
          '<p>' + (u ? '<span class="demo-tag">' + t('demo') + '</span> ' + (A.hi() ? 'डेमो प्रोफ़ाइल – केवल नाम सेव है' : 'Demo profile – only your display name is saved') : t('login_prompt')) + '</p>' +
          (u ? '' : '<div class="row-btns"><a class="btn btn-primary sm" href="./login.html">' + t('login') + '</a><a class="btn btn-ghost sm" href="./register.html">' + t('register') + '</a></div>') + '</div>' +
          '<div class="acct-points"><i data-lucide="gem"></i><b>' + pts.balance + '</b><small>' + t('points') + '</small></div></div>' +
        '<div class="acct-grid">' + links.map(function (l, k) { return '<a class="acct-link fade-up" style="animation-delay:' + k * 40 + 'ms" href="' + l[2] + '"><i data-lucide="' + l[1] + '"></i><span>' + t(l[0]) + '</span>' + (l[3] !== '' ? '<em>' + l[3] + '</em>' : '') + '<i data-lucide="chevron-right" class="chev"></i></a>'; }).join('') + '</div>' +
        '<div class="two-col"><div class="card-box"><h3><i data-lucide="map-pin"></i>' + t('saved_address') + '</h3>' + (addr ? '<p><b>' + esc(addr.name) + '</b> · ' + esc(addr.phone) + '<br>' + esc(addr.house) + ', ' + esc(addr.area) + (addr.landmark ? ', ' + esc(addr.landmark) : '') + '<br>Baran, Rajasthan ' + esc(addr.pincode) + '</p>' : '<p class="muted">' + t('no_address') + '</p>') + '</div>' +
        '<div class="card-box"><h3><i data-lucide="settings"></i>' + t('language') + '</h3><div class="lang-switch"><button data-toggle-lang class="' + (A.hi() ? '' : 'on') + '">English</button><button data-toggle-lang class="' + (A.hi() ? 'on' : '') + '">हिंदी</button></div>' +
          '<div class="row-btns mt">' + (u ? '<button class="btn btn-ghost sm" id="logoutBtn"><i data-lucide="log-out"></i>' + t('logout') + '</button>' : '') + '<button class="btn btn-ghost sm danger" id="resetBtn"><i data-lucide="rotate-ccw"></i>' + t('reset_demo') + '</button></div></div></div>';
      A.icons();
    }
  };

  // ================= ORDERS =================
  function stepOf(o) { return Math.min(3, Math.floor((Date.now() - o.created) / 20000) + (o.adv || 0)); }
  var STEPS = ['st_confirmed', 'st_packed', 'st_out', 'st_delivered'];
  Pages.orders = {
    init: function () {
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-reorder]'); if (!b) return;
        var o = LS.get('ab_orders', []).find(function (x) { return x.id === b.getAttribute('data-reorder'); });
        o.items.forEach(function (i) { if (byId[i.id]) A.Cart.add(i.id, i.vi, i.qty); }); A.toast(A.hi() ? 'सामान कार्ट में डाल दिया' : 'Items added to cart', 'shopping-bag'); A.bump(); A.openDrawer();
      });
    },
    render: function () {
      var orders = LS.get('ab_orders', []);
      if (!orders.length) { $('#ordersList').innerHTML = A.empty('package', t('no_orders'), t('no_orders_s'), './index.html', t('start_shopping')); A.icons(); return; }
      $('#ordersList').innerHTML = orders.map(function (o) {
        var s = stepOf(o);
        return '<div class="order-card fade-up"><div class="oc-head"><div><b>' + t('order_id') + ': ' + o.id + '</b><small>' + t('placed_on') + ' ' + new Date(o.created).toLocaleString(A.hi() ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + '</small></div><span class="status s' + s + '">' + t(STEPS[s]) + '</span></div>' +
          '<div class="oc-imgs">' + o.items.slice(0, 5).map(function (i) { var p = byId[i.id]; return p ? '<img src="' + p.image + '" alt="" title="' + esc(A.pname(p)) + '">' : ''; }).join('') + (o.items.length > 5 ? '<span>+' + (o.items.length - 5) + '</span>' : '') + '</div>' +
          '<div class="oc-foot"><span>' + o.items.reduce(function (a, i) { return a + i.qty; }, 0) + ' ' + t('items') + ' · <b>' + fmt(o.totals.pay) + '</b> · ' + (o.payment === 'upi' ? 'UPI' : 'COD') + ' <span class="demo-tag">' + t('demo') + '</span></span>' +
          '<div class="row-btns"><button class="btn btn-ghost sm" data-reorder="' + o.id + '"><i data-lucide="rotate-cw"></i>' + t('reorder') + '</button><a class="btn btn-primary sm" href="./tracking.html?id=' + o.id + '"><i data-lucide="map"></i>' + t('track') + '</a></div></div></div>';
      }).join('');
      A.icons();
    }
  };

  // ================= TRACKING =================
  Pages.tracking = {
    init: function () {
      document.addEventListener('click', function (e) {
        if (!e.target.closest('#nextStep')) return;
        var orders = LS.get('ab_orders', []), o = orders.find(function (x) { return x.id === Pages.tracking.oid; }); if (!o) return;
        o.adv = (o.adv || 0) + 1; LS.set('ab_orders', orders); Pages.tracking.render();
      });
      setInterval(function () { Pages.tracking.render(true); }, 1000);
    },
    render: function (soft) {
      var orders = LS.get('ab_orders', []), id = A.qs('id'), o = id ? orders.find(function (x) { return x.id === id; }) : orders[0];
      if (!o) { if (!soft) { $('#track').innerHTML = A.empty('map', t('no_order_found'), t('no_orders_s'), './index.html', t('start_shopping')); A.icons(); } return; }
      Pages.tracking.oid = o.id;
      var s = stepOf(o), key = o.id + s + I18N.lang();
      var eta = Math.max(0, 35 - Math.floor((Date.now() - o.created) / 1000 / 60 * 6) - (o.adv || 0) * 10);
      if (soft && Pages.tracking.key === key) { var el = $('#etaVal'); if (el) el.textContent = s === 3 ? '✓' : Math.max(2, eta) + ' ' + t('minutes'); return; }
      Pages.tracking.key = key;
      var icons = ['check-circle-2', 'package-check', 'bike', 'home'];
      $('#track').innerHTML =
        '<div class="demo-banner"><i data-lucide="info"></i><div><b>' + t('demo_order_created') + '</b><span>' + t('tracking_demo') + '</span></div></div>' +
        '<div class="track-grid"><div class="card-box">' +
          '<div class="tr-head"><div><small>' + t('order_id') + '</small><b>' + o.id + '</b></div><div class="eta"><small>' + t('eta') + '</small><b id="etaVal">' + (s === 3 ? '✓' : Math.max(2, eta) + ' ' + t('minutes')) + '</b></div></div>' +
          '<div class="map-demo s' + s + '"><svg viewBox="0 0 400 180" preserveAspectRatio="none" aria-hidden="true"><path d="M30 150 C 110 150, 110 40, 200 60 S 300 140, 370 40" class="route"/><path d="M30 150 C 110 150, 110 40, 200 60 S 300 140, 370 40" class="route-done" pathLength="100" style="stroke-dashoffset:' + (100 - [5, 30, 70, 100][s]) + '"/></svg>' +
            '<span class="pin store"><i data-lucide="store"></i></span><span class="pin home"><i data-lucide="home"></i></span><span class="rider r' + s + '"><i data-lucide="bike"></i></span><span class="map-label">' + t('demo') + ' map · Baran</span></div>' +
          '<ol class="timeline">' + STEPS.map(function (k, i) { return '<li class="' + (i < s ? 'done' : (i === s ? 'now' : '')) + '" style="animation-delay:' + i * 120 + 'ms"><span class="dot"><i data-lucide="' + icons[i] + '"></i></span><div><b>' + t(k) + '</b><small>' + (i <= s ? new Date(o.created + Math.min(i, s) * 20000).toLocaleTimeString(A.hi() ? 'hi-IN' : 'en-IN', { hour: 'numeric', minute: '2-digit' }) : '—') + '</small></div></li>'; }).join('') + '</ol>' +
          (s < 3 ? '<button class="btn btn-ghost sm" id="nextStep"><i data-lucide="fast-forward"></i>' + t('simulate_next') + '</button>' : '<div class="delivered-msg"><i data-lucide="party-popper"></i>' + (A.hi() ? 'डिलीवर हो गया! (डेमो)' : 'Delivered! (demo)') + '</div>') +
        '</div><div class="card-box"><h3><i data-lucide="user-round"></i>' + t('rider') + '</h3><div class="rider-card"><span class="avatar">R</span><div><b>Ravi Meena</b><small>' + (A.hi() ? 'स्कूटर · RJ28 XX 0000 (डेमो)' : 'Scooter · RJ28 XX 0000 (demo)') + '</small></div><span class="ghost-ic"><i data-lucide="phone"></i></span></div>' +
          '<h3 class="mt"><i data-lucide="map-pin"></i>' + t('delivery_address') + '</h3><p class="muted">' + esc(o.address.name) + ', ' + esc(o.address.house) + ', ' + esc(o.address.area) + ', Baran ' + esc(o.address.pincode) + '</p>' +
          '<p class="muted small"><i data-lucide="clock"></i> ' + (o.slot.day ? t('tomorrow') : t('today')) + ' · ' + esc(A.hi() ? o.slot.hi : o.slot.en) + ' · ' + t('payment') + ': ' + (o.payment === 'upi' ? 'UPI' : 'COD') + '</p>' +
          '<div class="sum-items">' + o.items.map(function (i) { var p = byId[i.id]; return p ? '<div class="sum-row"><img src="' + p.image + '" alt=""><span>' + esc(A.pname(p)) + '<small>' + esc(i.size) + ' × ' + i.qty + '</small></span><b>' + fmt(i.price * i.qty) + '</b></div>' : ''; }).join('') + '</div>' +
          '<div class="bill"><div class="total"><span>' + t('to_pay') + '</span><span>' + fmt(o.totals.pay) + '</span></div><div class="saving-pill"><i data-lucide="badge-percent"></i>' + t('total_savings') + ' <b>' + fmt(o.totals.savings) + '</b></div></div>' +
          '<a class="btn btn-ghost block mt" href="./orders.html">' + t('orders') + '</a></div></div>';
      A.icons();
    }
  };

  // ================= LISTS =================
  function lists() {
    var l = LS.get('ab_lists', null);
    if (!l) { l = [{ id: 'l1', name: 'Monthly Ration · महीने का राशन', items: [{ id: 'aashirvaad-atta', vi: 2, qty: 1 }, { id: 'fortune-kachi-ghani', vi: 0, qty: 2 }, { id: 'tata-toor-dal', vi: 1, qty: 1 }, { id: 'madhur-sugar', vi: 1, qty: 1 }, { id: 'tata-tea-premium', vi: 1, qty: 1 }, { id: 'mdh-haldi', vi: 1, qty: 1 }] }]; LS.set('ab_lists', l); }
    return l;
  }
  Pages.lists = {
    init: function () {
      document.addEventListener('submit', function (e) {
        if (e.target.id !== 'newListForm') return; e.preventDefault();
        var n = $('#newListName').value.trim(); if (!n) return;
        var l = lists(); l.unshift({ id: 'l' + Date.now(), name: n, items: [] }); LS.set('ab_lists', l); $('#newListName').value = ''; A.toast(t('list_created'), 'list-plus'); Pages.lists.render();
      });
      document.addEventListener('click', function (e) {
        var b, l = lists();
        function L(id) { return l.find(function (x) { return x.id === id; }); }
        if ((b = e.target.closest('[data-list-add]'))) { var list = L(b.getAttribute('data-list-add')), pid = b.getAttribute('data-pid-add'); var ex = list.items.find(function (i) { return i.id === pid; }); if (ex) ex.qty++; else list.items.push({ id: pid, vi: 0, qty: 1 }); LS.set('ab_lists', l); A.toast(t('item_added_list'), 'list-plus'); Pages.lists.render(); }
        if ((b = e.target.closest('[data-li-inc]')) || (b = e.target.closest('[data-li-dec]'))) {
          var parts = (b.getAttribute('data-li-inc') || b.getAttribute('data-li-dec')).split('|'), lst = L(parts[0]), it = lst.items[+parts[1]];
          it.qty += b.hasAttribute('data-li-inc') ? 1 : -1; if (it.qty <= 0) lst.items.splice(+parts[1], 1); LS.set('ab_lists', l); Pages.lists.render();
        }
        if ((b = e.target.closest('[data-list-cart]'))) { var lc = L(b.getAttribute('data-list-cart')); lc.items.forEach(function (i) { A.Cart.add(i.id, i.vi, i.qty); }); A.toast(t('list_added') + ' · ' + lc.items.length + ' ' + t('items'), 'shopping-cart'); A.bump(); A.openDrawer(); }
        if ((b = e.target.closest('[data-list-del]'))) { LS.set('ab_lists', l.filter(function (x) { return x.id !== b.getAttribute('data-list-del'); })); Pages.lists.render(); }
      });
      document.addEventListener('change', function (e) {
        var s = e.target.closest('[data-li-size]'); if (!s) return;
        var parts = s.getAttribute('data-li-size').split('|'), l = lists(), lst = l.find(function (x) { return x.id === parts[0]; }); lst.items[+parts[1]].vi = +s.value; LS.set('ab_lists', l); Pages.lists.render();
      });
      document.addEventListener('input', function (e) {
        var inp = e.target.closest('[data-list-search]'); if (!inp) return;
        var box = inp.parentNode.querySelector('.suggest'), q = inp.value.trim(), lid = inp.getAttribute('data-list-search');
        if (q.length < 2) { box.classList.remove('show'); return; }
        var res = A.searchProducts(q).slice(0, 6);
        box.innerHTML = res.map(function (p) { return '<button type="button" data-list-add="' + lid + '" data-pid-add="' + p.id + '"><img src="' + p.image + '" alt=""><span><b>' + esc(A.pname(p)) + '</b><em>' + esc(p.brand) + '</em></span><i data-lucide="plus"></i></button>'; }).join('') || '<div class="none">' + t('no_results') + '</div>';
        box.classList.add('show'); A.icons();
      });
    },
    render: function () {
      var l = lists();
      $('#listsWrap').innerHTML = l.map(function (list) {
        var total = list.items.reduce(function (s, i) { var p = byId[i.id]; return p ? s + p.variants[i.vi].price * i.qty : s; }, 0);
        return '<section class="card-box list-card fade-up"><div class="lc-head"><div><h3><i data-lucide="clipboard-list"></i>' + esc(list.name) + '</h3><small>' + list.items.length + ' ' + t('items') + ' · ' + fmt(total) + '</small></div>' +
          '<button class="icon-btn danger" data-list-del="' + list.id + '" aria-label="' + t('delete_list') + '"><i data-lucide="trash-2"></i></button></div>' +
          '<div class="list-search"><i data-lucide="search"></i><input data-list-search="' + list.id + '" placeholder="' + t('add_item_ph') + '" autocomplete="off"><div class="suggest"></div></div>' +
          (list.items.length ? '<div class="li-rows">' + list.items.map(function (i, k) {
            var p = byId[i.id]; if (!p) return ''; var v = p.variants[i.vi];
            return '<div class="li-row"><img src="' + p.image + '" alt=""><div class="li-info"><b>' + esc(A.pname(p)) + '</b>' + (p.variants.length > 1 ? '<select data-li-size="' + list.id + '|' + k + '">' + p.variants.map(function (x, j) { return '<option value="' + j + '"' + (j === i.vi ? ' selected' : '') + '>' + esc(x.size) + ' · ' + fmt(x.price) + '</option>'; }).join('') + '</select>' : '<small>' + esc(v.size) + ' · ' + fmt(v.price) + '</small>') + '</div>' +
              '<div class="stepper sm"><button data-li-dec="' + list.id + '|' + k + '"><i data-lucide="minus"></i></button><span>' + i.qty + '</span><button data-li-inc="' + list.id + '|' + k + '"><i data-lucide="plus"></i></button></div></div>';
          }).join('') + '</div>' : '<p class="muted">' + t('list_empty') + '</p>') +
          (list.items.length ? '<button class="btn btn-primary block" data-list-cart="' + list.id + '"><i data-lucide="shopping-cart"></i>' + t('add_list_to_cart') + ' · ' + fmt(total) + '</button>' : '') + '</section>';
      }).join('');
      A.icons();
    }
  };

  // ================= REWARDS =================
  Pages.rewards = {
    init: function () {
      document.addEventListener('click', function (e) {
        if (!e.target.closest('#redeemBtn')) return;
        var p = A.Points.get(); if (p.balance < 100) { A.toast(t('not_enough_points'), 'alert-circle'); return; }
        A.Points.add(-100, 'Redeemed for ₹10 coupon', '₹10 कूपन के लिए भुनाए');
        var code = 'PTS10' + Math.random().toString(36).slice(2, 5).toUpperCase(), mine = LS.get('ab_mycoupons', []);
        mine.push({ code: code, type: 'flat', value: 10, min: 0, title_en: '₹10 off – rewards coupon', title_hi: '₹10 की छूट – रिवॉर्ड कूपन' }); LS.set('ab_mycoupons', mine);
        A.toast((A.hi() ? 'कूपन बना: ' : 'Coupon created: ') + code, 'gift'); Pages.rewards.render();
      });
    },
    render: function () {
      var p = A.Points.get(), b = p.balance, tier = b >= 1500 ? ['Platinum', 'प्लैटिनम', 1500, 1500] : b >= 500 ? ['Gold', 'गोल्ड', 500, 1500] : ['Silver', 'सिल्वर', 0, 500];
      var prog = tier[3] === tier[2] ? 100 : Math.round((b - tier[2]) / (tier[3] - tier[2]) * 100), mine = LS.get('ab_mycoupons', []);
      $('#rewards').innerHTML =
        '<div class="reward-hero fade-up"><div><small>' + t('your_points') + ' <span class="demo-tag light">' + t('demo') + '</span></small><b class="count">' + b + '</b><span>' + t('tier') + ': <b>' + (A.hi() ? tier[1] : tier[0]) + '</b></span>' +
          '<div class="tier-bar"><i style="width:' + prog + '%"></i></div><small>' + (tier[0] === 'Platinum' ? (A.hi() ? 'सबसे ऊँचा स्तर!' : 'Top tier unlocked!') : (tier[3] - b) + ' ' + (A.hi() ? 'पॉइंट और अगले स्तर तक' : 'points to next tier')) + '</small></div>' +
          '<div class="reward-cta"><i data-lucide="gift"></i><p>' + t('redeem_100') + '</p><button class="btn btn-accent" id="redeemBtn">' + t('redeem') + '</button></div></div>' +
        '<div class="two-col"><div class="card-box"><h3><i data-lucide="sparkles"></i>' + t('how_earn') + '</h3><ul class="earn">' +
          [['shopping-bag', A.hi() ? 'हर ₹10 खर्च पर 1 पॉइंट' : '1 point for every ₹10 spent'], ['user-plus', A.hi() ? 'रजिस्टर करने पर 250 पॉइंट' : '250 points welcome bonus'], ['message-square', A.hi() ? 'समीक्षा लिखें, 10 पॉइंट (जल्द)' : 'Write a review, earn 10 (coming soon)'], ['users', A.hi() ? 'दोस्त को बुलाएँ, 100 पॉइंट (जल्द)' : 'Refer a friend, earn 100 (coming soon)']].map(function (x) { return '<li><i data-lucide="' + x[0] + '"></i>' + x[1] + '</li>'; }).join('') + '</ul>' +
          (mine.length ? '<h3 class="mt"><i data-lucide="ticket"></i>' + (A.hi() ? 'आपके रिवॉर्ड कूपन' : 'Your reward coupons') + '</h3>' + mine.map(function (c) { return '<div class="mini-coupon"><b>' + c.code + '</b><button class="link-btn" data-copy="' + c.code + '"><i data-lucide="copy"></i>' + t('copy') + '</button></div>'; }).join('') : '') + '</div>' +
          '<div class="card-box"><h3><i data-lucide="history"></i>' + t('points_history') + '</h3><div class="ph">' + p.history.slice(0, 12).map(function (h) { return '<div><span>' + esc(A.hi() ? h.hi : h.en) + '<small>' + new Date(h.d).toLocaleDateString(A.hi() ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }) + '</small></span><b class="' + (h.n < 0 ? 'neg' : 'pos') + '">' + (h.n > 0 ? '+' : '') + h.n + '</b></div>'; }).join('') + '</div></div></div>';
      A.icons();
    }
  };

  // ================= COUPONS =================
  Pages.coupons = {
    render: function () {
      var icons = { flat: 'indian-rupee', percent: 'percent', freeship: 'bike' };
      $('#couponGrid').innerHTML = A.allCoupons().map(function (c, k) {
        return '<div class="coupon fade-up" style="animation-delay:' + k * 50 + 'ms"><div class="cp-left"><i data-lucide="' + icons[c.type] + '"></i><b>' + (c.type === 'percent' ? c.value + '%' : c.type === 'freeship' ? (A.hi() ? 'मुफ़्त' : 'FREE') : '₹' + c.value) + '</b><small>' + (c.type === 'freeship' ? (A.hi() ? 'डिलीवरी' : 'delivery') : t('off')) + '</small></div>' +
          '<div class="cp-right"><h3>' + esc(A.hi() ? c.title_hi : c.title_en) + '</h3><small>' + t('min_order') + ': ' + (c.min ? fmt(c.min) : (A.hi() ? 'कोई नहीं' : 'none')) + ' · <span class="demo-tag">' + t('demo') + '</span></small>' +
          '<div class="cp-code"><span>' + c.code + '</span><button class="btn btn-ghost sm" data-copy="' + c.code + '"><i data-lucide="copy"></i>' + t('copy') + '</button></div></div></div>';
      }).join('');
      A.icons();
    }
  };

  // ================= CONTACT =================
  Pages.contact = {
    init: function () {
      $('#contactForm').addEventListener('submit', function (e) { e.preventDefault(); A.toast(t('message_sent'), 'send'); this.reset(); });
      document.querySelectorAll('.faq details').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) document.querySelectorAll('.faq details').forEach(function (o) { if (o !== d) o.open = false; }); }); });
    }
  };

  A.page = Pages[page] || null;
})();
