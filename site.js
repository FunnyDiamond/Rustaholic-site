// ===== Edit these and every page updates =====
const SITE = {
  store: "https://rust-server-xljs9q.tebex.store",           // Tebex store link
  discord: "https://discord.gg/VC8T9ZjZkP",       // Discord invite
  email: "support@playrustaholic.com",
  price: "$9.99",                                 // Supporter price
  servers: {
    rustbuild: "66.51.99.157:28010"               // Rust Build Server IP:port
  }
};

function fillPage() {
  document.querySelectorAll(".store-link").forEach(a => { a.href = SITE.store; a.target = "_blank"; a.rel = "noopener"; });
  document.querySelectorAll(".discord-link").forEach(a => { a.href = SITE.discord; a.target = "_blank"; a.rel = "noopener"; });
  document.querySelectorAll(".email-link").forEach(a => { a.href = "mailto:" + SITE.email; a.textContent = SITE.email; });
  document.querySelectorAll(".price").forEach(el => { el.textContent = SITE.price; });
  document.querySelectorAll("[data-ip]").forEach(el => { el.textContent = "client.connect " + SITE.servers[el.dataset.ip]; });
  document.querySelectorAll("[data-steam]").forEach(a => { a.href = "steam://connect/" + SITE.servers[a.dataset.steam]; });
  document.querySelectorAll(".year").forEach(el => { el.textContent = new Date().getFullYear(); });
}

function copyIp(server) {
  const text = "client.connect " + SITE.servers[server];
  const done = () => {
    const t = document.getElementById("toast");
    if (!t) return;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 1400);
  };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done).catch(done);
  else done();
}

document.addEventListener("DOMContentLoaded", fillPage);
