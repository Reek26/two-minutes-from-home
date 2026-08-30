/* Two Minutes from Home — demo funnel.
   Click-through only. No payments. No Gumroad. No Stripe. */

(function () {
  "use strict";

  var KEY = "tmh_order";
  var SHARE =
    "Two minutes from home. Temple, May 22, 2024. Short true story. $4.99.";

  var PRICES = {
    ebook: 4.99,
    bump: 7,
    printPlan: 19.99,
    printPlanDown: 16.99,
    printMemoir: 19.99,
    printMemoirDown: 16.99,
    ship: 5.99,
  };

  var FLAGS = ["ebook", "bump", "printPlan", "printPlanDown", "printMemoir", "printMemoirDown"];

  function params() {
    return new URLSearchParams(window.location.search);
  }

  function readStore() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch (e) {
      return {};
    }
  }

  function flag(v) {
    return v === true || v === 1 || v === "1" || v === "true";
  }

  function getOrder() {
    var o = readStore();
    var q = params();
    FLAGS.forEach(function (k) {
      if (q.has(k)) o[k] = flag(q.get(k));
    });
    o.demo = true;
    o.ebook = true;
    return o;
  }

  function saveOrder(partial) {
    var o = Object.assign({}, getOrder(), partial);
    o.demo = true;
    o.ebook = true;
    localStorage.setItem(KEY, JSON.stringify(o));
    return o;
  }

  function queryFrom(extra) {
    var o = Object.assign({}, getOrder(), extra || {});
    var p = new URLSearchParams();
    p.set("demo", "1");
    FLAGS.forEach(function (k) {
      if (o[k]) p.set(k, "1");
      else if (o[k] === false) p.set(k, "0");
    });
    return p.toString();
  }

  function go(page, extra) {
    saveOrder(extra || {});
    window.location.href = page + "?" + queryFrom(extra);
  }

  function money(n) {
    return "$" + Number(n).toFixed(2);
  }

  function printPlanPrice(o) {
    if (o.printPlanDown) return PRICES.printPlanDown;
    if (o.printPlan) return PRICES.printPlan;
    return 0;
  }

  function printMemoirPrice(o) {
    if (o.printMemoirDown) return PRICES.printMemoirDown;
    if (o.printMemoir) return PRICES.printMemoir;
    return 0;
  }

  function hasPrint(o) {
    return !!(o.printPlan || o.printPlanDown || o.printMemoir || o.printMemoirDown);
  }

  function shipCount(o) {
    var n = 0;
    if (o.printPlan || o.printPlanDown) n += 1;
    if (o.printMemoir || o.printMemoirDown) n += 1;
    return n;
  }

  function totalOf(o) {
    var t = PRICES.ebook;
    if (o.bump) t += PRICES.bump;
    t += printPlanPrice(o);
    t += printMemoirPrice(o);
    t += shipCount(o) * PRICES.ship;
    return t;
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function on(el, ev, fn) {
    if (el) el.addEventListener(ev, fn);
  }

  function initSales() {
    var bar = $("#buybar");
    var trigger = $("#hero-cta");
    if (!bar || !trigger) return;
    if (!("IntersectionObserver" in window)) {
      bar.classList.add("is-on");
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          bar.classList.toggle("is-on", !e.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    io.observe(trigger);
  }

  function initCheckout() {
    var bump = $("#bump");
    var totalEl = $("#order-total");
    var bumpLine = $("#bump-line");
    if (!bump) return;

    saveOrder({
      ebook: true,
      demo: true,
      printPlan: false,
      printPlanDown: false,
      printMemoir: false,
      printMemoirDown: false,
    });

    function sync() {
      var onBump = bump.checked;
      saveOrder({ ebook: true, bump: onBump });
      if (bumpLine) bumpLine.hidden = !onBump;
      if (totalEl) totalEl.textContent = money(PRICES.ebook + (onBump ? PRICES.bump : 0));
    }

    on(bump, "change", sync);
    var q = params();
    if (q.get("bump") === "1") bump.checked = true;
    sync();

    on($("#complete-order"), "click", function (e) {
      e.preventDefault();
      go("upsell-print-plan.html", { ebook: true, bump: bump.checked });
    });
  }

  function initPrintPlan() {
    on($("#accept-print-plan"), "click", function (e) {
      e.preventDefault();
      go("upsell-print-memoir.html", { printPlan: true, printPlanDown: false });
    });
    on($("#decline-print-plan"), "click", function (e) {
      e.preventDefault();
      go("downsell-print-plan.html", { printPlan: false, printPlanDown: false });
    });
  }

  function initDownsellPlan() {
    on($("#accept-downsell-plan"), "click", function (e) {
      e.preventDefault();
      go("upsell-print-memoir.html", { printPlan: false, printPlanDown: true });
    });
    on($("#decline-downsell-plan"), "click", function (e) {
      e.preventDefault();
      go("upsell-print-memoir.html", { printPlan: false, printPlanDown: false });
    });
  }

  function initPrintMemoir() {
    on($("#accept-print-memoir"), "click", function (e) {
      e.preventDefault();
      go("thanks.html", { printMemoir: true, printMemoirDown: false });
    });
    on($("#decline-print-memoir"), "click", function (e) {
      e.preventDefault();
      go("downsell-print-memoir.html", { printMemoir: false, printMemoirDown: false });
    });
  }

  function initDownsellMemoir() {
    on($("#accept-downsell-memoir"), "click", function (e) {
      e.preventDefault();
      go("thanks.html", { printMemoir: false, printMemoirDown: true });
    });
    on($("#decline-downsell-memoir"), "click", function (e) {
      e.preventDefault();
      go("thanks.html", { printMemoir: false, printMemoirDown: false });
    });
  }

  function addLine(box, name, price) {
    var div = document.createElement("div");
    div.className = "line";
    div.innerHTML = "<span></span><span></span>";
    div.children[0].textContent = name;
    div.children[1].textContent = money(price);
    box.appendChild(div);
  }

  function initThanks() {
    var box = $("#recap-lines");
    if (!box) return;
    var o = saveOrder({ ebook: true });

    box.innerHTML = "";
    addLine(box, "Two Minutes from Home — ebook", PRICES.ebook);
    if (o.bump) addLine(box, "72-Hour Tornado Plan — digital", PRICES.bump);
    if (o.printPlan) addLine(box, "72-Hour Tornado Plan — print", PRICES.printPlan);
    if (o.printPlanDown) addLine(box, "72-Hour Tornado Plan — print (today-only)", PRICES.printPlanDown);
    if (o.printMemoir) addLine(box, "Two Minutes from Home — print", PRICES.printMemoir);
    if (o.printMemoirDown) addLine(box, "Two Minutes from Home — print (today-only)", PRICES.printMemoirDown);
    var ships = shipCount(o);
    if (ships) addLine(box, "US Mail × " + ships, ships * PRICES.ship);

    var tot = document.createElement("div");
    tot.className = "total";
    tot.innerHTML = "<span>Total (demo, not charged)</span><span></span>";
    tot.children[1].textContent = money(totalOf(o));
    box.appendChild(tot);

    var lulu = $("#lulu-note");
    if (lulu) lulu.hidden = !hasPrint(o);

    var dl = $("#bump-download");
    if (dl) dl.hidden = !o.bump;

    var tips = $("#email-sequence");
    if (tips) tips.hidden = !!o.bump;

    var share = $("#share-line");
    if (share) share.value = SHARE;

    on($("#copy-share"), "click", function () {
      var btn = $("#copy-share");
      function done() {
        if (btn) btn.textContent = "Copied";
        setTimeout(function () {
          if (btn) btn.textContent = "Copy";
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(SHARE).then(done).catch(done);
      } else if (share) {
        share.select();
        try {
          document.execCommand("copy");
        } catch (e) {}
        done();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.getAttribute("data-page");
    if (page === "sales") initSales();
    if (page === "checkout") initCheckout();
    if (page === "print-plan") initPrintPlan();
    if (page === "downsell-plan") initDownsellPlan();
    if (page === "print-memoir") initPrintMemoir();
    if (page === "downsell-memoir") initDownsellMemoir();
    if (page === "thanks") initThanks();
  });

  window.TMH = {
    getOrder: getOrder,
    saveOrder: saveOrder,
    go: go,
    PRICES: PRICES,
  };
})();
