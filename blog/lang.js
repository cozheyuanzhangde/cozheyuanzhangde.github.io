/* The blog's language switch (see lang.css). This file is loaded in the head, so the language is set before the
   page is drawn. The page starts in the language of ?lang=zh or ?lang=en in its address, or else in the language
   chosen last in this browser, or else in English. A choice is kept in the browser for all pages of the blog. */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "blog-lang";
  // the tab's title: the English one is the page's <title>, the Chinese one is <html data-title-zh>
  var titles = { en: document.title, zh: root.getAttribute("data-title-zh") };

  function stored() {
    try { return window.localStorage.getItem(KEY); } catch (error) { return null; }
  }

  function store(lang) {
    try { window.localStorage.setItem(KEY, lang); } catch (error) { /* a browser that keeps nothing */ }
  }

  function show(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang === "zh" ? "zh-Hans" : "en");
    if (titles[lang]) document.title = titles[lang];
    var buttons = document.querySelectorAll(".lang-switch button");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", buttons[i].getAttribute("data-set-lang") === lang ? "true" : "false");
    }
  }

  /* The first piece of text of a language that is in the window, and how much of it lies above the window's top:
     after a switch its twin is put at the same place, so the reader stays where they were. */
  function place(lang) {
    var all = document.body.querySelectorAll('[lang="' + lang + '"]');
    for (var i = 0; i < all.length; i++) {
      var box = all[i].getBoundingClientRect();
      if (box.height > 2 && box.bottom > 0) {
        return { element: all[i], top: box.top, above: box.top < 0 ? -box.top / box.height : 0 };
      }
    }
    return null;
  }

  function twin(element) {
    var other = element.getAttribute("lang") === "en" ? element.nextElementSibling : element.previousElementSibling;
    return other && other.hasAttribute("lang") ? other : null;
  }

  function choose(lang) {
    var now = root.getAttribute("data-lang");
    if (lang !== "en" && lang !== "zh" || lang === now) return;
    var mark = null;
    try { if (window.pageYOffset > 0) mark = place(now); } catch (error) { mark = null; }
    store(lang);
    show(lang);
    try {   // the address says the language, so a copied link opens in it
      var url = new URL(window.location.href);
      if (lang === "zh") url.searchParams.set("lang", "zh"); else url.searchParams.delete("lang");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (error) { /* the address stays as it is */ }
    try {
      var other = mark && twin(mark.element);
      if (other) {
        var box = other.getBoundingClientRect();
        var top = mark.above > 0 ? -mark.above * box.height : mark.top;
        var smooth = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";   // jump, do not glide
        window.scrollBy(0, box.top - top);
        root.style.scrollBehavior = smooth;
      }
    } catch (error) { /* the reader scrolls */ }
  }

  var asked = null;
  try { asked = new URLSearchParams(window.location.search).get("lang"); } catch (error) { asked = null; }
  if (asked !== "zh" && asked !== "en") asked = null;
  if (asked) store(asked);
  show(asked || (stored() === "zh" ? "zh" : "en"));

  document.addEventListener("DOMContentLoaded", function () {
    show(root.getAttribute("data-lang"));   // the buttons exist now
    document.addEventListener("click", function (event) {
      var button = event.target && event.target.closest ? event.target.closest(".lang-switch button") : null;
      if (button) choose(button.getAttribute("data-set-lang"));
    });
  });
})();
