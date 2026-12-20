(() => {
  document.documentElement.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu
  const nav = document.querySelector(".nav");
  const toggle = nav && nav.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
    });
  }

  // Hero search page: scale the 1040px drawing to fit, then type, show "before", flip to "after"
  const shot = document.querySelector(".shot");
  if (shot) {
    const fit = () => {
      const phone = shot.classList.contains("shot-hero") && matchMedia("(max-width: 640px)").matches;
      const W = phone ? 600 : Number(shot.dataset.w || 1040);
      const w = shot.clientWidth || shot.parentElement.clientWidth;
      const s = Math.min(1, w / W);
      shot.style.setProperty("--s", String(phone ? s : Math.max(s, w < 600 ? 0.56 : s)));
    };
    fit();
    addEventListener("resize", fit);

    const tabs = [...document.querySelectorAll('.serp-toggle [role="tab"]')];
    const sets = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    const q = shot.querySelector(".serp-query");
    let auto = true;
    const show = (i, focus) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        sets[j].setAttribute("aria-hidden", String(!on));
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { auto = false; show(i); });
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { auto = false; show(i ? 0 : 1, true); e.preventDefault(); }
      });
    });
    if (reduce) {
      show(1);
    } else {
      const text = q.dataset.query;
      q.textContent = "";
      sets[0].setAttribute("aria-hidden", "true");
      let n = 0;
      const type = () => {
        q.textContent = text.slice(0, ++n);
        if (n < text.length) setTimeout(type, 70 + Math.random() * 60);
        else setTimeout(() => { if (auto) show(0); setTimeout(() => { if (auto) show(1); }, 2600); }, 350);
      };
      // start when the window is on screen
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(type, 400); }
      }, { threshold: 0.25 });
      io.observe(shot);
    }
  }

  // Principles light up as they pass the middle of the screen
  const rows = document.querySelectorAll(".principle");
  if (rows.length) {
    if (reduce || !("IntersectionObserver" in window)) rows.forEach((r) => r.classList.add("lit"));
    else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("lit"); });
      }, { rootMargin: "-35% 0px -35% 0px" });
      rows.forEach((r) => io.observe(r));
    }
  }
})();
