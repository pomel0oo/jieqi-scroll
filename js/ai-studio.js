/**
 * 雅笺题赠工坊
 * 根据当前节气物候、传统色谱、心境寄语与体裁雅致拟句，
 * 并实时渲染 1080×1620 宣纸裱框画笺（支持双击 file:// 无跨域导出 PNG）。
 */

(function () {
  const MOODS = ["岁安喜乐", "学业精进", "清欢自适", "思乡怀远", "山河壮阔"];
  const STYLES = ["七言雅句", "四言古韵", "现代新中式"];

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function pick(arr, seed, offset = 0) {
    return arr[(seed + offset) % arr.length];
  }

  function composePoem(term, mood, style, keyword) {
    const kw = (keyword || "").trim();
    const img1 = kw || term.imagery[0] || term.name;
    const img2 = term.imagery[1] || "微风";
    const img3 = term.imagery[2] || "清韵";
    const col1 = term.palette[0]?.name || "青绿";
    const col2 = term.palette[1]?.name || "宣白";
    const hou = (term.phenology[0] || "").replace(/^一候/, "");
    const seed = hashSeed(`${term.id}|${mood}|${style}|${kw}`);

    const moodClosing7 = {
      "岁安喜乐": [
        `岁岁清宁逢${term.name}，人间灯火尽安康。`,
        `不负${col1}好时节，山河无恙岁常安。`,
        `且共${img2}盈清酿，四时顺遂喜气长。`
      ],
      "学业精进": [
        `潜心问道逢${term.name}，砚池墨暖志凌云。`,
        `步履从容向远道，笔底生花自有春。`,
        `静待芳华开新境，万里鹏程自此寻。`
      ],
      "清欢自适": [
        `一盏清茶对${col1}，闲看云影过窗前。`,
        `半卷诗书留余白，人间有味是清欢。`,
        `不争朝暮尘嚣事，独揽${term.name}半日闲。`
      ],
      "思乡怀远": [
        `万里清光照${img1}，不知故里近何如。`,
        `尺素难书${term.name}意，梦随明月过庭除。`,
        `天涯共此${col2}色，归期不远寄相思。`
      ],
      "山河壮阔": [
        `万里${col1}开画卷，长风直上九重天。`,
        `${term.name}一启千山应，天地浩然入眼前。`,
        `莫道时序匆匆去，胸中有壑气自雄。`
      ]
    };

    const moodClosing4 = {
      "岁安喜乐": ["岁岁清安，喜乐常伴。", "四时有序，福暖人间。"],
      "学业精进": ["笃行不怠，日新其德。", "砚海沉心，凌云可期。"],
      "清欢自适": ["静观万物，自在清欢。", "素纸留白，心安即乡。"],
      "思乡怀远": ["山河阻隔，明月同辉。", "寄意鸿雁，遥祝安好。"],
      "山河壮阔": ["气象万千，行稳致远。", "天地大美，生生不息。"]
    };

    if (style === "七言雅句") {
      const openings = [
        `${img1}入画染${col1}，${term.name}清风送雅音。`,
        `时序流转又${term.name}，${img1}${img2}两相宜。`,
        `${col1}轻染旧宣纸，${term.name}风来动${img3}。`
      ];
      return `${pick(openings, seed)}\n${pick(moodClosing7[mood] || moodClosing7["岁安喜乐"], seed, 1)}`;
    }

    if (style === "四言古韵") {
      return [
        `${term.name}既至，${hou}。`,
        `${img1}映${col1}，${img2}入眸。`,
        `调以${col2}，写我心忧。`,
        pick(moodClosing4[mood] || moodClosing4["岁安喜乐"], seed, 2)
      ].join("\n");
    }

    return [
      `太阳行至黄经 ${term.longitude}，`,
      `「${hou}」轻轻叩开${term.seasonName}日窗棂。`,
      `我以一抹${col1}，`,
      `收藏${img1}与${img2}的呼吸——`,
      mood === "学业精进" ? "愿所有沉潜的时光，终将如草木破土般发光。"
        : mood === "清欢自适" ? "慢下来，给这一季留一角温润的留白。"
        : mood === "思乡怀远" ? "风从故乡的方向来，替我问候那盏常亮的灯。"
        : mood === "山河壮阔" ? "看天地铺展巨卷，心怀星海向光而行。"
        : "愿此间烟火可亲，岁岁平安喜乐。"
    ].join("\n");
  }

  class AIPostcardStudio {
    constructor(opts) {
      this.canvas = opts.canvas;
      this.ctx = this.canvas.getContext("2d");
      this.getCurrentTerm = opts.getCurrentTerm;
      this.onToast = opts.onToast || (() => {});

      this.state = {
        mood: MOODS[0],
        style: STYLES[0],
        keyword: "",
        signature: "清风砚主",
        sealText: "时序雅韵",
        poem: ""
      };

      this.imageCache = {};
      this.typingTimer = null;
      this.bindElements();
      this.renderChips();
      this.preloadImages();
    }

    bindElements() {
      this.elMoodChips = document.getElementById("studio-mood-chips");
      this.elStyleChips = document.getElementById("studio-style-chips");
      this.elKeyword = document.getElementById("studio-keyword");
      this.elSignature = document.getElementById("studio-signature");
      this.elSealText = document.getElementById("studio-seal-text");
      this.elGenerateBtn = document.getElementById("studio-generate-btn");
      this.elExportBtn = document.getElementById("studio-export-btn");
      this.elPoemText = document.getElementById("studio-poem-text");
      this.elPoemMeta = document.getElementById("studio-poem-meta");
      this.elPhenologyNote = document.getElementById("studio-phenology-note");
      this.elTermLabel = document.getElementById("studio-term-label");

      this.elKeyword.addEventListener("input", () => {
        this.state.keyword = this.elKeyword.value;
      });
      this.elSignature.addEventListener("input", () => {
        this.state.signature = this.elSignature.value.trim() || "清风砚主";
        this.drawPostcard();
      });
      this.elSealText.addEventListener("input", () => {
        this.state.sealText = this.elSealText.value.trim() || "雅韵";
        this.drawPostcard();
      });

      this.elGenerateBtn.addEventListener("click", () => this.generatePoem());
      this.elExportBtn.addEventListener("click", () => this.exportPng());
    }

    renderChips() {
      this.elMoodChips.innerHTML = "";
      MOODS.forEach((m) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "select-chip" + (this.state.mood === m ? " active" : "");
        b.textContent = m;
        b.addEventListener("click", () => {
          this.state.mood = m;
          this.renderChips();
        });
        this.elMoodChips.appendChild(b);
      });

      this.elStyleChips.innerHTML = "";
      STYLES.forEach((s) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "select-chip" + (this.state.style === s ? " active" : "");
        b.textContent = s;
        b.addEventListener("click", () => {
          this.state.style = s;
          this.renderChips();
        });
        this.elStyleChips.appendChild(b);
      });
    }

    preloadImages() {
      const data = window.SEASON_ART_DATA || {};
      Object.keys(data).forEach((season) => {
        const img = new Image();
        img.onload = () => {
          this.imageCache[season] = img;
          const term = this.getCurrentTerm();
          if (term && term.season === season) {
            this.drawPostcard();
          }
        };
        img.src = data[season];
      });
    }

    syncTerm(term) {
      if (this.elTermLabel) {
        this.elTermLabel.textContent = `当前节气：${term.name} · 太阳黄经 ${term.longitude}`;
      }
      if (this.elPhenologyNote) {
        const soundLabel = term.soundscape?.label || "四时清音";
        const colorNames = term.palette.map((p) => `${p.name}（${p.hex}）`).join(" · ");
        this.elPhenologyNote.innerHTML = `
          <div><strong>传统三候：</strong>${term.phenology.join("，")}</div>
          <div><strong>此候声景：</strong>${soundLabel}</div>
          <div><strong>设色参照：</strong>${colorNames}</div>`;
      }
      const poem = composePoem(term, this.state.mood, this.state.style, this.state.keyword);
      this.applyResult(poem, false);
    }

    generatePoem() {
      const term = this.getCurrentTerm();
      const poem = composePoem(term, this.state.mood, this.state.style, this.state.keyword);
      this.applyResult(poem, true);
    }

    applyResult(poem, animate) {
      this.state.poem = poem;
      const term = this.getCurrentTerm();
      this.elPoemMeta.textContent = `${term.name} · ${this.state.style} · ${this.state.mood}`;

      if (this.typingTimer) {
        clearInterval(this.typingTimer);
        this.typingTimer = null;
      }

      if (animate) {
        let idx = 0;
        this.elPoemText.textContent = "";
        this.typingTimer = setInterval(() => {
          idx += 2;
          this.elPoemText.textContent = poem.slice(0, idx);
          if (idx >= poem.length) {
            clearInterval(this.typingTimer);
            this.typingTimer = null;
          }
        }, 28);
      } else {
        this.elPoemText.textContent = poem;
      }

      this.drawPostcard();
    }

    drawVerticalText(ctx, text, startX, startY, lineHeight, colGap, maxCharsPerCol = 10) {
      const clauses = [];
      text.split(/\n+/).forEach((raw) => {
        const parts = raw.trim().match(/[^，。；！？、]+[，。；！？、]?/g);
        if (parts) {
          parts.forEach((p) => {
            const s = p.trim();
            if (s) clauses.push(s);
          });
        }
      });

      let colIndex = 0;
      const limit = 7;
      if (clauses.length > limit) clauses.length = limit;

      clauses.forEach((clause) => {
        const chars = Array.from(clause);
        let row = 0;
        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          const isPunct = "，。、；：！？".includes(ch);
          if (row >= maxCharsPerCol && !isPunct) {
            colIndex++;
            row = 0;
          }
          const x = startX - colIndex * colGap;
          const y = startY + row * lineHeight;
          if (isPunct) {
            ctx.fillText(ch, x + lineHeight * 0.28, y - lineHeight * 0.22);
          } else {
            ctx.fillText(ch, x, y);
          }
          row++;
        }
        colIndex++;
      });
    }

    drawCarvedSeal(ctx, x, y, size, text, color) {
      const clean = (text || "雅韵").replace(/\s+/g, "").slice(0, 4);
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, size, size, 6);
      ctx.fill();

      ctx.strokeStyle = "#FAF5EB";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x + 6, y + 6, size - 12, size - 12, 3);
      ctx.stroke();

      ctx.fillStyle = "#FAF5EB";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (clean.length <= 2) {
        ctx.font = `700 ${Math.round(size * 0.34)}px "Noto Serif SC", "Songti SC", "SimSun", serif`;
        if (clean.length === 1) {
          ctx.fillText(clean, x + size / 2, y + size / 2 + 2);
        } else {
          ctx.fillText(clean[0], x + size / 2, y + size * 0.32);
          ctx.fillText(clean[1], x + size / 2, y + size * 0.69);
        }
      } else {
        ctx.font = `700 ${Math.round(size * 0.30)}px "Noto Serif SC", "Songti SC", "SimSun", serif`;
        const padX = size * 0.31;
        const padY = size * 0.31;
        ctx.fillText(clean[0], x + size - padX, y + padY);
        ctx.fillText(clean[1], x + size - padX, y + size - padY);
        ctx.fillText(clean[2], x + padX, y + padY);
        if (clean[3]) ctx.fillText(clean[3], x + padX, y + size - padY);
      }
      ctx.restore();
    }

    drawPostcard() {
      const term = this.getCurrentTerm();
      if (!term) return;
      const theme = window.SEASON_THEMES[term.season] || window.SEASON_THEMES.spring;
      const ctx = this.ctx;
      const W = 1080;
      const H = 1620;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = theme.paper;
      ctx.fillRect(0, 0, W, H);

      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, "rgba(255,255,255,0.28)");
      bgGrad.addColorStop(1, "rgba(180,165,135,0.12)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 3;
      ctx.strokeRect(42, 42, W - 84, H - 84);
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(54, 54, W - 108, H - 108);
      ctx.globalAlpha = 1;

      const artX = 76;
      const artY = 76;
      const artW = W - 152;
      const artH = 680;
      ctx.save();
      ctx.beginPath();
      ctx.rect(artX, artY, artW, artH);
      ctx.clip();

      const img = this.imageCache[term.season];
      if (img) {
        const iw = img.naturalWidth || 1600;
        const ih = img.naturalHeight || 900;
        const scale = Math.max(artW / iw, artH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = artX + (artW - dw) * 0.85;
        const dy = artY + (artH - dh) * 0.48;
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = theme.paperDeep;
        ctx.fillRect(artX, artY, artW, artH);
      }

      const mist = ctx.createLinearGradient(0, artY + artH - 130, 0, artY + artH);
      mist.addColorStop(0, "rgba(244,241,232,0)");
      mist.addColorStop(1, theme.paper);
      ctx.fillStyle = mist;
      ctx.fillRect(artX, artY + artH - 130, artW, 130);
      ctx.restore();

      ctx.strokeStyle = "rgba(40, 46, 42, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(artX, artY, artW, artH);

      ctx.save();
      ctx.fillStyle = "rgba(250, 247, 240, 0.82)";
      ctx.beginPath();
      ctx.roundRect(artX + 24, artY + 24, 248, 46, 23);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.font = `600 21px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`黄经 ${term.longitude}  ·  ${term.dateRange}`, artX + 44, artY + 47);
      ctx.restore();

      const titleX = W - 150;
      const titleY = 835;
      ctx.save();
      ctx.fillStyle = theme.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = `700 112px "Noto Serif SC", "Songti SC", "STSong", serif`;
      Array.from(term.name).forEach((ch, idx) => {
        ctx.fillText(ch, titleX, titleY + idx * 128);
      });

      ctx.fillStyle = theme.inkSoft;
      ctx.font = `500 22px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillText(term.pinyin, titleX, titleY + Array.from(term.name).length * 128 + 18);
      ctx.fillStyle = theme.accent;
      ctx.font = `600 24px "Noto Serif SC", "Songti SC", serif`;
      ctx.fillText(`「${term.seasonName} · 节气」`, titleX, titleY + Array.from(term.name).length * 128 + 56);
      ctx.restore();

      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W - 256, 832);
      ctx.lineTo(W - 256, 1298);
      ctx.stroke();

      ctx.save();
      ctx.fillStyle = theme.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const isModern = this.state.style === "现代新中式";
      const poemFont = isModern ? 32 : 39;
      const poemLH = isModern ? 44 : 52;
      const poemGap = isModern ? 64 : 84;
      ctx.font = `500 ${poemFont}px "LXGW WenKai", "Kaiti SC", "STKaiti", "KaiTi", "Noto Serif SC", serif`;
      this.drawVerticalText(ctx, this.state.poem || term.poem.lines.join("\n"), W - 342, 858, poemLH, poemGap, isModern ? 10 : 8);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = theme.inkSoft;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = `500 24px "LXGW WenKai", "Kaiti SC", "KaiTi", serif`;
      const sigChars = Array.from(`${this.state.signature}题`);
      sigChars.slice(0, 8).forEach((ch, idx) => {
        ctx.fillText(ch, 152, 865 + idx * 32);
      });
      ctx.restore();

      this.drawCarvedSeal(ctx, 110, 1168, 86, this.state.sealText || "雅韵", theme.seal);

      const stripY = 1358;
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(88, stripY - 26);
      ctx.lineTo(W - 88, stripY - 26);
      ctx.stroke();

      term.palette.forEach((p, idx) => {
        const sx = 104 + idx * 298;
        ctx.fillStyle = p.hex;
        ctx.beginPath();
        ctx.arc(sx + 20, stripY + 24, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(30, 38, 34, 0.28)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = theme.ink;
        ctx.font = `600 25px "Noto Serif SC", "Songti SC", serif`;
        ctx.fillText(p.name, sx + 54, stripY + 12);
        ctx.fillStyle = theme.inkSoft;
        ctx.font = `400 18px "PingFang SC", "Microsoft YaHei", sans-serif`;
        ctx.fillText(p.hex, sx + 54, stripY + 38);
      });

      ctx.fillStyle = theme.inkSoft;
      ctx.globalAlpha = 0.72;
      ctx.font = `500 20px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("时序雅韵 · 二十四节气数字画卷", W / 2, 1495);
      ctx.font = `400 16px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillText("四时风物 · 东方美学典藏", W / 2, 1528);
      ctx.globalAlpha = 1;
    }

    exportPng() {
      try {
        this.drawPostcard();
        const term = this.getCurrentTerm();
        const url = this.canvas.toDataURL("image/png");
        const a = document.createElement("a");
        const safeSig = (this.state.signature || "雅韵").replace(/[\\/:*?"<>|]/g, "");
        a.download = `时序雅韵_${term.name}_${safeSig}.png`;
        a.href = url;
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.onToast(`已典藏高清画笺：${a.download}`);
      } catch (err) {
        this.onToast("导出失败：" + (err && err.message ? err.message : "未知错误"));
      }
    }
  }

  window.AIPostcardStudio = AIPostcardStudio;
})();
