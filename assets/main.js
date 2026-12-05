(function () {
  "use strict";
  var data = window.SITE_DATA || { courses: [], conferences: [] };
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var THEME_ORDER = [
    "Statistics & Mathematics",
    "Machine Learning & Data Science",
    "Deep Learning & Computer Vision",
    "MLOps & Software Engineering",
    "AI Agents & Generative AI",
    "Research & Academic Skills",
    "Entrepreneurship & Leadership",
    "Languages",
    "Other"
  ];

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function monthYear(iso) {
    var p = iso.split("-");
    return MONTHS[+p[1] - 1] + " " + p[0];
  }
  function dateRange(a, b) {
    var pa = a.split("-"), pb = b.split("-");
    if (a === b) return +pa[2] + " " + MONTHS[+pa[1] - 1] + " " + pa[0];
    if (pa[0] === pb[0] && pa[1] === pb[1]) return +pa[2] + "–" + +pb[2] + " " + MONTHS[+pa[1] - 1] + " " + pa[0];
    return +pa[2] + " " + MONTHS[+pa[1] - 1] + " – " + +pb[2] + " " + MONTHS[+pb[1] - 1] + " " + pb[0];
  }

  /* ---------- header ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
  var menuBtn = document.querySelector(".menu-btn"), nav = document.querySelector(".nav");
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") nav.classList.remove("open"); });

  /* ---------- email menu & copy ---------- */
  var mail = document.querySelector(".mail"), mailBtn = document.querySelector(".mail-toggle");
  if (mail) {
    mailBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = mail.classList.toggle("open");
      mailBtn.setAttribute("aria-expanded", open);
    });
    document.addEventListener("click", function (e) {
      if (!mail.contains(e.target)) { mail.classList.remove("open"); mailBtn.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") mail.classList.remove("open"); });
    mail.querySelectorAll(".mail-menu a").forEach(function (a) {
      a.addEventListener("click", function () { mail.classList.remove("open"); });
    });
  }
  var toast = document.getElementById("toast"), toastTimer;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }
  document.querySelectorAll(".copy-email").forEach(function (b) {
    b.addEventListener("click", function () {
      var addr = b.getAttribute("data-email");
      function fallback() {
        var t = document.createElement("textarea"); t.value = addr; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); showToast("Email address copied"); } catch (err) { showToast(addr); }
        t.remove();
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(addr).then(function () { showToast("Email address copied"); }, fallback);
      } else { fallback(); }
      if (mail) mail.classList.remove("open");
    });
  });

  /* ---------- stats ---------- */
  var courses = data.courses, confs = data.conferences;
  document.getElementById("stat-courses").textContent = courses.length;
  document.getElementById("stat-conf").textContent = confs.length;
  var totalHours = courses.reduce(function (s, c) { return s + (c.hours || 0); }, 0);
  var firstYear = Math.min.apply(null, courses.map(function (c) { return c.year; }));
  var providers = {};
  courses.forEach(function (c) { providers[c.provider] = 1; });
  document.getElementById("course-intro").textContent =
    courses.length + " courses from " + Object.keys(providers).length + " institutions and platforms since " + firstYear +
    ", totalling more than " + Math.floor(totalHours / 10) * 10 + " recorded hours of study.";

  /* ---------- conferences ---------- */
  var confList = document.getElementById("conference-list");
  var pres = document.getElementById("presentations");
  confs.forEach(function (c) {
    var card = el("article", { "class": "conf" });
    card.innerHTML =
      '<div class="date">' + esc(c.start.slice(0, 4)) + "<small>" + esc(dateRange(c.start, c.end)) + "</small></div>" +
      "<div><h3>" + esc(c.name) + ' <span class="badge">' + esc(c.mode) + "</span></h3>" +
      '<p class="meta">' + esc(c.organizer) + " · " + esc(c.location) + "</p>" +
      (c.paper ? '<p class="paper"><b>Paper presented:</b> ' + esc(c.paper) + "</p>" : "") +
      "</div>";
    confList.appendChild(card);
    if (c.paper) {
      pres.appendChild(el("li", null,
        "<em>" + esc(c.paper) + "</em><span>" + esc(c.name) + ", " + esc(c.location) + ", " + esc(monthYear(c.start)) + "</span>"));
    }
  });

  /* ---------- featured courses ---------- */
  var feat = document.getElementById("featured");
  courses.filter(function (c) { return c.featured; }).forEach(function (c) {
    feat.appendChild(el("div", { "class": "feat" },
      "<b>" + esc(c.name) + "</b><span>" + esc(c.provider) + " · " + c.year + (c.hours ? " · " + c.hours + " h" : "") + "</span>"));
  });

  /* ---------- all courses with filters ---------- */
  var themes = THEME_ORDER.filter(function (t) { return courses.some(function (c) { return c.theme === t; }); });
  var active = "All";
  var chips = document.getElementById("theme-chips");
  ["All"].concat(themes).forEach(function (t) {
    var n = t === "All" ? courses.length : courses.filter(function (c) { return c.theme === t; }).length;
    var b = el("button", { "class": "chip", type: "button", "aria-pressed": t === active ? "true" : "false", "data-theme": t },
      esc(t) + " (" + n + ")");
    chips.appendChild(b);
  });
  chips.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    active = b.getAttribute("data-theme");
    chips.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    renderCourses();
  });
  var search = document.getElementById("course-search");
  search.addEventListener("input", renderCourses);

  function renderCourses() {
    var q = search.value.trim().toLowerCase();
    var list = courses.filter(function (c) {
      return (active === "All" || c.theme === active) &&
        (!q || c.name.toLowerCase().indexOf(q) > -1 || c.provider.toLowerCase().indexOf(q) > -1);
    });
    document.getElementById("course-count").textContent =
      "Showing " + list.length + " of " + courses.length + " courses";
    var box = document.getElementById("course-groups");
    box.innerHTML = "";
    themes.forEach(function (t) {
      var items = list.filter(function (c) { return c.theme === t; });
      if (!items.length) return;
      var g = el("details", { "class": "group" });
      if (active !== "All" || q) g.open = true;
      var sum = el("summary");
      sum.appendChild(el("h4", null, esc(t) + " <small>" + items.length + " courses</small>"));
      g.appendChild(sum);
      var table = el("table", { "class": "course-table" });
      items.forEach(function (c) {
        var tr = el("tr");
        tr.innerHTML =
          "<td>" + esc(c.name) + (c.featured ? '<span class="star" title="Selected">★</span>' : "") + "</td>" +
          '<td class="c-prov">' + esc(c.provider) + "</td>" +
          '<td class="c-date">' + esc(monthYear(c.date)) + "</td>";
        table.appendChild(tr);
      });
      g.appendChild(table);
      box.appendChild(g);
    });
  }
  renderCourses();
})();
