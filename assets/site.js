// Shared by every page: header, footer, clocks, copy-on-click, the cat.

const SITE = {
  name: "Arta Hashemi",
  mark: "707",
  nav: [
    { id: "home",    label: "Home",    href: "index.html" },
    { id: "blog",    label: "Blog",    href: "blog.html" },
    { id: "about",   label: "About",   href: "about.html" },
    { id: "connect", label: "Connect", href: "connect.html" },
  ],
  cat: true,
};

const page = document.body.dataset.page;

document.body.insertAdjacentHTML("afterbegin", `
  <header class="site-header">
    <div class="wrap">
      <a class="mark" href="index.html">${SITE.mark}</a>
      <nav aria-label="Main">${SITE.nav.map(item =>
        `<a href="${item.href}"${item.id === page ? ' aria-current="page"' : ""}>${item.label}</a>`).join("")}</nav>
    </div>
  </header>`);

document.body.insertAdjacentHTML("beforeend", `
  <footer class="site-footer">
    <div class="wrap">© ${new Date().getFullYear()} ${SITE.name}</div>
  </footer>`);


// Clocks: <dd data-timezone="Europe/Rome">
function updateClocks() {
  for (const el of document.querySelectorAll("[data-timezone]")) {
    el.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: el.dataset.timezone });
  }
}
updateClocks();
setInterval(updateClocks, 30_000);


// Copy on click: <button data-copy="text">. Says "Copied" in its .note, or in a toast.
const toast = Object.assign(document.createElement("div"), { className: "toast", role: "status" });
document.body.append(toast);

function flash(el, text, ms) {
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(el.timer);
  el.timer = setTimeout(() => { el.classList.remove("show"); if (el !== toast) el.textContent = ""; }, ms);
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  const box = Object.assign(document.createElement("textarea"), { value: text });
  document.body.append(box);
  box.select();
  try { return document.execCommand("copy"); } catch { return false; } finally { box.remove(); }
}

document.addEventListener("click", async e => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;
  const ok = await copy(btn.dataset.copy);
  const note = btn.querySelector(".note");
  if (note) flash(note, ok ? "Copied" : btn.dataset.copy, 2000);
  else flash(toast, ok ? "Copied to clipboard" : btn.dataset.copy, 1800);
});


if (SITE.cat) document.body.append(Object.assign(document.createElement("script"), { src: "assets/neko.js" }));
