/* Final homepage UI: hero slideshow + motion. Transform/opacity only. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Hero slideshow (6s) ---------- */
  const root = document.querySelector("[data-hero-show]");
  if (root) {
    const viewport = root.querySelector(".hshow-viewport");
    const track = root.querySelector(".hshow-track");
    const slides = Array.from(root.querySelectorAll(".hslide"));
    const prev = root.querySelector(".hshow-prev");
    const next = root.querySelector(".hshow-next");
    const dotsWrap = root.querySelector(".hshow-dots");
    const status = root.querySelector(".hshow-status");
    const pauseNote = root.querySelector(".hshow-pause-note");
    const total = slides.length;

    if (viewport && track && total) {
      let index = 0;
      let timer = null;
      let hovering = false;
      let focused = false;
      let pausedByTap = false;
      let startX = 0;
      let startY = 0;
      let dragging = false;
      let startTx = 0;
      let locked = null;
      let didDrag = false;

      function isStacked() {
        return !window.matchMedia("(min-width: 900px)").matches;
      }

      function syncHeight() {
        if (!isStacked()) {
          viewport.style.height = "";
          return;
        }
        slides.forEach((s) => { s.style.alignSelf = "stretch"; });
        viewport.style.height = "auto";
        let max = 0;
        slides.forEach((s) => {
          max = Math.max(max, Math.ceil(s.getBoundingClientRect().height));
        });
        viewport.style.height = max + "px";
      }

      function offsetFor(i) { return -(i * 100); }

      function setTransform(pct, animate) {
        track.style.transition = animate && !reduce ? "transform 0.55s ease" : "none";
        track.style.transform = "translateX(" + pct + "%)";
      }

      function markActive() {
        slides.forEach((slide, i) => {
          const on = i === index;
          slide.setAttribute("aria-hidden", on ? "false" : "true");
          slide.toggleAttribute("inert", !on);
          slide.classList.toggle("is-active", on);
        });
      }

      function go(n, animate) {
        index = ((n % total) + total) % total;
        setTransform(offsetFor(index), animate !== false);
        markActive();
        if (dotsWrap) {
          dotsWrap.querySelectorAll("button").forEach((btn, i) => {
            btn.setAttribute("aria-current", i === index ? "true" : "false");
          });
        }
        if (status) status.textContent = "Slide " + (index + 1) + " of " + total;
        // Retrigger type animation
        if (!reduce && animate !== false) {
          const cur = slides[index];
          cur.classList.remove("is-active");
          void cur.offsetWidth;
          cur.classList.add("is-active");
        }
        syncHeight();
        root.dispatchEvent(new CustomEvent("hero:slide", { detail: { index: index } }));
      }

      function nextSlide() { go(index + 1, true); }

      function stopTimer() {
        if (timer) { clearInterval(timer); timer = null; }
      }

      function startTimer() {
        stopTimer();
        if (reduce || hovering || focused || pausedByTap || document.hidden || root.hasAttribute("data-no-autoplay")) return;
        timer = setInterval(nextSlide, 6000);
      }

      function setTapPause(on) {
        pausedByTap = !!on;
        root.classList.toggle("is-paused", pausedByTap);
        if (pauseNote) pauseNote.hidden = !pausedByTap;
        if (pausedByTap) stopTimer();
        else startTimer();
      }

      if (dotsWrap) {
        dotsWrap.innerHTML = "";
        slides.forEach((slide, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.setAttribute("aria-label", slide.getAttribute("data-dot") || "Go to slide " + (i + 1));
          b.addEventListener("click", () => { go(i, true); startTimer(); });
          dotsWrap.appendChild(b);
        });
      }

      if (prev) prev.addEventListener("click", () => { go(index - 1, true); startTimer(); });
      if (next) next.addEventListener("click", () => { nextSlide(); startTimer(); });

      root.addEventListener("mouseenter", () => { hovering = true; stopTimer(); });
      root.addEventListener("mouseleave", () => { hovering = false; startTimer(); });
      root.addEventListener("focusin", () => { focused = true; stopTimer(); });
      root.addEventListener("focusout", (e) => {
        if (!root.contains(e.relatedTarget)) { focused = false; startTimer(); }
      });

      viewport.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target.closest("a, button")) return;
        dragging = true;
        didDrag = false;
        locked = null;
        startX = e.clientX;
        startY = e.clientY;
        startTx = offsetFor(index);
        setTransform(startTx, false);
        stopTimer();
        viewport.setPointerCapture(e.pointerId);
      });

      viewport.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!locked) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        }
        if (locked === "y") return;
        didDrag = Math.abs(dx) > 8;
        e.preventDefault();
        const vw = viewport.getBoundingClientRect().width || 1;
        setTransform(startTx + (dx / vw) * 100, false);
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        const dx = e.clientX - startX;
        if (locked === "x" && Math.abs(dx) > 40) go(dx < 0 ? index + 1 : index - 1, true);
        else go(index, true);
        const wasTap = !didDrag && locked !== "x" && locked !== "y";
        locked = null;
        if (wasTap && e.pointerType !== "mouse") setTapPause(!pausedByTap);
        else startTimer();
      }
      viewport.addEventListener("pointerup", endDrag);
      viewport.addEventListener("pointercancel", endDrag);

      root.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, true); startTimer(); }
        if (e.key === "ArrowRight") { e.preventDefault(); nextSlide(); startTimer(); }
      });

      window.addEventListener("resize", () => go(index, false));
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopTimer();
        else startTimer();
      });

      go(0, false);
      startTimer();
    }
  }

  /* ---------- Scroll enter / exit (transform + opacity only) ---------- */
  if (!reduce) {
    const nodes = Array.from(document.querySelectorAll(".reveal"));
    if (nodes.length) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.add("is-in");
            el.classList.remove("is-exit-up", "is-exit-down");
          } else {
            el.classList.remove("is-in");
            if (entry.boundingClientRect.top < 0) {
              el.classList.add("is-exit-up");
              el.classList.remove("is-exit-down");
            } else {
              el.classList.add("is-exit-down");
              el.classList.remove("is-exit-up");
            }
          }
        });
      }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
      nodes.forEach((el) => io.observe(el));
    }
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Site Health example count-up (letter grade + meters) ---------- */
  const health = document.querySelector(".health-card");
  if (health) {
    const scoreEl = health.querySelector(".dial .score, [data-count-score]");
    const letterEl = health.querySelector(".dial .letter, [data-count-letter]");
    const bars = Array.from(health.querySelectorAll(".meter .bar > span[data-to]"));
    const vals = Array.from(health.querySelectorAll(".meter .val[data-to]"));

    function finish() {
      if (scoreEl && scoreEl.hasAttribute("data-to")) scoreEl.textContent = scoreEl.getAttribute("data-to") + " / 100";
      else if (scoreEl) scoreEl.textContent = "94 / 100";
      if (letterEl) letterEl.textContent = "A";
      bars.forEach((b) => { b.style.width = (b.getAttribute("data-to") || "0") + "%"; });
      vals.forEach((v) => { v.textContent = v.getAttribute("data-to") || v.textContent; });
    }

    if (reduce) {
      finish();
    } else {
      let ran = false;
      function run() {
        if (ran) return;
        ran = true;
        const target = 94;
        const start = performance.now();
        const dur = 1100;
        function tick(now) {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          const n = Math.round(target * eased);
          if (scoreEl) scoreEl.textContent = n + " / 100";
          if (letterEl) letterEl.textContent = n >= 90 ? "A" : n >= 70 ? "B" : "C";
          bars.forEach((b) => {
            const to = parseFloat(b.getAttribute("data-to") || "0");
            b.style.width = (to * eased) + "%";
          });
          vals.forEach((v) => {
            const to = parseFloat(v.getAttribute("data-to") || "0");
            v.textContent = String(Math.round(to * eased));
          });
          if (t < 1) requestAnimationFrame(tick);
          else finish();
        }
        if (scoreEl) scoreEl.textContent = "0 / 100";
        if (letterEl) letterEl.textContent = "–";
        bars.forEach((b) => { b.style.width = "0%"; });
        requestAnimationFrame(tick);
      }
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) run(); });
      }, { threshold: 0.35 });
      io.observe(health);
    }
  }
  /* ---------- Interactive concept-site widget (slide 4) ---------- */
  document.querySelectorAll("[data-mini-site]").forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    function selectTab(tab) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => {
        p.hidden = p.id !== tab.getAttribute("aria-controls");
      });
    }
    root.querySelectorAll("[data-open-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = root.querySelector("#" + btn.getAttribute("data-open-tab"));
        if (tab) selectTab(tab);
      });
    });
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => selectTab(tab));
      tab.addEventListener("keydown", (e) => {
        const i = tabs.indexOf(tab);
        if (e.key === "ArrowRight") { e.preventDefault(); selectTab(tabs[(i + 1) % tabs.length]); tabs[(i + 1) % tabs.length].focus(); }
        if (e.key === "ArrowLeft") { e.preventDefault(); selectTab(tabs[(i - 1 + tabs.length) % tabs.length]); tabs[(i - 1 + tabs.length) % tabs.length].focus(); }
      });
    });

    const form = root.querySelector("[data-quote-widget]");
    if (form) {
      const next = form.querySelector("[data-next-step]");
      const messages = {
        repair: "Next we’ll ask when to reach you, then point you to a package. No prices are shown on this concept.",
        tuneup: "Next we’ll confirm the season and the system type, then point you to a package. No prices are shown on this concept.",
        replace: "Next we’ll ask a few questions about the current system, then point you to a package. No prices are shown on this concept.",
        air: "Next we’ll ask about filters and indoor air, then point you to a package. No prices are shown on this concept."
      };
      form.addEventListener("change", (e) => {
        const input = e.target;
        if (!input || input.name !== "nl-service") return;
        if (next) {
          next.textContent = messages[input.value] || messages.repair;
          next.classList.add("is-on");
        }
      });
    }
  });
})();
