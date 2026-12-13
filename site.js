// ===== Edit these and every page updates =====
const SITE = {
  store: "https://rustaholic.tebex.store",
  discord: "https://discord.gg/n89SnaBfVC",
  email: "support@playrustaholic.com",
  business: "contact@playrustaholic.com",
  ip: "66.51.99.157:28010"
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(text) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = text || "Copied";
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 1500);
}

function copy(text, msg) {
  const done = () => toast(msg || "Copied");
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
}

function fill() {
  $$(".store-link").forEach(a => { a.href = SITE.store; a.target = "_blank"; a.rel = "noopener"; });
  $$(".discord-link").forEach(a => { a.href = SITE.discord; a.target = "_blank"; a.rel = "noopener"; });
  $$(".email-link").forEach(a => { a.href = "mailto:" + SITE.email; if (!a.dataset.keep) a.textContent = SITE.email; });
  $$(".biz-link").forEach(a => { a.href = "mailto:" + SITE.business; if (!a.dataset.keep) a.textContent = SITE.business; });
  $$(".ip-text").forEach(el => { el.textContent = "client.connect " + SITE.ip; });
  $$(".steam-link").forEach(a => { a.href = "steam://connect/" + SITE.ip; });
  $$(".copy-ip").forEach(b => b.addEventListener("click", () => copy("client.connect " + SITE.ip, "Copied, paste it in F1")));
  $$("[data-copy]").forEach(b => b.addEventListener("click", () => copy(b.dataset.copy)));
  $$(".year").forEach(el => { el.textContent = new Date().getFullYear(); });
  const drop = $(".drop"), dropBtn = $(".drop-btn");
  if (dropBtn) {
    dropBtn.addEventListener("click", e => { e.stopPropagation(); dropBtn.setAttribute("aria-expanded", drop.classList.toggle("open")); });
    document.addEventListener("click", e => { if (!drop.contains(e.target)) { drop.classList.remove("open"); dropBtn.setAttribute("aria-expanded", false); } });
    document.addEventListener("keydown", e => { if (e.key === "Escape") { drop.classList.remove("open"); dropBtn.setAttribute("aria-expanded", false); } });
  }
  const burger = $(".burger"), menu = $(".menu");
  if (burger) burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
}

// Live player count from BattleMetrics (free, no key). Stays quiet if it can't be reached.
function status() {
  const els = $$(".status");
  if (!els.length) return;
  const host = SITE.ip.split(":")[0];
  fetch(`https://api.battlemetrics.com/servers?filter[game]=rust&filter[search]=${encodeURIComponent(host)}&page[size]=5`)
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(data => {
      const port = Number(SITE.ip.split(":")[1]);
      const s = (data.data || []).find(x => x.attributes.port === port || x.attributes.portQuery === port) || (data.data || [])[0];
      if (!s) return;
      const a = s.attributes, online = a.status === "online";
      els.forEach(el => {
        el.classList.toggle("on", online);
        $(".label", el).textContent = online ? `${a.players} / ${a.maxPlayers} playing now` : "Server is restarting";
      });
    })
    .catch(() => {});
}

// Top bases from the game server (featured.json). limit = how many to show.
function loadBases(target, limit) {
  const box = $(target);
  if (!box) return;
  fetch("/featured.json", { cache: "no-store" })
    .then(r => r.ok ? r.json() : { bases: [] }).catch(() => ({ bases: [] }))
    .then(data => {
      const bases = (data.bases || []).slice(0, limit || 999);
      if (!bases.length) { box.innerHTML = `<div class="empty">No bases here yet. Save a public base with a photo in game and it can show up here.</div>`; box.classList.remove("gallery"); return; }
      bases.forEach((b, i) => {
        const card = document.createElement("article");
        card.className = "base";
        card.innerHTML = `
          <div class="pic">${b.photo ? `<img src="${esc(b.photo)}" alt="${esc(b.name)}" loading="lazy">` : `<span class="none">R</span>`}
            <span class="rank">#${i + 1}</span>${b.badge ? `<span class="badge">★ ${esc(b.badge)}</span>` : ""}</div>
          <div class="body">
            <h3>${esc(b.name)}</h3>
            <div class="by">by ${esc(b.creator)}</div>
            ${b.description ? `<div class="desc">${esc(b.description)}</div>` : `<div class="desc"></div>`}
            <div class="stats"><span>♥ <b>${b.likes}</b></span><span>Loaded <b>${b.loads}</b>×</span><span><b>${b.pieces}</b> pieces</span>${b.stages > 1 ? `<span><b>${b.stages}</b> stages</span>` : ""}</div>
            <button class="copy" type="button"><code>/load ${esc(b.code)}</code><span>Copy</span></button>
          </div>`;
        $(".copy", card).addEventListener("click", () => copy("/load " + b.code, "Copied, paste it in game chat"));
        box.appendChild(card);
      });
      const up = $("#updated");
      if (up && data.updated) up.textContent = "Updated " + new Date(data.updated * 1000).toLocaleString();
    });
}

// Featured creators (creators.json, kept up to date by the game server).
function loadCreators(target, emptyText) {
  const box = $(target);
  if (!box) return;
  fetch("/creators.json", { cache: "no-store" })
    .then(r => r.ok ? r.json() : []).catch(() => [])
    .then(list => {
      if (!Array.isArray(list) || !list.length) {
        if (emptyText) { box.outerHTML = `<div class="empty">${emptyText}</div>`; }
        else { const sec = box.closest("[data-hide-empty]"); if (sec) sec.hidden = true; }
        return;
      }
      list.forEach(c => {
        const url = /^https?:\/\//i.test(c.link) ? c.link : "https://" + c.link;
        const a = document.createElement("a");
        a.className = "creator"; a.href = url; a.target = "_blank"; a.rel = "noopener";
        a.innerHTML = `<span class="av">${esc((c.name || "?")[0].toUpperCase())}</span><div><b>${esc(c.name)}</b>${c.about ? `<span class="about">${esc(c.about)}</span>` : ""}<span>${esc(c.link.replace(/^https?:\/\//i, ""))}</span></div>`;
        box.appendChild(a);
      });
    });
}

document.addEventListener("DOMContentLoaded", () => { fill(); status(); });
