/* Pink preview: slide washes, entrance motion, scroll reveal. Transform/opacity only. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) document.body.classList.add("js-ready");

  const WASH_HEADER = [
    "rgba(253,234,241,.96)",
    "rgba(251,246,239,.96)",
    "rgba(246,240,247,.96)",
    "rgba(238,244,243,.96)",
    "rgba(247,243,234,.96)"
  ];

  function setWash(index) {
    const wraps = document.querySelectorAll(".hshow-washes .wash");
    wraps.forEach((w, i) => w.classList.toggle("is-on", i === index));
    if (document.body.classList.contains("pal-pink")) {
      document.body.style.setProperty("--home-header-bg", WASH_HEADER[index] || WASH_HEADER[0]);
    }
  }

  function playEntrance(slide) {
    if (!slide || reduce) return;
    const els = slide.querySelectorAll("[data-magnet], .mini-browser, .check-paper, .sticky, .mini-health, .fan");
    els.forEach((el, i) => {
      if (window.matchMedia("(max-width:899px)").matches && el.matches(".float-grade, .float-stack, .float-doc")) return;
      el.classList.remove("is-settled");
      el.classList.remove("enter");
      void el.offsetWidth;
      const fromLeft = el.classList.contains("float-grade") || el.classList.contains("res-1");
      const fromRight = el.classList.contains("float-stack") || el.classList.contains("float-doc") || el.classList.contains("res-3");
      el.style.setProperty("--ex", fromLeft ? "-36px" : fromRight ? "36px" : "0px");
      el.style.setProperty("--ey", fromLeft || fromRight ? "12px" : "36px");
      el.style.animationDelay = (80 + i * 90) + "ms";
      el.classList.add("enter");
      const done = () => {
        el.classList.remove("enter");
        el.classList.add("is-settled");
        el.style.animationDelay = "";
      };
      el.addEventListener("animationend", done, { once: true });
    });
  }

  const hero = document.querySelector("[data-hero-show]");
  if (hero) {
    setWash(0);
    const first = hero.querySelector(".hslide.is-active") || hero.querySelector(".hslide");
    playEntrance(first);
    hero.addEventListener("hero:slide", (e) => {
      const i = (e.detail && typeof e.detail.index === "number") ? e.detail.index : 0;
      setWash(i);
      const slides = hero.querySelectorAll(".hslide");
      if (slides[i]) playEntrance(slides[i]);
    });
  }

  /* Scroll-reveal: skip first-screen content so LCP/hero stay visible; no layout animation. */
  if (!reduce) {
    const candidates = document.querySelectorAll(
      "main section, main .gcard, main .pkgc, main .health-card, main .fnc, main article.card, main .bento > *, main .carousel-slide, main .prose > h2, main .pkgrid .pkgc"
    );
    const firstHero = document.querySelector("main .hhero, main .hero-band, main > .hero");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    candidates.forEach((el) => {
      if (firstHero && (firstHero === el || firstHero.contains(el))) return;
      if (el.classList.contains("hhero") || el.classList.contains("hero-band") || el.classList.contains("hslide")) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.85 && r.bottom > 0) return;
      el.classList.add("will-reveal");
      io.observe(el);
    });
  }
})();
