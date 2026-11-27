document.documentElement.classList.add("js");

// Menu mobile
const menuBtn = document.querySelector(".menu-btn");
if (menuBtn) {
  menuBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".nav a").forEach(a =>
    a.addEventListener("click", () => document.body.classList.remove("menu-open"))
  );
}

// Apparition au scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// Aperçu image au survol (page projets)
const preview = document.querySelector(".preview");
if (preview && matchMedia("(hover: hover)").matches) {
  const img = preview.querySelector("img");
  document.querySelectorAll(".index-row").forEach(row => {
    row.addEventListener("mouseenter", () => { img.src = row.dataset.img; preview.classList.add("on"); });
    row.addEventListener("mouseleave", () => preview.classList.remove("on"));
  });
  window.addEventListener("mousemove", e => {
    preview.style.left = e.clientX + 170 + "px";
    preview.style.top = e.clientY + "px";
  });
}

// Lightbox des galeries
const figs = [...document.querySelectorAll(".gallery figure img")];
if (figs.length) {
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML = `
    <img alt="">
    <button class="lb-btn lb-close" aria-label="Fermer">✕</button>
    <button class="lb-btn lb-prev" aria-label="Image précédente">←</button>
    <button class="lb-btn lb-next" aria-label="Image suivante">→</button>
    <span class="lb-count mono"></span>`;
  document.body.appendChild(lb);
  const big = lb.querySelector("img"), count = lb.querySelector(".lb-count");
  let i = 0;
  const show = n => {
    i = (n + figs.length) % figs.length;
    big.src = figs[i].src; big.alt = figs[i].alt;
    count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(figs.length).padStart(2, "0")}`;
  };
  const close = () => { lb.classList.remove("on"); document.body.style.overflow = ""; };
  figs.forEach((f, n) => {
    f.closest("figure").tabIndex = 0;
    const open = () => { show(n); lb.classList.add("on"); document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); };
    f.closest("figure").addEventListener("click", open);
    f.closest("figure").addEventListener("keydown", e => { if (e.key === "Enter") open(); });
  });
  lb.querySelector(".lb-close").onclick = close;
  lb.querySelector(".lb-prev").onclick = () => show(i - 1);
  lb.querySelector(".lb-next").onclick = () => show(i + 1);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  const hide = figs.length < 2;
  lb.querySelector(".lb-prev").hidden = hide;
  lb.querySelector(".lb-next").hidden = hide;
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
}

// En-tête opaque au scroll
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Diaporama du hero (accueil)
const slides = [...document.querySelectorAll(".cine-slides img")];
if (slides.length) {
  const bars = [...document.querySelectorAll(".cine-bars i")];
  const label = document.querySelector(".cine-now b");
  let s = 0;
  const go = n => {
    slides[s].classList.remove("on"); bars[s] && bars[s].classList.remove("on");
    s = n % slides.length;
    slides[s].classList.add("on");
    if (bars[s]) { void bars[s].offsetWidth; bars[s].classList.add("on"); }
    if (label) label.textContent = slides[s].dataset.title;
  };
  go(0);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => go(s + 1), 6000);
}

// Année du footer
document.querySelectorAll("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));
