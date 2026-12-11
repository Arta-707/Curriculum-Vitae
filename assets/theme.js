/* =========================================================
   theme.js — in the <head> of every page, so the light/dark
   choice is set before the page is drawn (no flash).

   The choice travels with the visitor in three ways, most reliable first:
   1. In the link: site.js adds it to every link between pages,
      e.g. about.html#theme-dark, or blog.html#music--theme-dark.
      This works even where the browser blocks saving (the Claude preview).
   2. The browser's storage (localStorage, sessionStorage).
   3. The tab's name (window.name), kept while moving between pages.
   ========================================================= */

const THEME_IN_HASH = /(?:^|--)theme-(light|dark)$/;

// The page's own #part without the theme: "music" for blog.html#music--theme-dark.
const pageHash = decodeURIComponent(location.hash.slice(1)).replace(THEME_IN_HASH, "");

function saveTheme(theme) {
  try { localStorage.setItem("theme", theme); } catch {}
  try { sessionStorage.setItem("theme", theme); } catch {}
  window.name = "theme=" + theme;
}

{
  const fromLink = THEME_IN_HASH.exec(decodeURIComponent(location.hash.slice(1)))?.[1];
  let theme = fromLink;
  try { theme ||= localStorage.getItem("theme") || sessionStorage.getItem("theme"); } catch {}
  theme ||= /^theme=(light|dark)$/.exec(window.name)?.[1];

  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }
  // Tidy the address bar: blog.html#music, not blog.html#music--theme-dark
  if (fromLink) {
    try { history.replaceState(null, "", location.pathname + location.search + (pageHash ? "#" + pageHash : "")); } catch {}
  }
}
