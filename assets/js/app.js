/* CHQ 时间轴复盘 · app.js（内部版 / 公开版共用，差异只在 data.js） */
(function () {
  "use strict";

  var KEY = "chq_timeline_pub_ok";
  var LS_LANG = "chq_timeline_lang";
  var LS_THEME = "chq_timeline_theme";

  /* ---------- 登录门 ---------- */
  var auth = false;
  try { auth = sessionStorage.getItem(KEY) === "1" || localStorage.getItem(KEY) === "1"; } catch (e) {}
  if (!auth) {
    location.replace("login.html");
    return;
  }

  var T = window.TIMELINE || { nodes: [], judge: {} };
  var I = window.I18N;
  var lang = (localStorage.getItem(LS_LANG) || "zh") === "en" ? "en" : "zh";
  var theme = localStorage.getItem(LS_THEME) || "light";

  function t() { return I[lang]; }
  function pick(obj) { return obj ? (obj[lang] || obj.zh || obj.en || obj) : ""; }

  /* ---------- 主题 ---------- */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "");
    var btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = theme === "dark" ? (lang === "en" ? "Light" : "浅色") : (lang === "en" ? "Dark" : "暗色");
  }
  document.addEventListener("DOMContentLoaded", function () {
    applyTheme();
    var tb = document.getElementById("themeBtn");
    if (tb) tb.addEventListener("click", function () {
      theme = theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(LS_THEME, theme); } catch (e) {}
      applyTheme();
    });
    var lb = document.getElementById("langBtn");
    if (lb) lb.addEventListener("click", function () {
      lang = lang === "zh" ? "en" : "zh";
      try { localStorage.setItem(LS_LANG, lang); } catch (e) {}
      applyLang();
      render();
    });
  });

  /* ---------- 静态文案 ---------- */
  function applyLang() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var path = el.getAttribute("data-i18n").split(".");
      var v = t();
      for (var i = 0; i < path.length; i++) v = v ? v[path[i]] : null;
      if (v != null) el.textContent = v;
    });
    var lb = document.getElementById("langBtn");
    if (lb) lb.textContent = t().controls.lang;
  }

  /* ---------- 标签映射 ---------- */
  var TAG = {
    fact: { cls: "t-green", zh: "已实证", en: "Verified" },
    pending: { cls: "t-amber", zh: "待核", en: "Pending" },
    analysis: { cls: "t-blue", zh: "研判", en: "Assessment" },
    missing: { cls: "t-gray", zh: "资料待补", en: "Missing" },
    risk: { cls: "t-red", zh: "风险信号", en: "Risk" }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- 渲染节点 ---------- */
  function render() {
    var box = document.getElementById("timeline");
    if (!box) return;
    box.innerHTML = "";
    T.nodes.forEach(function (n, idx) {
      var tag = TAG[n.tag] || TAG.fact;
      var sec = document.createElement("section");
      sec.className = "node";
      sec.setAttribute("data-tag", n.tag);
      sec.style.animationDelay = (idx * 0.05) + "s";

      var bullets = (n.bullets || []).map(function (b) {
        return "<li>" + esc(pick(b)) + "</li>";
      }).join("");

      var files = (n.files || []).map(function (f) {
        var sha = f.sha && f.sha !== "—" && f.sha !== "待扫盘登记"
          ? ' <span class="sha">· ' + esc(f.sha) + "</span>" : "";
        var k = f.k && f.k !== "—" && f.k !== "待补" ? " <span class=\"sha\">K=" + esc(f.k) + "</span>" : "";
        return "<div>▸ " + esc(f.name) + " <span class=\"sha\">[" + esc(f.ver || "—") + "]</span>" + sha + k + "</div>";
      }).join("");

      var level = n.level ? '<span class="tag t-gray">' + esc(n.level) + (lang === "en" ? " Grade" : " 级") + "</span>" : "";
      sec.innerHTML =
        '<span class="pin"></span>' +
        '<div class="card">' +
          '<time>' + esc(pick(n.date)) + "</time>" +
          "<h3>" + esc(pick(n.title)) + "</h3>" +
          '<div class="tags"><span class="tag ' + tag.cls + '">' + esc(tag[lang]) + "</span>" + level + "</div>" +
          "<ul>" + bullets + "</ul>" +
          (files ? '<div class="files">' + files + "</div>" : "") +
        "</div>";
      box.appendChild(sec);
    });
    renderJudge();
  }

  function renderJudge() {
    var j = document.getElementById("judgeBody");
    if (!j || !T.judge) return;
    function side(arr) { return (arr || []).map(function (x) { return "<p>· " + esc(pick(x)) + "</p>"; }).join(""); }
    function block(q, title) {
      if (!q) return "";
      return '<div class="q"><div class="qt">' + esc(title) + "</div><div class=\"qa\">" +
        side(q.pro) + side(q.con) + "<p><strong>" + esc(pick(q.verdict)) + "</strong></p></div></div>";
    }
    j.innerHTML = block(T.judge.q1, pick({ zh: t().judge.q1t, en: t().judge.q1t })) +
                  block(T.judge.q2, pick({ zh: t().judge.q2t, en: t().judge.q2t }));
  }

  /* ---------- 实时时钟（数字 + 指针） ---------- */
  var WEEK_ZH = ["日", "一", "二", "三", "四", "五", "六"];
  var WEEK_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function pad(n) { return String(n).padStart(2, "0"); }
  function tickClock() {
    var now = new Date();
    var h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
    var el = document.getElementById("digitalTime");
    if (el) el.textContent = pad(h) + ":" + pad(m) + ":" + pad(s);
    var ed = document.getElementById("digitalDate");
    if (ed) {
      var w = lang === "zh" ? WEEK_ZH[now.getDay()] : WEEK_EN[now.getDay()];
      ed.textContent = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + " " + w;
    }
    var hh = document.getElementById("handH"), mm = document.getElementById("handM");
    if (hh) hh.setAttribute("transform", "rotate(" + ((h % 12) * 30 + m * 0.5) + " 100 100)");
    if (mm) mm.setAttribute("transform", "rotate(" + (m * 6 + s * 0.1) + " 100 100)");
  }

  /* ---------- 背景粒子 ---------- */
  function initStars() {
    var cv = document.getElementById("stars");
    if (!cv) return;
    var ctx = cv.getContext("2d"), W, H, pts = [];
    var dark = theme === "dark";
    function resize() {
      W = cv.width = innerWidth; H = cv.height = innerHeight;
      var n = Math.min(70, Math.floor(W * H / 22000));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
        c: Math.random() > .5 ? "147,168,214" : "217,176,92",
        a: Math.random() * .5 + .25
      });
    }
    resize(); addEventListener("resize", resize);
    (function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
        ctx.fillStyle = "rgba(" + p.c + "," + p.a + ")"; ctx.fill();
      }
      for (var a = 0; a < pts.length; a++) for (var b = a + 1; b < pts.length; b++) {
        var A = pts[a], B = pts[b], d = (A.x - B.x) ** 2 + (A.y - B.y) ** 2;
        if (d < 110 * 110) {
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
          ctx.strokeStyle = "rgba(147,168,214," + (.10 * (1 - d / 12100)) + ")"; ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    })();
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLang();
    render();
    initStars();
    tickClock();
    setInterval(tickClock, 1000);
  });
})();
