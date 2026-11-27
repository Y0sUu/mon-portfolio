document.documentElement.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- Menu mobile ---------- */
const menuBtn = document.querySelector(".menu-btn");
menuBtn?.addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  menuBtn.setAttribute("aria-expanded", open);
  document.body.style.overflow = open ? "hidden" : "";
});
document.querySelectorAll(".mobile-menu a").forEach(a => a.addEventListener("click", () => {
  document.body.classList.remove("menu-open"); document.body.style.overflow = "";
}));
addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) menuBtn.click(); });

/* ---------- Indicateur glissant de la nav ---------- */
const nav = document.querySelector(".nav");
if (nav) {
  const ind = nav.querySelector(".nav-ind");
  const current = nav.querySelector('[aria-current="page"]');
  const moveTo = a => {
    if (!a) { ind.style.opacity = 0; return; }
    ind.style.left = a.offsetLeft + "px"; ind.style.width = a.offsetWidth + "px"; ind.style.opacity = 1;
  };
  moveTo(current);
  nav.querySelectorAll("a").forEach(a => a.addEventListener("mouseenter", () => moveTo(a)));
  nav.addEventListener("mouseleave", () => moveTo(current));
  addEventListener("resize", () => moveTo(current));
}

/* ---------- En-tête : cache au scroll vers le bas, réapparait vers le haut ---------- */
const header = document.querySelector(".site-header");
const progress = document.querySelector(".progress");
const toTop = document.querySelector(".to-top");
let lastY = scrollY, ticking = false;
const onScroll = () => {
  const y = scrollY;
  header?.classList.toggle("scrolled", y > 30);
  if (!document.body.classList.contains("menu-open")) header?.classList.toggle("hide", y > lastY && y > 300);
  lastY = y;
  const max = document.documentElement.scrollHeight - innerHeight;
  if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  toTop?.classList.toggle("on", y > innerHeight);
  ticking = false;
};
addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
onScroll();
toTop?.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

/* ---------- Apparition au scroll (avec décalage en cascade) ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll("[data-stagger]").forEach(group => {
  [...group.children].forEach((el, i) => { el.classList.add("reveal"); el.style.setProperty("--d", `${i * 0.09}s`); });
});
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* ---------- Mots qui défilent dans le titre ---------- */
const rot = document.querySelector(".rotator");
if (rot) {
  const words = [...rot.children]; let w = 0;
  words[0].classList.add("on");
  if (!reduce) setInterval(() => {
    const cur = words[w]; cur.classList.remove("on"); cur.classList.add("out");
    setTimeout(() => cur.classList.remove("out"), 800);
    w = (w + 1) % words.length; words[w].classList.add("on");
  }, 2600);
}

/* ---------- Compteurs ---------- */
const countIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + (el.dataset.suffix || "");
      if (p < 1) requestAnimationFrame(tick);
    };
    reduce ? (el.textContent = end + (el.dataset.suffix || "")) : requestAnimationFrame(tick);
    countIO.unobserve(el);
  });
}, { threshold: 0.6 });
document.querySelectorAll("[data-count]").forEach(el => countIO.observe(el));

if (fine && !reduce) {
  /* Halo qui suit la souris + parallaxe du fond */
  const spot = document.querySelector(".spot");
  const orbs = document.querySelectorAll(".aurora .orb");
  const chips = document.querySelectorAll(".chip");
  let mx = innerWidth / 2, my = innerHeight / 2, sx = mx, sy = my;
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  const loop = () => {
    sx += (mx - sx) * 0.12; sy += (my - sy) * 0.12;
    if (spot) { spot.style.left = sx + "px"; spot.style.top = sy + "px"; }
    const dx = (sx / innerWidth - 0.5), dy = (sy / innerHeight - 0.5);
    orbs.forEach((o, i) => o.style.translate = `${dx * (i + 1) * -30}px ${dy * (i + 1) * -30}px`);
    chips.forEach((c, i) => c.style.transform = `translate(${dx * (i % 2 ? 24 : -18)}px, ${dy * (i % 2 ? 18 : -24)}px)`);
    requestAnimationFrame(loop);
  };
  loop();

  /* Lumière sur les bordures des cartes */
  document.querySelectorAll(".glow").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* Inclinaison 3D des cartes projet */
  document.querySelectorAll("[data-tilt]").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transition = "transform .15s ease-out";
      card.style.transform = `perspective(1000px) rotateX(${y * -6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transition = ""; card.style.transform = ""; });
  });

  /* Boutons magnétiques */
  document.querySelectorAll(".btn, .btn-contact, .to-top").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
}

/* ---------- Filtres de la page projets ---------- */
const filters = document.querySelector(".filters");
if (filters) {
  const ind = filters.querySelector(".f-ind");
  const cards = document.querySelectorAll(".projects-grid .project");
  const moveInd = b => { ind.style.left = b.offsetLeft + "px"; ind.style.width = b.offsetWidth + "px"; };
  moveInd(filters.querySelector(".on"));
  addEventListener("resize", () => moveInd(filters.querySelector(".on")));
  filters.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
    filters.querySelector(".on").classList.remove("on"); btn.classList.add("on"); moveInd(btn);
    const f = btn.dataset.filter;
    cards.forEach(c => {
      const show = f === "all" || c.dataset.cat.split(" ").includes(f);
      if (show) {
        c.classList.remove("is-hidden");
        requestAnimationFrame(() => c.classList.remove("is-leaving"));
      } else {
        c.classList.add("is-leaving");
        setTimeout(() => c.classList.contains("is-leaving") && c.classList.add("is-hidden"), 350);
      }
    });
  }));
}

/* ---------- Copier l'e-mail ---------- */
document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async e => {
  e.preventDefault();
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { location.href = "mailto:" + b.dataset.copy; return; }
  b.classList.add("done"); setTimeout(() => b.classList.remove("done"), 1800);
}));

/* ---------- Formulaire sans rechargement ---------- */
const form = document.querySelector("form.form");
form?.addEventListener("submit", async e => {
  e.preventDefault();
  const status = form.querySelector(".form-status"), btn = form.querySelector("button[type=submit]");
  btn.disabled = true; status.className = "form-status"; status.textContent = "Envoi en cours…";
  try {
    const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error();
    form.reset(); form.classList.add("sent");
    status.className = "form-status ok"; status.textContent = "Merci ! Votre message est bien parti, je vous réponds rapidement.";
  } catch {
    btn.disabled = false;
    status.className = "form-status err"; status.textContent = "Oups, l'envoi a échoué. Écrivez-moi directement par e-mail.";
  }
});

/* ---------- Lightbox des galeries ---------- */
const figs = [...document.querySelectorAll(".gallery figure img")];
if (figs.length) {
  const lb = document.createElement("div");
  lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
  lb.innerHTML = `<img alt=""><button class="lb-btn lb-close" aria-label="Fermer">✕</button>
    <button class="lb-btn lb-prev" aria-label="Image précédente">←</button>
    <button class="lb-btn lb-next" aria-label="Image suivante">→</button><span class="lb-count mono"></span>`;
  document.body.appendChild(lb);
  const big = lb.querySelector("img"), count = lb.querySelector(".lb-count");
  let i = 0, opener = null;
  const show = n => {
    i = (n + figs.length) % figs.length; big.src = figs[i].src; big.alt = figs[i].alt;
    count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(figs.length).padStart(2, "0")}`;
  };
  const close = () => { lb.classList.remove("on"); document.body.style.overflow = ""; opener?.focus(); };
  figs.forEach((f, n) => {
    const fig = f.closest("figure"); fig.tabIndex = 0; fig.setAttribute("role", "button"); fig.setAttribute("aria-label", "Agrandir : " + f.alt);
    const open = () => { opener = fig; show(n); lb.classList.add("on"); document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); };
    fig.addEventListener("click", open);
    fig.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  lb.querySelector(".lb-close").onclick = close;
  lb.querySelector(".lb-prev").onclick = () => show(i - 1);
  lb.querySelector(".lb-next").onclick = () => show(i + 1);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  lb.querySelector(".lb-prev").hidden = lb.querySelector(".lb-next").hidden = figs.length < 2;
  let tx = 0;
  lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); });
  addEventListener("keydown", e => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
}

document.querySelectorAll("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));
