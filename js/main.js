/**
 * 《时序雅韵 · 二十四节气数字画卷》主控制器
 */

(function () {
  const TERMS = window.SOLAR_TERMS_DATA || [];
  const THEMES = window.SEASON_THEMES || {};
  const ART = window.SEASON_ART_DATA || {};

  let currentIndex = 2; // 默认从「惊蛰」开卷
  let currentTab = "folklore";
  let autoTourTimer = null;
  let toastTimer = null;

  let particles = null;
  let audio = null;
  let studio = null;

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function applySeasonTheme(season) {
    const th = THEMES[season] || THEMES.spring;
    const root = document.documentElement;
    root.style.setProperty("--paper", th.paper);
    root.style.setProperty("--paper-deep", th.paperDeep);
    root.style.setProperty("--ink", th.ink);
    root.style.setProperty("--ink-soft", th.inkSoft);
    root.style.setProperty("--accent", th.accent);
    root.style.setProperty("--accent-2", th.accent2);
    root.style.setProperty("--seal", th.seal);
    root.style.setProperty("--border", th.border);
    root.style.setProperty("--panel-bg", th.panelBg);
    root.style.setProperty("--gradient-overlay", th.gradientOverlay);

    document.querySelectorAll(".art-layer").forEach((layer) => {
      layer.classList.toggle("active", layer.dataset.season === season);
    });

    document.querySelectorAll(".season-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.season === season);
    });

    $("artwork-caption-title").textContent = `${th.name} · ${th.subtitle}`;
    if (particles) particles.setSeason(season);
  }

  function renderCultureBody(term) {
    const body = $("culture-body");
    body.textContent = currentTab === "wellness" ? term.wellness : term.folklore;
    document.querySelectorAll(".culture-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tab === currentTab);
    });
  }

  function syncAudioButtonUI(isOn) {
    const btn = $("btn-audio");
    btn.classList.toggle("is-active", isOn);
    btn.textContent = isOn ? "聆音：开" : "聆音：关";
  }

  function selectTerm(index, silentAudio = false) {
    const len = TERMS.length;
    currentIndex = ((index % len) + len) % len;
    const term = TERMS[currentIndex];
    if (!term) return;

    applySeasonTheme(term.season);

    const soundLabel = term.soundscape?.label || "四时清音";
    $("artwork-caption-sub").textContent = `此候声景 · ${soundLabel}`;

    const hero = $("editorial-panel");
    hero.classList.remove("term-swap-anim");
    void hero.offsetWidth;
    hero.classList.add("term-swap-anim");

    $("term-title").textContent = term.name;
    $("term-pinyin").textContent = term.pinyin;
    $("term-season-seal").textContent = `${term.seasonName}令`;
    $("term-date").textContent = term.dateRange;
    $("term-longitude").textContent = term.longitude;
    $("term-seq").textContent = `${String(term.index + 1).padStart(2, "0")} / 24`;

    $("poem-lines").innerHTML = term.poem.lines.map((l) => `<div>${l}</div>`).join("");
    $("poem-source").textContent = `—— ${term.poem.author} ${term.poem.title}`;

    const phenoWrap = $("phenology-row");
    phenoWrap.innerHTML = term.phenology
      .map((line, i) => {
        const labels = ["初候", "二候", "三候"];
        const text = line.replace(/^[一二三]候/, "");
        return `
          <div class="phenology-chip">
            <span class="phenology-label">${labels[i] || `第${i + 1}候`}</span>
            <span class="phenology-text">${text}</span>
          </div>`;
      })
      .join("");

    renderCultureBody(term);

    const swatches = $("palette-swatches");
    swatches.innerHTML = term.palette
      .map(
        (p) => `
        <button type="button" class="swatch-btn" data-hex="${p.hex}" data-name="${p.name}" title="${p.desc}">
          <span class="swatch-dot" style="background:${p.hex}"></span>
          <span class="swatch-info">
            <span class="swatch-name">${p.name}</span>
            <span class="swatch-hex">${p.hex}</span>
          </span>
        </button>`
      )
      .join("");

    swatches.querySelectorAll(".swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hex = btn.dataset.hex;
        const name = btn.dataset.name;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(hex).catch(() => {});
        }
        showToast(`已复制传统色「${name}」 ${hex}`);
        if (audio) audio.playInkPluck(Math.random());
      });
    });

    document.querySelectorAll(".term-node").forEach((node) => {
      const active = Number(node.dataset.index) === currentIndex;
      node.classList.toggle("active", active);
      if (active) {
        node.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });

    if (studio) studio.syncTerm(term);
    if (!silentAudio && audio) audio.playTerm(term);
  }

  function buildRibbon() {
    const ribbon = $("term-ribbon");
    ribbon.innerHTML = "";
    let lastSeason = "";
    TERMS.forEach((t, idx) => {
      if (t.season !== lastSeason) {
        const div = document.createElement("span");
        div.className = "season-divider";
        div.textContent = t.seasonName;
        ribbon.appendChild(div);
        lastSeason = t.season;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "term-node";
      btn.dataset.index = String(idx);
      btn.innerHTML = `
        <span class="term-node-idx">${String(idx + 1).padStart(2, "0")}</span>
        <span class="term-node-name">${t.name}</span>
        <span class="term-node-deg">${t.longitude}</span>`;
      btn.addEventListener("click", () => selectTerm(idx));
      ribbon.appendChild(btn);
    });
  }

  function populateArtLayers() {
    ["spring", "summer", "autumn", "winter"].forEach((season) => {
      const el = $(`art-${season}`);
      if (el && ART[season]) {
        el.style.backgroundImage = `url("${ART[season]}")`;
      }
    });
  }

  function initParallax() {
    const layers = Array.from(document.querySelectorAll(".art-layer"));
    window.addEventListener(
      "pointermove",
      (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * -18;
        const ny = (e.clientY / window.innerHeight - 0.5) * -12;
        layers.forEach((el) => {
          el.style.transform = `scale(1.035) translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
        });
      },
      { passive: true }
    );
  }

  function openDrawer(drawerId) {
    closeAllDrawers();
    $("drawer-backdrop").classList.add("open");
    $(drawerId).classList.add("open");
  }

  function closeAllDrawers() {
    $("drawer-backdrop").classList.remove("open");
    document.querySelectorAll(".drawer").forEach((d) => d.classList.remove("open"));
  }

  function toggleAutoTour() {
    const btn = $("btn-tour");
    if (autoTourTimer) {
      clearInterval(autoTourTimer);
      autoTourTimer = null;
      btn.classList.remove("is-active");
      btn.textContent = "自动漫游";
      showToast("已停止自动漫游");
    } else {
      btn.classList.add("is-active");
      btn.textContent = "停止漫游";
      showToast("已开启二十四节气自动漫游");
      autoTourTimer = setInterval(() => {
        selectTerm(currentIndex + 1);
      }, 4800);
    }
  }

  function init() {
    populateArtLayers();
    buildRibbon();

    particles = new window.SeasonalParticleEngine($("atmosphere-canvas"));
    audio = new window.PentatonicAudioEngine();
    studio = new window.AIPostcardStudio({
      canvas: $("postcard-canvas"),
      getCurrentTerm: () => TERMS[currentIndex],
      onToast: showToast
    });

    $("curtain-enter-btn").addEventListener("click", () => {
      $("opening-curtain").classList.add("hidden");
      showToast("欢迎入画 · 可使用 ← → 键漫游二十四节气");
    });

    const seasonFirstIndex = { spring: 2, summer: 9, autumn: 15, winter: 20 };
    document.querySelectorAll(".season-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = seasonFirstIndex[btn.dataset.season] ?? 0;
        selectTerm(idx);
      });
    });

    document.querySelectorAll(".culture-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        currentTab = tab.dataset.tab;
        renderCultureBody(TERMS[currentIndex]);
      });
    });

    $("ribbon-prev").addEventListener("click", () => selectTerm(currentIndex - 1));
    $("ribbon-next").addEventListener("click", () => selectTerm(currentIndex + 1));
    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.key === "ArrowLeft") selectTerm(currentIndex - 1);
      if (e.key === "ArrowRight") selectTerm(currentIndex + 1);
      if (e.key === "Escape") closeAllDrawers();
    });

    $("btn-audio").addEventListener("click", () => {
      const term = TERMS[currentIndex];
      const on = audio.toggle(term);
      syncAudioButtonUI(on);
      showToast(on ? `正在聆听【${term.name}】声景：${term.soundscape?.label || ""}` : "已关闭节气声景");
    });

    $("stage-play-sound").addEventListener("click", () => {
      const term = TERMS[currentIndex];
      if (audio.ensureEnabledAndPlay(term)) {
        syncAudioButtonUI(true);
        showToast(`正在聆听【${term.name}】声景：${term.soundscape?.label || ""}`);
      }
    });

    $("btn-tour").addEventListener("click", toggleAutoTour);

    $("btn-studio").addEventListener("click", () => openDrawer("studio-drawer"));
    $("stage-open-studio").addEventListener("click", () => openDrawer("studio-drawer"));
    $("drawer-backdrop").addEventListener("click", closeAllDrawers);
    $("studio-close").addEventListener("click", closeAllDrawers);

    initParallax();
    selectTerm(currentIndex, true);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
