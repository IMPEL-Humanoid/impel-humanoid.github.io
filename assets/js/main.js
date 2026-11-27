(function () {
  "use strict";

  // 1. Viewport-aware autoplay for looping task preview videos
  const previewVideos = document.querySelectorAll("video.auto-preview");
  if ("IntersectionObserver" in window && previewVideos.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        });
      },
      { threshold: 0.25 }
    );
    previewVideos.forEach((v) => observer.observe(v));
  }

  // 2. Real-world gallery filter tabs
  const rwTabBtns = document.querySelectorAll("[data-rw-filter]");
  const rwCards = document.querySelectorAll("#realworld-grid .video-card");
  rwTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-rw-filter");
      rwTabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      rwCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        const show = filter === "all" || cat === filter;
        card.classList.toggle("hidden", !show);
        const vid = card.querySelector("video");
        if (vid) {
          if (show) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        }
      });
    });
  });

  // 3. Simulation Table 1 view tabs (Overview vs Per-Task)
  const simTabBtns = document.querySelectorAll("[data-sim-table]");
  const simPanels = document.querySelectorAll("[data-sim-panel]");
  simTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-sim-table");
      simTabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      simPanels.forEach((panel) => {
        panel.style.display =
          panel.getAttribute("data-sim-panel") === target ? "block" : "none";
      });
    });
  });

  // 4. Lightbox modal for both figures and videos (with 1x / 2x toggle)
  const backdrop = document.getElementById("lightbox");
  const modalTitle = document.getElementById("lightbox-title");
  const modalBody = document.getElementById("lightbox-body");
  const modalControls = document.getElementById("lightbox-speed-controls");
  const closeBtn = document.getElementById("lightbox-close");
  let activeModalVideo = null;

  function closeModal() {
    if (activeModalVideo) {
      activeModalVideo.pause();
      activeModalVideo = null;
    }
    modalBody.innerHTML = "";
    backdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  function setModalSpeed(rate) {
    if (!activeModalVideo) return;
    activeModalVideo.playbackRate = rate;
    modalControls.querySelectorAll(".speed-toggle").forEach((b) => {
      b.classList.toggle("active", parseFloat(b.dataset.rate) === rate);
    });
  }

  if (modalControls) {
    modalControls.querySelectorAll(".speed-toggle").forEach((btn) => {
      btn.addEventListener("click", () => setModalSpeed(parseFloat(btn.dataset.rate)));
    });
  }

  document.querySelectorAll(".video-thumb[data-video-src]").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const src = thumb.getAttribute("data-video-src");
      const title = thumb.getAttribute("data-video-title") || "Autonomous Rollout";
      modalTitle.textContent = title;
      modalBody.classList.remove("image-mode");
      modalControls.style.display = "flex";
      modalBody.innerHTML = "";
      const video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.loop = true;
      video.playsInline = true;
      modalBody.appendChild(video);
      activeModalVideo = video;
      setModalSpeed(1);
      backdrop.classList.add("open");
      document.body.style.overflow = "hidden";
    });
  });

  document.querySelectorAll("img[data-zoom-title]").forEach((img) => {
    img.addEventListener("click", () => {
      modalTitle.textContent = img.getAttribute("data-zoom-title") || "Figure";
      modalBody.classList.add("image-mode");
      modalControls.style.display = "none";
      modalBody.innerHTML = "";
      const zoomed = document.createElement("img");
      zoomed.src = img.src;
      zoomed.alt = img.alt;
      modalBody.appendChild(zoomed);
      backdrop.classList.add("open");
      document.body.style.overflow = "hidden";
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop.classList.contains("open")) closeModal();
  });

  // 5. Copy BibTeX button
  const copyBtn = document.getElementById("copy-bibtex");
  const bibCode = document.getElementById("bibtex-code");
  if (copyBtn && bibCode) {
    copyBtn.addEventListener("click", () => {
      const text = bibCode.textContent.trim();
      navigator.clipboard
        .writeText(text)
        .then(() => {
          const orig = copyBtn.textContent;
          copyBtn.textContent = "Copied!";
          setTimeout(() => {
            copyBtn.textContent = orig;
          }, 1800);
        })
        .catch(() => {});
    });
  }

  // 6. Active navbar link highlight on scroll
  const navLinks = document.querySelectorAll(".nav-links a[href^='#']");
  const sections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if (sections.length > 0 && "IntersectionObserver" in window) {
    const secObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((a) =>
              a.classList.toggle("active", a.getAttribute("href") === "#" + id)
            );
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    sections.forEach((s) => secObserver.observe(s));
  }
})();

(function () {
  "use strict";

  // 7. Interactive 60 FPS Synchronized Training Engagement Visualizer
  const dataMap = window.IMPEL_ENGAGEMENT_DATA;
  const video = document.getElementById("readout-video");
  const canvas = document.getElementById("readout-canvas");
  const timeBadge = document.getElementById("readout-time-badge");
  const descEl = document.getElementById("readout-task-desc");
  const playBtn = document.getElementById("readout-play-btn");
  const taskBtns = document.querySelectorAll("[data-readout-task]");
  const rateBtns = document.querySelectorAll("[data-readout-rate]");

  if (!dataMap || !video || !canvas) return;

  const LANES = [
    { key: "Torso", color: "#E8A044", rgb: "232,160,68" },
    { key: "Arms", color: "#53A66B", rgb: "83,166,107" },
    { key: "Wrists", color: "#9670BF", rgb: "150,112,191" },
    { key: "Hands", color: "#D96965", rgb: "217,105,101" },
    { key: "Base", color: "#4387D5", rgb: "67,135,213" },
  ];

  let currentKey = "XMoveBendPick";
  let currentRate = 1.0;
  let isDragging = false;
  let plotBounds = { x0: 76, x1: 420, y0: 14, y1: 280 };

  function interpValue(arr, tArr, t) {
    if (!arr || arr.length === 0) return 0;
    if (t <= tArr[0]) return arr[0];
    const last = tArr.length - 1;
    if (t >= tArr[last]) return arr[last];
    let lo = 0;
    let hi = last;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (tArr[mid] <= t) lo = mid;
      else hi = mid;
    }
    const span = tArr[hi] - tArr[lo] || 1e-6;
    const f = (t - tArr[lo]) / span;
    return arr[lo] + f * (arr[hi] - arr[lo]);
  }

  function drawChart() {
    const entry = dataMap[currentKey];
    if (!entry) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(260, Math.round(rect.width));
    const cssH = Math.max(260, Math.round(rect.height));
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const padL = 70;
    const padR = 54;
    const padT = 14;
    const padB = 28;
    const x0 = padL;
    const x1 = cssW - padR;
    const y0 = padT;
    const y1 = cssH - padB;
    plotBounds = { x0, x1, y0, y1 };

    const tArr = entry.t;
    const tMax = entry.duration || tArr[tArr.length - 1] || 1;
    const curT = Math.min(tMax, Math.max(0, video.currentTime || 0));
    const frac = Math.min(1, Math.max(0, curT / tMax));
    const cx = x0 + frac * (x1 - x0);

    if (timeBadge) {
      timeBadge.textContent = "t = " + curT.toFixed(2) + " s";
    }

    const activeParts = Array.isArray(entry.active_parts) ? entry.active_parts : LANES.map((l) => l.key);
    const activeLanes = LANES.filter((l) => activeParts.includes(l.key));
    const laneH = (y1 - y0) / activeLanes.length;
    const plotH = laneH * 0.72;

    // Subtle vertical grid lines every 2s
    const step = tMax > 10 ? 2 : 1;
    ctx.strokeStyle = "#eef2f6";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#64748b";
    ctx.font = "500 11px Inter, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let ts = 0; ts <= tMax + 1e-6; ts += step) {
      const gx = x0 + (ts / tMax) * (x1 - x0);
      ctx.beginPath();
      ctx.moveTo(gx, y0);
      ctx.lineTo(gx, y1);
      ctx.stroke();
      const label = ts + step > tMax ? ts + " s" : String(ts);
      ctx.fillText(label, gx, y1 + 8);
    }

    // Draw only the active lanes for this task
    activeLanes.forEach((lane, idx) => {
      const vals = entry[lane.key];
      const baseY = y0 + (idx + 1) * laneH - laneH * 0.14;

      // Baseline
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, baseY);
      ctx.lineTo(x1, baseY);
      ctx.stroke();

      // Left channel label
      ctx.fillStyle = lane.color;
      ctx.font = "700 12.5px Inter, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(lane.key, x0 - 12, baseY - plotH * 0.45);

      // Dim full curve (future preview)
      ctx.beginPath();
      for (let i = 0; i < tArr.length; i++) {
        const px = x0 + (tArr[i] / tMax) * (x1 - x0);
        const py = baseY - vals[i] * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "rgba(" + lane.rgb + ", 0.30)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Vivid filled + stroked curve up to playhead (clipped cleanly at cx)
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0 + idx * laneH, Math.max(0, cx - x0), laneH);
      ctx.clip();

      ctx.beginPath();
      ctx.moveTo(x0, baseY);
      for (let i = 0; i < tArr.length; i++) {
        const px = x0 + (tArr[i] / tMax) * (x1 - x0);
        const py = baseY - vals[i] * plotH;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x1, baseY);
      ctx.closePath();
      ctx.fillStyle = "rgba(" + lane.rgb + ", 0.24)";
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < tArr.length; i++) {
        const px = x0 + (tArr[i] / tMax) * (x1 - x0);
        const py = baseY - vals[i] * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();

      // Current dot & live numeric readout on right
      const curVal = interpValue(vals, tArr, curT);
      const dotY = baseY - curVal * plotH;
      ctx.beginPath();
      ctx.arc(cx, dotY, 4.3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = lane.color;
      ctx.stroke();

      ctx.fillStyle = curVal > 0.35 ? lane.color : "#64748b";
      ctx.font = "700 11.5px JetBrains Mono, ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(curVal.toFixed(2), x1 + 10, baseY - plotH * 0.45);
    });

    // Vertical teal playhead
    ctx.strokeStyle = "#197677";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, y0);
    ctx.lineTo(cx, y1);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, y0, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#239a9b";
    ctx.fill();
  }

  function tick() {
    drawChart();
    window.requestAnimationFrame(tick);
  }

  function loadTask(taskKey, autoplay) {
    const entry = dataMap[taskKey];
    if (!entry) return;
    currentKey = taskKey;
    taskBtns.forEach((b) =>
      b.classList.toggle("active", b.getAttribute("data-readout-task") === taskKey)
    );
    if (descEl) descEl.textContent = entry.desc;
    video.poster = entry.poster || "";
    video.src = entry.video;
    video.playbackRate = currentRate;
    video.load();
    if (autoplay) {
      video.play().then(() => {
        if (playBtn) playBtn.textContent = "Pause";
      }).catch(() => {
        if (playBtn) playBtn.textContent = "Play";
      });
    }
    drawChart();
  }

  function scrubToClientX(clientX) {
    const entry = dataMap[currentKey];
    if (!entry) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const f = Math.min(1, Math.max(0, (x - plotBounds.x0) / (plotBounds.x1 - plotBounds.x0)));
    const targetT = f * entry.duration;
    if (isFinite(targetT)) {
      video.currentTime = targetT;
      drawChart();
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    canvas.setPointerCapture(e.pointerId);
    scrubToClientX(e.clientX);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (isDragging) scrubToClientX(e.clientX);
  });
  canvas.addEventListener("pointerup", () => {
    isDragging = false;
  });
  canvas.addEventListener("pointercancel", () => {
    isDragging = false;
  });

  taskBtns.forEach((btn) => {
    btn.addEventListener("click", () => loadTask(btn.getAttribute("data-readout-task"), true));
  });

  rateBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentRate = parseFloat(btn.getAttribute("data-readout-rate")) || 1.0;
      video.playbackRate = currentRate;
      rateBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  if (playBtn) {
    playBtn.addEventListener("click", () => {
      if (video.paused) {
        video.play().catch(() => {});
        playBtn.textContent = "Pause";
      } else {
        video.pause();
        playBtn.textContent = "Play";
      }
    });
  }

  // Viewport autoplay for the synchronized readout video
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            video.playbackRate = currentRate;
            video.play().then(() => {
              if (playBtn) playBtn.textContent = "Pause";
            }).catch(() => {});
          } else {
            video.pause();
            if (playBtn) playBtn.textContent = "Play";
          }
        });
      },
      { threshold: 0.25 }
    );
    obs.observe(video);
  }

  window.addEventListener("resize", drawChart);
  window.requestAnimationFrame(tick);
})();
