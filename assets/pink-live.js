/* Pink preview: slide washes, one-time glide-in, scroll reveal. Transform/opacity only. No loops, no parallax. */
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
    document.querySelectorAll(".hshow-washes .wash").forEach((w, i) => {
      w.classList.toggle("is-on", i === index);
    });
    if (document.body.classList.contains("pal-pink")) {
      document.body.style.setProperty("--home-header-bg", WASH_HEADER[index] || WASH_HEADER[0]);
    }
  }

  function playEntrance(slide) {
    if (!slide) return;
    const els = slide.querySelectorAll(".glide");
    els.forEach((el) => {
      el.classList.remove("is-in");
      el.style.transitionDelay = "";
    });
    if (reduce) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        els.forEach((el, i) => {
          el.style.transitionDelay = (70 + i * 90) + "ms";
          el.classList.add("is-in");
        });
      });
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
