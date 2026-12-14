/* رفوف — demo store behaviour: cart, filters, gallery, tabs, reveal. No dependencies. */
(function () {
  "use strict";

  var DATA = {
    headphones: { name: "سماعات بلوتوث لاسلكية مع عزل للضوضاء", price: 1290, img: "img/p-headphones.svg" },
    coffee: { name: "ماكينة قهوة إسبريسو ١٥ بار", price: 4300, img: "img/p-coffee.svg" },
    set: { name: "حزمة العناية بالبشرة — ٣ قطع", price: 999, img: "img/p-set.svg" },
    watch: { name: "ساعة ذكية رياضية بشاشة AMOLED", price: 2450, img: "img/p-watch.svg" },
    perfume: { name: "عطر شرقي فاخر ٥٠ مل", price: 890, img: "img/p-perfume.svg" },
    bag: { name: "شنطة كتف جلد طبيعي", price: 1850, img: "img/p-bag.svg" },
    shoe: { name: "حذاء رياضي خفيف للجري", price: 1150, img: "img/p-shoe.svg" },
    cream: { name: "كريم مرطب بزيت الأرغان ١٠٠ مل", price: 320, img: "img/p-cream.svg" },
    blocks: { name: "مكعبات خشبية تعليمية — ٤٠ قطعة", price: 450, img: "img/p-blocks.svg" },
    yoga: { name: "سجادة يوغا مانعة للانزلاق ٦ مم", price: 720, img: "img/p-yoga.svg" },
    book: { name: "رواية «باب الخروج» — طارق إمام", price: 180, img: "img/p-book.svg" },
    lamp: { name: "لمبة طاولة قماشية", price: 610, img: "img/p-lamp.svg" },
    glasses: { name: "نظارة شمسية بولارايزد", price: 780, img: "img/p-glasses.svg" },
    car: { name: "منظم صندوق السيارة القابل للطي", price: 540, img: "img/p-car.svg" },
    oil: { name: "زيت جوز هند عضوي بارد العصر", price: 240, img: "img/p-oil.svg" },
    pot: { name: "طقم أواني ستانلس ستيل ٥ قطع", price: 2250, img: "img/p-pot.svg" },
    herbs: { name: "شاي أعشاب مهدئ — ٢٠ كيس", price: 150, img: "img/p-herbs.svg" }
  };

  var CAT_NAME = {
    fashion: "أزياء", electronics: "إلكترونيات", beauty: "جمال وعطور", home: "منزل ومطبخ",
    sport: "رياضة", kids: "أطفال", car: "اكسسوارات سيارة", books: "كتب",
    natural: "طب طبيعي", offers: "عروض", bags: "شنط وأحذية"
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return n.toLocaleString("en-US") + " ج.م"; };

  /* ---------------- cart ---------------- */
  var KEY = "rofouf-cart";
  function readCart() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function writeCart(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }

  var cart = readCart();

  function cartCount() {
    var n = 0, k;
    for (k in cart) n += cart[k];
    return n;
  }
  function cartTotal() {
    var t = 0, k;
    for (k in cart) if (DATA[k]) t += DATA[k].price * cart[k];
    return t;
  }

  function paintBadge(pulse) {
    $$("[data-cart-count]").forEach(function (el) {
      el.textContent = cartCount();
      if (pulse) {
        el.classList.remove("pop");
        void el.offsetWidth;
        el.classList.add("pop");
      }
    });
  }

  function paintDrawer() {
    var box = $("[data-cart-items]");
    if (!box) return;
    var keys = Object.keys(cart).filter(function (k) { return DATA[k] && cart[k] > 0; });
    if (!keys.length) {
      box.innerHTML = '<p class="empty">السلة فاضية — ابدأ من <a href="index.html" style="color:var(--accent)">الأكثر مبيعًا</a>.</p>';
    } else {
      box.innerHTML = keys.map(function (k) {
        var p = DATA[k];
        return '<div class="ci">' +
          '<span class="im"><img src="' + p.img + '" alt=""></span>' +
          '<div style="flex:1"><div class="nm">' + p.name + '</div>' +
          '<div class="pr">' + cart[k] + ' × ' + money(p.price) + '</div></div>' +
          '<button class="rm" data-remove="' + k + '" aria-label="إزالة">إزالة</button>' +
          '</div>';
      }).join("");
    }
    var tot = $("[data-cart-total]");
    if (tot) tot.textContent = money(cartTotal());
  }

  function toast(msg) {
    var t = $("[data-toast]");
    if (!t) return;
    $("[data-toast-text]", t).textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function addToCart(slug, qty) {
    if (!DATA[slug]) return;
    cart[slug] = (cart[slug] || 0) + (qty || 1);
    writeCart(cart);
    paintBadge(true);
    paintDrawer();
    toast("تمت الإضافة إلى السلة");
  }

  document.addEventListener("click", function (e) {
    var add = e.target.closest("[data-add]");
    if (add) {
      e.preventDefault();
      var q = add.hasAttribute("data-qty-source") ? parseInt($("[data-qty-val]").textContent, 10) || 1 : 1;
      addToCart(add.getAttribute("data-add"), q);
      return;
    }
    if (e.target.closest("[data-open-cart]")) {
      document.body.classList.add("cart-open");
      var d = $(".drawer"); if (d) d.setAttribute("aria-hidden", "false");
      return;
    }
    if (e.target.closest("[data-close-cart]")) {
      document.body.classList.remove("cart-open");
      var d2 = $(".drawer"); if (d2) d2.setAttribute("aria-hidden", "true");
      return;
    }
    var rm = e.target.closest("[data-remove]");
    if (rm) {
      delete cart[rm.getAttribute("data-remove")];
      writeCart(cart); paintBadge(); paintDrawer();
      return;
    }
    if (e.target.closest("[data-checkout]")) {
      toast("نموذج تجريبي — لا يوجد دفع فعلي");
      return;
    }
    var wish = e.target.closest("[data-wish]");
    if (wish) {
      e.preventDefault();
      wish.style.color = "#C2410C";
      toast("أُضيف إلى المفضلة");
      return;
    }
  });

  /* ---------------- home filters ---------------- */
  var chips = $$("[data-filter]");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      var f = chip.getAttribute("data-filter");
      $$("[data-grid] .card").forEach(function (card) {
        var show = f === "all" || card.getAttribute("data-cat") === f;
        card.style.display = show ? "" : "none";
      });
    });
  });

  /* ---------------- product page: gallery, options, tabs, qty ---------------- */
  var mainImg = $("[data-main-img]");
  var shot = $("[data-main-shot]");
  $$(".thumb").forEach(function (th) {
    th.addEventListener("click", function () {
      $$(".thumb").forEach(function (o) { o.setAttribute("aria-current", "false"); });
      th.setAttribute("aria-current", "true");
      if (!mainImg) return;
      shot.classList.add("swapping");
      setTimeout(function () {
        mainImg.src = th.getAttribute("data-shot");
        shot.classList.remove("swapping");
      }, 120);
    });
  });

  $$("[data-color]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("[data-color]").forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      var l = $("[data-color-label]"); if (l) l.textContent = b.getAttribute("data-color");
    });
  });
  $$("[data-size]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("[data-size]").forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      var l = $("[data-size-label]"); if (l) l.textContent = b.getAttribute("data-size");
    });
  });
  var qv = $("[data-qty-val]");
  $$("[data-qty]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!qv) return;
      var v = (parseInt(qv.textContent, 10) || 1) + parseInt(b.getAttribute("data-qty"), 10);
      qv.textContent = Math.max(1, Math.min(20, v));
    });
  });

  $$("[data-tab]").forEach(function (t) {
    t.addEventListener("click", function () {
      $$("[data-tab]").forEach(function (o) { o.setAttribute("aria-selected", "false"); });
      t.setAttribute("aria-selected", "true");
      $$("[data-panel]").forEach(function (p) {
        p.hidden = p.getAttribute("data-panel") !== t.getAttribute("data-tab");
      });
    });
  });

  /* ---------------- category page ---------------- */
  var grid = $("[data-grid]");
  var isCatPage = !!$("[data-cat-title]");
  if (isCatPage && grid) {
    var params = new URLSearchParams(location.search);
    var cat = params.get("cat") || "";
    var q = (params.get("q") || "").trim();
    var title = $("[data-cat-title]");
    var sub = $("[data-cat-sub]");

    if (cat && CAT_NAME[cat]) {
      title.textContent = CAT_NAME[cat];
      document.title = CAT_NAME[cat] + " — رفوف";
    } else if (q) {
      title.textContent = 'نتائج البحث عن "' + q + '"';
    }

    function apply() {
      var shown = 0;
      $$(".card", grid).forEach(function (card) {
        var okCat = !cat || card.getAttribute("data-cat") === cat;
        var okQ = !q || card.getAttribute("data-name").indexOf(q) > -1;
        card.style.display = (okCat && okQ) ? "" : "none";
        if (okCat && okQ) shown++;
      });
      if (sub) sub.textContent = shown + " منتجًا معروضًا من أصل ٥٠ في المتجر الكامل";
      var empty = $("[data-empty]");
      if (empty) empty.hidden = shown > 0;
    }
    apply();

    var sort = $("[data-sort]");
    if (sort) {
      sort.addEventListener("change", function () {
        var cards = $$(".card", grid);
        cards.sort(function (a, b) {
          var pa = +a.getAttribute("data-price"), pb = +b.getAttribute("data-price");
          if (sort.value === "low") return pa - pb;
          if (sort.value === "high") return pb - pa;
          return 0;
        });
        cards.forEach(function (c) { grid.appendChild(c); });
      });
    }
  }

  /* ---------------- reveal on scroll ---------------- */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = $$(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  paintBadge();
  paintDrawer();
})();
