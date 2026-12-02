(function () {
  const root = document.querySelector("[data-carousel]");
  if (!root) return;

  const viewport = root.querySelector(".carousel-viewport");
  const track = root.querySelector(".carousel-track");
  const slides = Array.from(root.querySelectorAll(".slide"));
  const prev = root.querySelector(".carousel-prev");
  const next = root.querySelector(".carousel-next");
  const dotsWrap = root.querySelector(".carousel-dots");
  const status = root.querySelector(".carousel-status");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const total = slides.length;
  if (!viewport || !track || total === 0) return;

  let index = 0;
  let timer = null;
  let hovering = false;
  let focused = false;
  let startX = 0;
  let startY = 0;
  let dragging = false;
  let startTx = 0;
  let locked = null; // 'x' or 'y' once the gesture direction is clear

  function gapPx() {
    const styles = getComputedStyle(track);
    return parseFloat(styles.columnGap || styles.gap || "16") || 16;
  }

  function slideWidth() {
    return slides[0].getBoundingClientRect().width;
  }

  function maxIndex() {
    const vw = viewport.getBoundingClientRect().width;
    const sw = slideWidth();
    const g = gapPx();
    const visible = Math.max(1, Math.round((vw + g) / (sw + g)));
    return Math.max(0, total - visible);
  }

  function offsetFor(i) {
    return -(i * (slideWidth() + gapPx()));
  }

  function setTransform(px, animate) {
    track.style.transition = animate && !reduce ? "transform 0.5s ease" : "none";
    track.style.transform = "translateX(" + px + "px)";
  }

  function go(n, animate) {
    const max = maxIndex();
    index = Math.max(0, Math.min(n, max));
    setTransform(offsetFor(index), animate !== false);
    slides.forEach((slide, i) => {
      slide.setAttribute("aria-hidden", i < index || i > index + (total - 1 - max) ? "true" : "false");
    });
    if (dotsWrap) {
      dotsWrap.querySelectorAll("button").forEach((btn, i) => {
        btn.setAttribute("aria-current", i === index ? "true" : "false");
      });
    }
    if (status) status.textContent = "Showing " + (index + 1) + " of " + total;
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index >= max;
  }

  function nextSlide() {
    const max = maxIndex();
    go(index >= max ? 0 : index + 1, true);
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (reduce || hovering || focused || document.hidden) return;
    timer = setInterval(nextSlide, 5000);
  }

  if (dotsWrap) {
    dotsWrap.innerHTML = "";
    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Go to slide " + (i + 1));
      b.addEventListener("click", () => {
        go(i, true);
        startTimer();
      });
      dotsWrap.appendChild(b);
    });
  }

  if (prev) prev.addEventListener("click", () => { go(index - 1, true); startTimer(); });
  if (next) next.addEventListener("click", () => { nextSlide(); startTimer(); });

  root.addEventListener("mouseenter", () => { hovering = true; stopTimer(); });
  root.addEventListener("mouseleave", () => { hovering = false; startTimer(); });
  root.addEventListener("focusin", () => { focused = true; stopTimer(); });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) {
      focused = false;
      startTimer();
    }
  });

  viewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true;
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
    e.preventDefault();
    setTransform(startTx + dx, false);
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - startX;
    if (locked === "x" && Math.abs(dx) > 40) {
      go(dx < 0 ? index + 1 : index - 1, true);
    } else {
      go(index, true);
    }
    locked = null;
    startTimer();
  }

  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  window.addEventListener("resize", () => go(index, false));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopTimer();
    else startTimer();
  });

  go(0, false);
  startTimer();
})();
