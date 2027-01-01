(() => {
  "use strict";

  const STORAGE_KEY = "urcloset_wear_memory_v2";
  const MOBILE_MQ = window.matchMedia("(max-width: 768px)");

  // Fallback manifest in case manifest.json cannot be reached
  const FALLBACK_MANIFEST = {
    orbitVideo: "assets/media/client_orbit360_scrub.mp4",
    looks: [
      {
        id: "client",
        name: "Client Meeting",
        time: "1:30 PM",
        subtitle: "Raw-Indigo Cropped Denim · Sunlit Colonnade",
        meta: "Cropped Raw-Indigo Denim · Oxblood Knit · Citron Pleated Silk · Sunlit Travertine Colonnade",
        thumb: "assets/refs/client_16x9.png",
        still: "assets/refs/client_16x9.png",
        video: "assets/media/client_walk.mp4",
        syncGroup: "colonnade",
        supportsShades: true
      },
      {
        id: "gallery",
        name: "Gallery Opening",
        time: "6:30 PM",
        subtitle: "Draped Burgundy Top · Warm Evening Museum",
        meta: "Draped Burgundy Asymmetric Long-Sleeve · Citron Pleated Silk · Warm Evening Gallery Lighting",
        thumb: "assets/refs/gallery_16x9.png",
        still: "assets/refs/gallery_16x9.png",
        video: "assets/media/gallery_walk.mp4",
        syncGroup: "colonnade",
        supportsShades: false
      },
      {
        id: "restaurant",
        name: "Evening Restaurant",
        time: "7:30 PM",
        subtitle: "Draped Burgundy Top · Warm Amber Dining",
        meta: "Draped Burgundy Asymmetric Top · Citron Pleated Silk · 7:30 PM Candlelit Fine-Dining Interior",
        thumb: "assets/refs/restaurant_16x9_2026-12-21_6ccd.png",
        still: "assets/refs/restaurant_16x9_2026-12-21_6ccd.png",
        video: "assets/media/restaurant_walk.mp4",
        syncGroup: "colonnade",
        supportsShades: false
      },
      {
        id: "market",
        name: "Weekend Market",
        time: "10:30 AM",
        subtitle: "Cobalt Rugby Polo · Red Mary Janes · Paris",
        meta: "Cobalt & Ivory Striped Rugby Polo · Citron Pleated Silk · Glossy Red Mary Janes · Sunlit Flower Market",
        thumb: "assets/refs/market_ref.png",
        still: "assets/refs/market_ref.png",
        video: "assets/media/market_walk_clean.mp4",
        syncGroup: "market",
        supportsShades: false
      },
      {
        id: "rain",
        name: "Rain Walk",
        time: "4:15 PM",
        subtitle: "Vermilion Lacquer Bomber · Rain-Slick Stone",
        meta: "Glossy Vermilion Cropped Rain Bomber · Citron Pleated Silk · Espresso Lug Chelsea Boots · Rain Colonnade",
        thumb: "assets/refs/rain_ref.png",
        still: "assets/refs/rain_ref.png",
        video: "assets/media/rain_walk.mp4",
        syncGroup: "rain",
        supportsShades: false
      }
    ],
    shades: [
      {
        id: "citron",
        label: "Citron",
        fullName: "Citron Silk",
        swatch: "#c9b91b",
        still: "assets/refs/client_16x9.png",
        video: "assets/media/client_walk.mp4"
      },
      {
        id: "emerald",
        label: "Emerald",
        fullName: "Deep Emerald Silk",
        swatch: "#1b6b4c",
        still: "assets/refs/emerald_16x9_2026-12-21_612e.png",
        video: "assets/media/emerald_walk.mp4"
      },
      {
        id: "ivory",
        label: "Ivory",
        fullName: "Champagne Ivory Silk",
        swatch: "#e4dac6",
        still: "assets/refs/ivory_16x9_2026-12-21_ca71.png",
        video: "assets/media/ivory_walk.mp4"
      }
    ]
  };

  // Curated editorial focal crops & occasion taxonomy for all 7 looks
  const LOOK_ENRICHMENT = {
    client: {
      occasions: ["work"],
      focus: "66% 10%",
      shadeId: "citron"
    },
    gallery: {
      occasions: ["gallery", "evening"],
      focus: "66% 10%",
      shadeId: "citron"
    },
    emerald: {
      occasions: ["work", "gallery"],
      focus: "66% 14%",
      shadeId: "emerald"
    },
    ivory: {
      occasions: ["work", "gallery", "evening"],
      focus: "66% 14%",
      shadeId: "ivory"
    },
    restaurant: {
      occasions: ["evening"],
      focus: "66% 10%",
      shadeId: "citron"
    },
    market: {
      occasions: ["weekend"],
      focus: "50% 10%",
      shadeId: "citron"
    },
    rain: {
      occasions: ["work", "weekend"],
      focus: "50% 10%",
      shadeId: "citron"
    }
  };

  const DEFAULT_WEAR_NOTES = [
    {
      id: "note-client-gallery",
      lookId: "gallery",
      title: "Client Meeting → Gallery",
      context: "Nov 14 · 6h worn",
      body: "Waistband held flat through 2h seated meeting; silk pleats rebounded cleanly after coat check; next time pair with lower block heel for cobblestone walk.",
      tags: ["Waist: Flat", "Pleat Recovery: Crisp"],
      builtIn: true
    },
    {
      id: "note-restaurant",
      lookId: "restaurant",
      title: "Evening Restaurant",
      context: "Nov 08 · 3.5h worn",
      body: "Draped burgundy jersey stayed anchored at the collarbone without taping. Under warm tungsten light the citron silk reads burnished gold rather than bright chartreuse.",
      tags: ["Drape: Balanced", "Warm Light"],
      builtIn: true
    },
    {
      id: "note-market",
      lookId: "market",
      title: "Weekend Market",
      context: "Oct 26 · 4h worn",
      body: "Heavy cotton rugby softens the formal pleating for morning errands. Patent Mary Janes kept the hem 3cm clear of damp paving stones.",
      tags: ["Hem: +3cm Clear", "Flat Sole"],
      builtIn: true
    },
    {
      id: "note-rain",
      lookId: "rain",
      title: "Rain Walk",
      context: "Oct 19 · 1.5h worn",
      body: "Cropped lacquer bomber shielded the waistband during squalls; silk hem air-dried in 15 minutes indoors with zero water-spotting after a light steam brush.",
      tags: ["Wet Stone", "Zero Spotting"],
      builtIn: true
    }
  ];

  // DOM References
  const root = document.getElementById("app");
  const stage = document.getElementById("stage");
  const layerA = document.getElementById("layer-a");
  const layerB = document.getElementById("layer-b");
  const posterA = document.getElementById("poster-a");
  const posterB = document.getElementById("poster-b");
  const vidA = document.getElementById("vid-primary");
  const vidB = document.getElementById("vid-buffer");
  const vidCompare = document.getElementById("vid-compare");
  const stillPrimary = document.getElementById("still-primary");
  const stillCompare = document.getElementById("still-compare");
  const compareWrap = document.getElementById("compare-wrap");

  const wipeClipPath = document.getElementById("wipe-silk-clip-path");
  const wipeEdgeSvg = document.getElementById("wipe-edge-svg");
  const wipeEdgeGlow = document.getElementById("wipe-edge-glow");
  const wipeEdgeLine = document.getElementById("wipe-edge-line");

  const compareClipPath = document.getElementById("compare-elastic-clip-path");
  const compareDivider = document.getElementById("compare-divider");
  const compareElasticShadow = document.getElementById("compare-elastic-shadow");
  const compareElasticLine = document.getElementById("compare-elastic-line");
  const compareHitStrip = document.getElementById("compare-hit-strip");
  const compareKnob = document.getElementById("compare-knob");
  const compareTagsAnchor = document.getElementById("compare-tags-anchor");
  const compareLabelLeft = document.getElementById("compare-label-left");
  const compareLabelRight = document.getElementById("compare-label-right");

  const comparePicker = document.getElementById("compare-picker");
  const compareOptions = document.getElementById("compare-options");
  const compareModeHint = document.getElementById("compare-mode-hint");
  const btnCmpStill = document.getElementById("btn-cmp-still");
  const btnCmpMotion = document.getElementById("btn-cmp-motion");

  const lookAccordionEl = document.getElementById("look-accordion");
  const occasionFiltersEl = document.getElementById("occasion-filters");
  const shadeBlock = document.getElementById("shade-block");
  const shadeListEl = document.getElementById("shade-list");
  const shadeNameEl = document.getElementById("shade-name");
  const lookTitleEl = document.getElementById("look-title");
  const lookTimeEl = document.getElementById("look-time");
  const lookMetaEl = document.getElementById("look-meta");
  const syncBadgeEl = document.getElementById("sync-badge");
  const orbitDegEl = document.getElementById("orbit-deg");
  const loadingEl = document.getElementById("stage-loading");

  const btnWearMemory = document.getElementById("btn-wear-memory");
  const memoryCountEl = document.getElementById("memory-count");
  const memoryDrawer = document.getElementById("memory-drawer");
  const drawerSubtitle = document.getElementById("drawer-subtitle");
  const btnCloseDrawer = document.getElementById("btn-close-drawer");
  const memoryListEl = document.getElementById("memory-list");
  const memoryForm = document.getElementById("memory-form");
  const noteLookSelect = document.getElementById("note-look-select");
  const noteContextInput = document.getElementById("note-context-input");
  const noteBodyInput = document.getElementById("note-body-input");

  const replayHud = document.getElementById("replay-hud");
  const replaySegFills = Array.from(document.querySelectorAll(".replay-seg-fill"));
  const replayBeatLabel = document.getElementById("replay-beat-label");
  const replayClock = document.getElementById("replay-clock");
  const replayHeadline = document.getElementById("replay-headline");
  const replayCaptionText = document.getElementById("replay-caption-text");
  const btnReplayPause = document.getElementById("btn-replay-pause");
  const icoReplayPauseUse = document.querySelector("#ico-replay-pause-use use");
  const btnReplaySkip = document.getElementById("btn-replay-skip");
  const btnReplayOpenMemory = document.getElementById("btn-replay-open-memory");
  const btnReplayExit = document.getElementById("btn-replay-exit");

  const btnModeWalk = document.getElementById("btn-mode-walk");
  const btnModeOrbit = document.getElementById("btn-mode-orbit");
  const btnCompare = document.getElementById("btn-compare");
  const btnReplay = document.getElementById("btn-replay");
  const btnPlay = document.getElementById("btn-play");
  const icoPlayUse = document.querySelector("#ico-play-use use");
  const btnSlowmo = document.getElementById("btn-slowmo");
  const btnAudio = document.getElementById("btn-audio");
  const icoAudioUse = document.querySelector("#ico-audio-use use");
  const btnHideUi = document.getElementById("btn-hide-ui");
  const btnShowUi = document.getElementById("btn-show-ui");

  // Runtime layers
  let activeLayer = { wrap: layerA, poster: posterA, vid: vidA };
  let standbyLayer = { wrap: layerB, poster: posterB, vid: vidB };
  let assetPrefix = "";
  let catalogLooks = [];
  let catalogShades = [];
  let orbitVideoUrl = "";
  let activeWipeTween = null;
  let replayTimeline = null;
  let lastTickTs = performance.now();

  const state = {
    mode: "walk", // "walk" | "orbit"
    lookId: "client",
    shadeId: "citron",
    occasion: "all",
    hoveredLookId: null,
    compareOn: false,
    compareKind: "still", // "still" | "motion"
    compareTargetId: null,
    playing: true,
    slowmo: false,
    muted: true,
    drawerOpen: false,
    replayActive: false,
    replayPaused: false,
    orbitDragging: false,
    orbitDragStartX: 0,
    orbitDragStartTime: 0,
    notes: []
  };

  // Elastic spring-damper physics state for Compare divider
  const elastic = {
    targetX: 0.5,
    handleX: 0.5,
    edgeX: 0.5,
    edgeVel: 0,
    handleY: 0.5,
    targetY: 0.5,
    dragging: false,
    k: 0.056, // tactile silk spring stiffness (graceful sculptural bow on drag)
    damping: 0.78 // underdamped settle with subtle organic follow-through
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function prefixAsset(url) {
    if (!url || /^(https?:|data:|\/|\.\.\/)/.test(url)) return url;
    return assetPrefix + url;
  }

  function buildUnifiedCatalog(raw) {
    const rawLooks = raw.looks || [];
    const rawShades = (raw.shades || []).map((s) => ({
      ...s,
      still: prefixAsset(s.still),
      video: prefixAsset(s.video)
    }));

    const mapped = [];
    const findRaw = (id) => rawLooks.find((l) => l.id === id);

    // 1. Client Meeting (Citron)
    const client = findRaw("client");
    if (client) {
      mapped.push({
        ...client,
        thumb: prefixAsset(client.thumb),
        still: prefixAsset(client.still || client.thumb),
        video: prefixAsset(client.video),
        ...LOOK_ENRICHMENT.client
      });
    }

    // 2. Gallery Opening
    const gallery = findRaw("gallery");
    if (gallery) {
      mapped.push({
        ...gallery,
        thumb: prefixAsset(gallery.thumb),
        still: prefixAsset(gallery.still || gallery.thumb),
        video: prefixAsset(gallery.video),
        ...LOOK_ENRICHMENT.gallery
      });
    }

    // 3. Emerald Silk (from real assets/refs/emerald_16x9 + emerald_walk.mp4)
    const emeraldShade = rawShades.find((s) => s.id === "emerald");
    if (emeraldShade) {
      mapped.push({
        id: "emerald",
        name: "Emerald Silk",
        time: "2:15 PM",
        subtitle: "Deep Emerald Pleated Silk · Sunlit Colonnade",
        meta: "Cropped Raw-Indigo Denim · Oxblood Knit · Deep Emerald Pleated Silk · Sunlit Travertine Colonnade",
        thumb: emeraldShade.still,
        still: emeraldShade.still,
        video: emeraldShade.video,
        syncGroup: "colonnade",
        supportsShades: true,
        ...LOOK_ENRICHMENT.emerald
      });
    }

    // 4. Ivory Silk (from real assets/refs/ivory_16x9 + ivory_walk.mp4)
    const ivoryShade = rawShades.find((s) => s.id === "ivory");
    if (ivoryShade) {
      mapped.push({
        id: "ivory",
        name: "Ivory Silk",
        time: "3:00 PM",
        subtitle: "Champagne Ivory Pleated Silk · Sunlit Colonnade",
        meta: "Cropped Raw-Indigo Denim · Oxblood Knit · Champagne Ivory Pleated Silk · Sunlit Travertine Colonnade",
        thumb: ivoryShade.still,
        still: ivoryShade.still,
        video: ivoryShade.video,
        syncGroup: "colonnade",
        supportsShades: true,
        ...LOOK_ENRICHMENT.ivory
      });
    }

    // 5. Evening Restaurant
    const restaurant = findRaw("restaurant");
    if (restaurant) {
      mapped.push({
        ...restaurant,
        name: "Evening Restaurant",
        thumb: prefixAsset(restaurant.thumb),
        still: prefixAsset(restaurant.still || restaurant.thumb),
        video: prefixAsset(restaurant.video),
        ...LOOK_ENRICHMENT.restaurant
      });
    }

    // 6. Weekend Market
    const market = findRaw("market");
    if (market) {
      mapped.push({
        ...market,
        name: "Weekend Market",
        thumb: prefixAsset(market.thumb),
        still: prefixAsset(market.still || market.thumb),
        video: prefixAsset(market.video),
        ...LOOK_ENRICHMENT.market
      });
    }

    // 7. Rain Walk
    const rain = findRaw("rain");
    if (rain) {
      mapped.push({
        ...rain,
        name: "Rain Walk",
        thumb: prefixAsset(rain.thumb),
        still: prefixAsset(rain.still || rain.thumb),
        video: prefixAsset(rain.video),
        ...LOOK_ENRICHMENT.rain
      });
    }

    catalogLooks = mapped;
    catalogShades = rawShades;
    orbitVideoUrl = prefixAsset(raw.orbitVideo || "");
  }

  function getLook(id) {
    return catalogLooks.find((l) => l.id === id) || catalogLooks[0];
  }

  function getShade(id) {
    return catalogShades.find((s) => s.id === id) || catalogShades[0];
  }

  function currentPrimarySource() {
    if (state.mode === "orbit") return orbitVideoUrl;
    const look = getLook(state.lookId);
    return look ? look.video : "";
  }

  function currentPrimaryStill() {
    const look = getLook(state.lookId);
    return look ? look.still || look.thumb : "";
  }

  function currentPrimaryLabel() {
    const look = getLook(state.lookId);
    return look ? look.name : "Client Meeting";
  }

  function getCompareCandidates() {
    return catalogLooks
      .filter((l) => l.syncGroup === "colonnade")
      .map((l) => ({
        id: l.id,
        label: l.name,
        video: l.video,
        still: l.still
      }));
  }

  /* ========================================================================
     1. GSAP 0.65s CURVED SILK WIPE VIDEO & STILL SWAP
     ======================================================================== */
  function setWipeGeometry(progress) {
    // Sweeps right-to-left like a tensioned silk veil
    const xe = 1.12 - progress * 1.24;
    const bow = Math.sin(progress * Math.PI) * 0.19;
    const xm = xe - bow;

    const clipD = [
      `M ${xe.toFixed(4)} 0`,
      `C ${xe.toFixed(4)} 0.24 ${xm.toFixed(4)} 0.26 ${xm.toFixed(4)} 0.5`,
      `C ${xm.toFixed(4)} 0.74 ${xe.toFixed(4)} 0.76 ${xe.toFixed(4)} 1`,
      `L 1.25 1 L 1.25 0 Z`
    ].join(" ");
    wipeClipPath.setAttribute("d", clipD);

    const ex = (xe * 1000).toFixed(1);
    const mx = (xm * 1000).toFixed(1);
    const edgeD = `M ${ex} 0 C ${ex} 240 ${mx} 260 ${mx} 500 C ${mx} 740 ${ex} 760 ${ex} 1000`;
    wipeEdgeGlow.setAttribute("d", edgeD);
    wipeEdgeLine.setAttribute("d", edgeD);
    wipeEdgeSvg.style.opacity = String(Math.sin(progress * Math.PI).toFixed(3));
  }

  let swapSeq = 0;

  function swapMedia(src, stillUrl, { keepTime = false, autoplay = true, animateWipe = true } = {}) {
    if (!src) return;
    if (activeLayer.vid.dataset.src === src) {
      if (autoplay && activeLayer.vid.paused) activeLayer.vid.play().catch(() => {});
      return;
    }

    const mySeq = ++swapSeq;

    // Cancel any in-flight wipe gracefully
    if (activeWipeTween) {
      activeWipeTween.kill();
      activeWipeTween = null;
      standbyLayer.wrap.classList.remove("is-wiping");
      wipeEdgeSvg.style.opacity = "0";
    }

    const prevTime = keepTime && Number.isFinite(activeLayer.vid.currentTime) ? activeLayer.vid.currentTime : 0;
    const incoming = standbyLayer;
    const outgoing = activeLayer;

    incoming.poster.src = stillUrl || "";
    incoming.vid.dataset.src = src;
    incoming.vid.poster = stillUrl || "";
    incoming.vid.muted = state.muted;
    incoming.vid.playbackRate = state.slowmo ? 0.5 : 1.0;
    incoming.vid.loop = true;

    loadingEl.classList.add("is-visible");

    const commitSwap = () => {
      if (mySeq !== swapSeq) return;
      loadingEl.classList.remove("is-visible");
      if (keepTime && prevTime > 0 && Number.isFinite(incoming.vid.duration) && incoming.vid.duration > 0) {
        incoming.vid.currentTime = prevTime % incoming.vid.duration;
      } else {
        incoming.vid.currentTime = 0;
      }
      if (autoplay) {
        incoming.vid.play().catch(() => {});
      }

      const finish = () => {
        if (mySeq !== swapSeq) return;
        incoming.wrap.classList.remove("is-wiping");
        incoming.wrap.classList.add("is-active");
        outgoing.wrap.classList.remove("is-active", "is-wiping");
        outgoing.vid.pause();
        wipeEdgeSvg.style.opacity = "0";
        activeLayer = incoming;
        standbyLayer = outgoing;
        activeWipeTween = null;
        syncCompareClock();
      };

      if (!animateWipe || typeof window.gsap === "undefined" || !outgoing.vid.dataset.src) {
        finish();
        return;
      }

      // Immediate curved silk wipe (0.65s) powered by local vendor/gsap.js
      setWipeGeometry(0);
      incoming.wrap.classList.add("is-wiping");
      const proxy = { p: 0 };
      activeWipeTween = window.gsap.to(proxy, {
        p: 1,
        duration: 0.65,
        ease: "power3.inOut",
        onUpdate: () => setWipeGeometry(proxy.p),
        onComplete: finish
      });
    };

    let fired = false;
    const triggerOnce = () => {
      if (fired || mySeq !== swapSeq) return;
      fired = true;
      incoming.vid.removeEventListener("loadeddata", triggerOnce);
      incoming.vid.removeEventListener("canplay", triggerOnce);
      commitSwap();
    };
    incoming.vid.addEventListener("loadeddata", triggerOnce);
    incoming.vid.addEventListener("canplay", triggerOnce);
    incoming.vid.src = src;
    incoming.vid.load();
    setTimeout(triggerOnce, 160);
  }

  /* ========================================================================
     2. FOLLOW-THROUGH ELASTIC CUBIC-BÉZIER COMPARE DIVIDER
     ======================================================================== */
  function renderElasticCompare() {
    const xm = clamp(elastic.handleX, 0.08, 0.92);
    const bow = clamp(xm - elastic.edgeX, -0.145, 0.145);
    const xe = clamp(xm - bow, 0.04, 0.96);
    const ym = clamp(elastic.handleY, 0.24, 0.76);

    const cy1 = ym * 0.48;
    const cy2 = ym * 0.52;
    const cy3 = ym + (1 - ym) * 0.48;
    const cy4 = ym + (1 - ym) * 0.52;

    const clipD = [
      `M ${xe.toFixed(4)} 0`,
      `C ${xe.toFixed(4)} ${cy1.toFixed(4)} ${xm.toFixed(4)} ${cy2.toFixed(4)} ${xm.toFixed(4)} ${ym.toFixed(4)}`,
      `C ${xm.toFixed(4)} ${cy3.toFixed(4)} ${xe.toFixed(4)} ${cy4.toFixed(4)} ${xe.toFixed(4)} 1`,
      `L 1 1 L 1 0 Z`
    ].join(" ");
    compareClipPath.setAttribute("d", clipD);

    const lineD = [
      `M ${(xe * 1000).toFixed(1)} 0`,
      `C ${(xe * 1000).toFixed(1)} ${(cy1 * 1000).toFixed(1)} ${(xm * 1000).toFixed(1)} ${(cy2 * 1000).toFixed(1)} ${(xm * 1000).toFixed(1)} ${(ym * 1000).toFixed(1)}`,
      `C ${(xm * 1000).toFixed(1)} ${(cy3 * 1000).toFixed(1)} ${(xe * 1000).toFixed(1)} ${(cy4 * 1000).toFixed(1)} ${(xe * 1000).toFixed(1)} 1000`
    ].join(" ");
    compareElasticShadow.setAttribute("d", lineD);
    compareElasticLine.setAttribute("d", lineD);

    compareHitStrip.style.left = `${(xm * 100).toFixed(2)}%`;
    compareKnob.style.left = `${(xm * 100).toFixed(2)}%`;
    compareKnob.style.top = `${(ym * 100).toFixed(2)}%`;
    compareHitStrip.setAttribute("aria-valuenow", String(Math.round(xm * 100)));

    // Subtle rotation cue on knob proportional to elastic bow
    const tiltDeg = clamp(bow * 55, -7, 7);
    compareKnob.style.transform = `translate(-50%, -50%) rotate(${tiltDeg.toFixed(2)}deg)`;

    const isFlexing = Math.abs(bow) > 0.008 || elastic.dragging;
    compareDivider.classList.toggle("is-flexing", isFlexing);

    // Clamp top compare pill anchor so it never collides with Brand Lockup or Wear Memory button
    const w = stage.clientWidth || window.innerWidth;
    const minAnchor = MOBILE_MQ.matches ? 0.5 : Math.min(0.42, 340 / w);
    const maxAnchor = MOBILE_MQ.matches ? 0.5 : Math.max(0.58, (w - 300) / w);
    const pillX = clamp(xe, minAnchor, maxAnchor);
    compareTagsAnchor.style.left = `${(pillX * 100).toFixed(2)}%`;
  }

  function stepElasticPhysics(dtSec) {
    if (!state.compareOn) return;
    const step = clamp(dtSec * 60, 0.25, 2.2);

    if (elastic.dragging) {
      elastic.handleX += (elastic.targetX - elastic.handleX) * clamp(0.48 * step, 0, 1);
      elastic.handleY += (elastic.targetY - elastic.handleY) * clamp(0.24 * step, 0, 1);
    } else {
      elastic.handleX += (elastic.targetX - elastic.handleX) * clamp(0.26 * step, 0, 1);
      elastic.handleY += (0.5 - elastic.handleY) * clamp(0.08 * step, 0, 1);
    }

    // Real spring-damper ODE: top/bottom curtain edges follow the handle with elastic lag
    const force = (elastic.handleX - elastic.edgeX) * elastic.k;
    elastic.edgeVel = (elastic.edgeVel + force * step) * Math.pow(elastic.damping, step);
    elastic.edgeX += elastic.edgeVel * step;

    renderElasticCompare();
  }

  function setElasticTarget(normX, normY, impulseEdgeLag = 0) {
    elastic.targetX = clamp(normX, 0.08, 0.92);
    if (typeof normY === "number") {
      elastic.targetY = clamp(normY, 0.24, 0.76);
    }
    if (impulseEdgeLag) {
      elastic.edgeX = clamp(elastic.edgeX - impulseEdgeLag, 0.04, 0.96);
    }
  }

  function syncCompareClock() {
    if (!state.compareOn || !vidCompare.src) return;
    const activeVid = activeLayer.vid;
    if (Number.isFinite(activeVid.currentTime) && Number.isFinite(vidCompare.duration) && vidCompare.duration > 0) {
      const targetT = activeVid.currentTime % vidCompare.duration;
      if (Math.abs(vidCompare.currentTime - targetT) > 0.08) {
        vidCompare.currentTime = targetT;
      }
    }
    vidCompare.playbackRate = activeVid.playbackRate;
    if (state.compareKind === "motion" && state.playing) {
      if (vidCompare.paused) vidCompare.play().catch(() => {});
    } else if (!vidCompare.paused) {
      vidCompare.pause();
    }
  }

  function setCompareKind(kind) {
    state.compareKind = kind;
    root.dataset.compareKind = kind;
    btnCmpStill.classList.toggle("is-active", kind === "still");
    btnCmpMotion.classList.toggle("is-active", kind === "motion");
    compareModeHint.textContent = kind === "still" ? "Pixel-Locked 2K" : "Dual 1080p Motion";
    if (state.compareOn) {
      stillPrimary.src = currentPrimaryStill();
      if (kind === "motion") {
        syncCompareClock();
      } else {
        vidCompare.pause();
      }
    }
  }

  function setCompareTarget(targetId) {
    const candidates = getCompareCandidates();
    const chosen = candidates.find((c) => c.id === targetId) || candidates.find((c) => c.id !== state.lookId) || candidates[0];
    if (!chosen) return;

    state.compareTargetId = chosen.id;
    compareLabelLeft.textContent = currentPrimaryLabel();
    compareLabelRight.textContent = chosen.label;
    stillPrimary.src = currentPrimaryStill();
    stillCompare.src = chosen.still;

    if (vidCompare.dataset.src !== chosen.video) {
      vidCompare.dataset.src = chosen.video;
      vidCompare.src = chosen.video;
      vidCompare.muted = true;
      vidCompare.loop = true;
      vidCompare.load();
      vidCompare.addEventListener(
        "canplay",
        () => {
          if (state.compareKind === "motion") syncCompareClock();
        },
        { once: true }
      );
    } else if (state.compareKind === "motion") {
      syncCompareClock();
    }
    renderCompareChips();
  }

  function toggleCompare(forceState, { preserveReplay = false } = {}) {
    if (!preserveReplay && state.replayActive) stopCinematicReplay();
    const candidates = getCompareCandidates();
    if (candidates.length < 2) return;

    const next = typeof forceState === "boolean" ? forceState : !state.compareOn;
    state.compareOn = next;
    root.dataset.compare = next ? "on" : "off";
    compareDivider.setAttribute("aria-hidden", String(!next));
    btnCompare.classList.toggle("is-active", next);
    comparePicker.hidden = !next;
    animateAccordionSizes(state.hoveredLookId || state.lookId);

    if (next) {
      if (state.mode !== "walk") setMode("walk", { preserveReplay });
      const cur = getLook(state.lookId);
      if (cur && cur.syncGroup !== "colonnade") {
        selectLook("client", { animateWipe: false, preserveReplay });
      }
      setCompareKind(state.compareKind);
      const fallbackRight = candidates.find((c) => c.id !== state.lookId) || candidates[0];
      const desired = state.compareTargetId && state.compareTargetId !== state.lookId ? state.compareTargetId : fallbackRight.id;
      setCompareTarget(desired);

      // Gentle elastic arrival bow on open
      elastic.handleX = 0.5;
      elastic.targetX = 0.5;
      elastic.edgeX = 0.44;
      elastic.edgeVel = 0;
      elastic.handleY = 0.5;
      elastic.targetY = 0.5;
      renderElasticCompare();
    } else {
      vidCompare.pause();
    }
  }

  // Pointer drag on both hit-strip and knob
  function beginDividerDrag(e) {
    if (!state.compareOn) return;
    if (state.replayActive) stopCinematicReplay();
    elastic.dragging = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateDividerFromPointer(e);
    e.stopPropagation();
  }

  function updateDividerFromPointer(e) {
    if (!elastic.dragging) return;
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setElasticTarget(nx, ny);
  }

  function endDividerDrag(e) {
    if (!elastic.dragging) return;
    elastic.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }

  [compareHitStrip, compareKnob].forEach((el) => {
    el.addEventListener("pointerdown", beginDividerDrag);
    el.addEventListener("pointermove", updateDividerFromPointer);
    el.addEventListener("pointerup", endDividerDrag);
    el.addEventListener("pointercancel", endDividerDrag);
  });

  // Keyboard accessibility for elastic compare divider
  compareHitStrip.addEventListener("keydown", (e) => {
    if (!state.compareOn) return;
    const step = e.shiftKey ? 0.1 : 0.045;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setElasticTarget(elastic.targetX - step, 0.5, -0.025);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setElasticTarget(elastic.targetX + step, 0.5, 0.025);
    } else if (e.key === "Home") {
      e.preventDefault();
      setElasticTarget(0.12, 0.5);
    } else if (e.key === "End") {
      e.preventDefault();
      setElasticTarget(0.88, 0.5);
    }
  });

  /* ========================================================================
     3. EDITORIAL IMAGE ACCORDION + FLIP OCCASION FILTER
     ======================================================================== */
  function animateAccordionSizes(expandedId, { immediate = false } = {}) {
    const items = Array.from(lookAccordionEl.querySelectorAll(".acc-item:not([hidden])"));
    if (!items.length) return;

    const isMobile = MOBILE_MQ.matches;
    const expandedH = state.compareOn ? 84 : 128;
    const collapsedH = state.compareOn ? 30 : 35;
    const targetId = items.some((el) => el.dataset.lookId === expandedId)
      ? expandedId
      : items[0].dataset.lookId;

    items.forEach((el) => {
      const isExp = el.dataset.lookId === targetId;
      el.classList.toggle("is-expanded", isExp);

      if (typeof window.gsap === "undefined" || immediate) {
        if (isMobile) {
          el.style.flexGrow = isExp ? "5.8" : "1";
          el.style.height = "92px";
        } else {
          el.style.height = `${isExp ? expandedH : collapsedH}px`;
          el.style.flexGrow = "";
        }
        return;
      }

      if (isMobile) {
        window.gsap.to(el, {
          flexGrow: isExp ? 5.8 : 1,
          duration: 0.44,
          ease: "expo.out",
          overwrite: "auto"
        });
      } else {
        window.gsap.to(el, {
          height: isExp ? expandedH : collapsedH,
          duration: 0.44,
          ease: "expo.out",
          overwrite: "auto"
        });
      }
    });
  }

  function renderAccordion() {
    lookAccordionEl.innerHTML = "";

    catalogLooks.forEach((look) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "acc-item" + (look.id === state.lookId ? " is-active is-expanded" : "");
      btn.dataset.lookId = look.id;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(look.id === state.lookId));

      btn.innerHTML = `
        <img class="acc-img" src="${look.thumb}" alt="${look.name}" style="object-position: ${look.focus || "66% 18%"}" />
        <span class="acc-scrim" aria-hidden="true"></span>
        <span class="acc-content">
          <span class="acc-top-row">
            <span class="acc-title">${look.name}</span>
            <span class="acc-time">${look.time || ""}</span>
          </span>
          <span class="acc-sub">${look.subtitle}</span>
        </span>
      `;

      btn.addEventListener("pointerenter", () => {
        if (MOBILE_MQ.matches) return;
        state.hoveredLookId = look.id;
        animateAccordionSizes(look.id);
      });

      btn.addEventListener("click", () => {
        if (state.replayActive) stopCinematicReplay();
        selectLook(look.id, { animateWipe: true });
      });

      lookAccordionEl.appendChild(btn);
    });

    lookAccordionEl.addEventListener("pointerleave", () => {
      if (MOBILE_MQ.matches) return;
      state.hoveredLookId = null;
      animateAccordionSizes(state.lookId);
    });

    // Subtle wheel scrubbing across the accordion strip to cycle visible looks
    let wheelLock = 0;
    lookAccordionEl.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) < 12) return;
        const now = performance.now();
        if (now - wheelLock < 260) return;
        const visible = Array.from(lookAccordionEl.querySelectorAll(".acc-item:not([hidden])"));
        if (visible.length < 2) return;
        e.preventDefault();
        wheelLock = now;
        const idx = visible.findIndex((el) => el.dataset.lookId === state.lookId);
        const dir = e.deltaY > 0 ? 1 : -1;
        const nextIdx = (idx + dir + visible.length) % visible.length;
        selectLook(visible[nextIdx].dataset.lookId, { animateWipe: true });
      },
      { passive: false }
    );

    animateAccordionSizes(state.lookId, { immediate: true });
  }

  function applyOccasionFilterFLIP(nextOccasion) {
    if (state.occasion === nextOccasion) return;
    state.occasion = nextOccasion;

    // Update active filter pill
    occasionFiltersEl.querySelectorAll(".filter-pill").forEach((pill) => {
      const active = pill.dataset.occasion === nextOccasion;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-selected", String(active));
    });

    const items = Array.from(lookAccordionEl.querySelectorAll(".acc-item"));

    // FIRST: capture bounding rects of currently visible tiles
    const firstRects = new Map();
    items.forEach((el) => {
      if (!el.hidden) {
        firstRects.set(el, el.getBoundingClientRect());
      }
    });

    // LAST: toggle hidden state according to occasion filter
    const visibleItems = [];
    items.forEach((el) => {
      const look = getLook(el.dataset.lookId);
      const match = nextOccasion === "all" || (look.occasions && look.occasions.includes(nextOccasion));
      el.hidden = !match;
      if (match) visibleItems.push(el);
    });

    // Ensure one visible item is expanded
    const expandedId = visibleItems.some((el) => el.dataset.lookId === state.lookId)
      ? state.lookId
      : visibleItems[0]?.dataset.lookId;
    animateAccordionSizes(expandedId, { immediate: true });

    // INVERT & PLAY via GSAP
    if (typeof window.gsap !== "undefined") {
      visibleItems.forEach((el, idx) => {
        const prev = firstRects.get(el);
        const next = el.getBoundingClientRect();
        if (prev) {
          const dx = prev.left - next.left;
          const dy = prev.top - next.top;
          if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            window.gsap.fromTo(
              el,
              { x: dx, y: dy },
              { x: 0, y: 0, duration: 0.48, ease: "expo.out", clearProps: "transform", overwrite: "auto" }
            );
          }
        } else {
          window.gsap.fromTo(
            el,
            { opacity: 0, y: 12, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.42,
              delay: idx * 0.035,
              ease: "expo.out",
              clearProps: "opacity,transform"
            }
          );
        }
      });
    }
  }

  function selectLook(lookId, { animateWipe = true, preserveReplay = false } = {}) {
    if (!preserveReplay && state.replayActive) stopCinematicReplay();
    const prevLook = getLook(state.lookId);
    const nextLook = getLook(lookId);
    if (!nextLook) return;

    state.lookId = nextLook.id;
    state.shadeId = nextLook.shadeId || "citron";

    if (state.mode !== "walk") {
      setMode("walk", { preserveReplay, skipSwap: true });
    }

    const sameSyncGroup = Boolean(prevLook && nextLook.syncGroup && prevLook.syncGroup === nextLook.syncGroup);
    swapMedia(nextLook.video, nextLook.still, {
      keepTime: sameSyncGroup,
      autoplay: state.playing,
      animateWipe
    });

    // Update accordion active states
    lookAccordionEl.querySelectorAll(".acc-item").forEach((el) => {
      const isAct = el.dataset.lookId === state.lookId;
      el.classList.toggle("is-active", isAct);
      el.setAttribute("aria-selected", String(isAct));
    });
    animateAccordionSizes(state.hoveredLookId || state.lookId);

    updateHeader();
    renderShades();

    if (state.compareOn) {
      compareLabelLeft.textContent = currentPrimaryLabel();
      stillPrimary.src = currentPrimaryStill();
      if (state.compareTargetId === state.lookId) {
        const alt = getCompareCandidates().find((c) => c.id !== state.lookId);
        if (alt) setCompareTarget(alt.id);
      }
    }
  }

  function renderShades() {
    const look = getLook(state.lookId);
    const show = catalogShades.length > 1 && look && look.supportsShades && state.mode === "walk";
    shadeBlock.hidden = !show;
    if (!show) return;

    const currentShade = getShade(state.shadeId);
    shadeNameEl.textContent = currentShade ? currentShade.fullName : "Citron Silk";

    shadeListEl.innerHTML = "";
    catalogShades.forEach((sh) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shade-btn" + (sh.id === state.shadeId ? " is-active" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(sh.id === state.shadeId));
      btn.innerHTML = `<span class="shade-dot" style="background:${sh.swatch}"></span><span>${sh.label}</span>`;
      btn.addEventListener("click", () => {
        if (state.replayActive) stopCinematicReplay();
        const shadeToLookId = sh.id === "citron" ? "client" : sh.id;
        selectLook(shadeToLookId, { animateWipe: true });
      });
      shadeListEl.appendChild(btn);
    });
  }

  function renderCompareChips() {
    const candidates = getCompareCandidates();
    compareOptions.innerHTML = "";
    candidates.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn" + (c.id === state.compareTargetId ? " is-active" : "");
      btn.textContent = c.label;
      btn.addEventListener("click", () => setCompareTarget(c.id));
      compareOptions.appendChild(btn);
    });
  }

  function updateHeader() {
    const look = getLook(state.lookId);
    if (state.mode === "orbit") {
      lookTitleEl.textContent = "360° Atelier Orbit";
      lookTimeEl.textContent = "360°";
      lookMetaEl.textContent = "Drag left or right across the stage to inspect front, profile, and back tailoring.";
      syncBadgeEl.textContent = "Interactive Scrub";
    } else if (look) {
      lookTitleEl.textContent = look.name;
      lookTimeEl.textContent = look.time || "";
      lookMetaEl.textContent = look.meta;
      syncBadgeEl.textContent = look.syncGroup === "colonnade" ? "Mid-Stride Sync" : "Editorial Film";
    }
  }

  function setMode(mode, { preserveReplay = false, skipSwap = false } = {}) {
    if (!preserveReplay && state.replayActive) stopCinematicReplay();
    state.mode = mode;
    root.dataset.mode = mode;
    btnModeWalk.classList.toggle("is-active", mode === "walk");
    btnModeOrbit.classList.toggle("is-active", mode === "orbit");

    if (mode === "orbit" && state.compareOn) {
      toggleCompare(false, { preserveReplay });
    }

    if (!skipSwap) {
      if (mode === "orbit") {
        swapMedia(orbitVideoUrl, currentPrimaryStill(), {
          keepTime: false,
          autoplay: state.playing,
          animateWipe: true
        });
      } else {
        swapMedia(currentPrimarySource(), currentPrimaryStill(), {
          keepTime: false,
          autoplay: state.playing,
          animateWipe: true
        });
      }
    }

    updateHeader();
    renderShades();
  }

  /* ========================================================================
     4. PERSONAL WEAR MEMORY DRAWER (localStorage persistence)
     ======================================================================== */
  function loadWearNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          state.notes = parsed;
          return;
        }
      }
    } catch (_) {}
    state.notes = DEFAULT_WEAR_NOTES.map((n) => ({ ...n }));
  }

  function persistWearNotes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.notes));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function populateNoteLookSelect() {
    noteLookSelect.innerHTML = "";
    catalogLooks.forEach((look) => {
      const opt = document.createElement("option");
      opt.value = look.id;
      opt.textContent = look.name;
      noteLookSelect.appendChild(opt);
    });
  }

  function renderWearMemory() {
    const count = state.notes.length;
    memoryCountEl.textContent = String(count);
    drawerSubtitle.textContent = `Citron Pleated Silk · ${count} logged ${count === 1 ? "wear" : "wears"}`;

    memoryListEl.innerHTML = "";
    state.notes.forEach((note) => {
      const item = document.createElement("article");
      item.className = "memory-entry";
      const tagsHtml = (note.tags || [])
        .map((t) => `<span class="memory-tag">${escapeHtml(t)}</span>`)
        .join("");

      item.innerHTML = `
        <div class="memory-entry-top">
          <h3 class="memory-entry-title">${escapeHtml(note.title)}</h3>
          <span class="memory-entry-date">${escapeHtml(note.context)}</span>
        </div>
        <p class="memory-entry-body">${escapeHtml(note.body)}</p>
        <div class="memory-entry-foot">
          <div class="memory-tags">${tagsHtml}</div>
          <div class="memory-entry-actions">
            <button class="memory-jump-btn" type="button" data-jump-look="${escapeHtml(note.lookId)}">
              <span>View Look</span>
              <svg class="ico" aria-hidden="true"><use href="#ico-arrow-ur" /></svg>
            </button>
            ${
              note.builtIn
                ? ""
                : `<button class="memory-del-btn" type="button" data-del-note="${escapeHtml(note.id)}" aria-label="Delete note">
                     <svg class="ico" aria-hidden="true"><use href="#ico-trash" /></svg>
                   </button>`
            }
          </div>
        </div>
      `;

      const jumpBtn = item.querySelector("[data-jump-look]");
      if (jumpBtn) {
        jumpBtn.addEventListener("click", () => {
          const targetId = jumpBtn.dataset.jumpLook;
          if (note.id === "note-client-gallery") {
            selectLook("client", { animateWipe: false });
            setCompareKind("still");
            setCompareTarget("gallery");
            toggleCompare(true);
          } else {
            if (state.compareOn) toggleCompare(false);
            selectLook(targetId, { animateWipe: true });
          }
          if (MOBILE_MQ.matches) setDrawerOpen(false);
        });
      }

      const delBtn = item.querySelector("[data-del-note]");
      if (delBtn) {
        delBtn.addEventListener("click", () => {
          state.notes = state.notes.filter((n) => n.id !== note.id);
          persistWearNotes();
          renderWearMemory();
        });
      }

      memoryListEl.appendChild(item);
    });
  }

  function setDrawerOpen(open) {
    if (open && state.replayActive) stopCinematicReplay();
    state.drawerOpen = open;
    root.dataset.drawer = open ? "open" : "closed";
    btnWearMemory.setAttribute("aria-expanded", String(open));
    memoryDrawer.setAttribute("aria-hidden", String(!open));

    if (open) {
      memoryDrawer.classList.add("is-open");
      noteLookSelect.value = state.lookId;
      if (typeof window.gsap !== "undefined") {
        window.gsap.to(memoryDrawer, {
          xPercent: 0,
          x: 0,
          duration: 0.48,
          ease: "expo.out",
          overwrite: "auto"
        });
      } else {
        memoryDrawer.style.transform = "translateX(0)";
      }
    } else {
      if (typeof window.gsap !== "undefined") {
        window.gsap.to(memoryDrawer, {
          xPercent: 115,
          duration: 0.36,
          ease: "power3.in",
          overwrite: "auto",
          onComplete: () => {
            if (!state.drawerOpen) memoryDrawer.classList.remove("is-open");
          }
        });
      } else {
        memoryDrawer.style.transform = "translateX(115%)";
        memoryDrawer.classList.remove("is-open");
      }
    }
  }

  memoryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const look = getLook(noteLookSelect.value);
    const contextVal = noteContextInput.value.trim();
    const bodyVal = noteBodyInput.value.trim();
    if (!contextVal || !bodyVal) return;

    const nowDate = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    const newEntry = {
      id: "note-" + Date.now(),
      lookId: look.id,
      title: look.name,
      context: `${nowDate} · ${contextVal}`,
      body: bodyVal,
      tags: ["Personal Note"],
      builtIn: false
    };

    state.notes.unshift(newEntry);
    persistWearNotes();
    renderWearMemory();

    const firstEl = memoryListEl.firstElementChild;
    if (firstEl && typeof window.gsap !== "undefined") {
      window.gsap.fromTo(
        firstEl,
        { opacity: 0, y: -12 },
        { opacity: 1, y: 0, duration: 0.42, ease: "expo.out", clearProps: "opacity,transform" }
      );
    }

    noteContextInput.value = "";
    noteBodyInput.value = "";
  });

  /* ========================================================================
     5. "SHOW ME WHAT CHANGED" 10-SECOND CINEMATIC REPLAY
     ======================================================================== */
  const REPLAY_DURATION = 10.0;
  const BEAT_TIMES = [0, 2.3, 5.2, 7.8, 10.0];

  function updateReplayProgress(elapsed) {
    replayClock.textContent = `${elapsed.toFixed(1).padStart(4, "0")}s / ${REPLAY_DURATION.toFixed(1)}s`;
    replaySegFills.forEach((fill, idx) => {
      const start = BEAT_TIMES[idx];
      const end = BEAT_TIMES[idx + 1];
      const pct = clamp((elapsed - start) / (end - start), 0, 1) * 100;
      fill.style.width = `${pct.toFixed(1)}%`;
    });
  }

  function setReplayCopy(beatLabel, headline, caption, { showMemoryCta = false } = {}) {
    replayBeatLabel.textContent = `${beatLabel} —`;
    replayHeadline.textContent = headline;
    replayCaptionText.textContent = caption;
    btnReplayOpenMemory.hidden = !showMemoryCta;
  }

  function startCinematicReplay() {
    if (state.replayActive) {
      stopCinematicReplay();
      return;
    }

    if (state.drawerOpen) setDrawerOpen(false);
    if (root.dataset.ui === "hidden") setUiHidden(false);
    if (!state.playing) setPlaying(true);

    state.replayActive = true;
    state.replayPaused = false;
    root.dataset.replay = "on";
    btnReplay.classList.add("is-active");
    replayHud.hidden = false;
    icoReplayPauseUse.setAttribute("href", "#ico-pause");

    if (typeof window.gsap !== "undefined") {
      window.gsap.fromTo(
        replayHud,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.42, ease: "expo.out", clearProps: "opacity,transform" }
      );
    }

    // Build 10.0-second 4-beat GSAP choreography
    const tl = window.gsap.timeline({
      onUpdate: () => updateReplayProgress(tl.time()),
      onComplete: () => {
        updateReplayProgress(REPLAY_DURATION);
        // Keep Beat 4 takeaway visible for 2s unless user interacts, then pause cleanly at end
        state.replayPaused = true;
        icoReplayPauseUse.setAttribute("href", "#ico-play");
      }
    });

    const elasticProxy = { x: 0.82 };

    // BEAT 1 (0.0s – 2.3s): 1:30 PM Client Meeting (Jacket On)
    tl.call(() => {
      if (state.compareOn) toggleCompare(false, { preserveReplay: true });
      selectLook("client", { animateWipe: true, preserveReplay: true });
      setReplayCopy(
        "Beat 1 · 1:30 PM Client Meeting",
        "Structured Denim, Jacket On",
        "Cropped raw-indigo denim anchors the citron pleated silk through afternoon client meetings."
      );
    }, null, 0);

    // BEAT 2 (2.3s – 5.2s): Curved Wipe + Elastic Divider Sweep → 6:30 PM Gallery Opening
    tl.call(() => {
      selectLook("client", { animateWipe: false, preserveReplay: true });
      setCompareKind("still");
      setCompareTarget("gallery");
      toggleCompare(true, { preserveReplay: true });
      elastic.handleX = 0.84;
      elastic.targetX = 0.84;
      elastic.edgeX = 0.84;
      elastic.edgeVel = 0;
      elasticProxy.x = 0.84;
      setReplayCopy(
        "Beat 2 · Coat Check → 6:30 PM Gallery",
        "One Jacket Off, Evening Silhouette",
        "Elastic split sweep compares the exact colonnade stride from sunlit meeting to museum opening."
      );
    }, null, 2.3);

    tl.to(
      elasticProxy,
      {
        x: 0.16,
        duration: 1.55,
        ease: "power2.inOut",
        onUpdate: () => setElasticTarget(elasticProxy.x, 0.5)
      },
      2.5
    );
    tl.to(
      elasticProxy,
      {
        x: 0.54,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: () => setElasticTarget(elasticProxy.x, 0.46)
      },
      4.1
    );

    // BEAT 3 (5.2s – 7.8s): Citron → Emerald → Ivory Silk Shade Sweep
    tl.call(() => {
      if (state.compareOn) toggleCompare(false, { preserveReplay: true });
      selectLook("emerald", { animateWipe: true, preserveReplay: true });
      setReplayCopy(
        "Beat 3 · Silk Shade Study",
        "Citron → Deep Emerald Silk",
        "Mid-stride synchronized curved silk wipe preserves posture and light across colorways."
      );
    }, null, 5.2);

    tl.call(() => {
      selectLook("ivory", { animateWipe: true, preserveReplay: true });
      setReplayCopy(
        "Beat 3 · Silk Shade Study",
        "Deep Emerald → Champagne Ivory Silk",
        "Same pleated skirt cadence evaluated in champagne ivory under afternoon travertine light."
      );
    }, null, 6.5);

    // BEAT 4 (7.8s – 10.0s): Wear-Note Memory Takeaway Banner
    tl.call(() => {
      selectLook("gallery", { animateWipe: true, preserveReplay: true });
      const topNote = state.notes[0] || DEFAULT_WEAR_NOTES[0];
      setReplayCopy(
        `Beat 4 · Wear Memory · ${topNote.title}`,
        "Saved Fit & Rebound Takeaway",
        `“${topNote.body}”`,
        { showMemoryCta: true }
      );
    }, null, 7.8);

    // Hold timeline to exact 10.0s mark
    tl.to({}, { duration: 2.2 }, 7.8);

    replayTimeline = tl;
  }

  function stopCinematicReplay() {
    if (!state.replayActive) return;
    if (replayTimeline) {
      replayTimeline.kill();
      replayTimeline = null;
    }
    state.replayActive = false;
    state.replayPaused = false;
    root.dataset.replay = "off";
    btnReplay.classList.remove("is-active");
    replayHud.hidden = true;
    btnReplayOpenMemory.hidden = true;
  }

  btnReplayPause.addEventListener("click", () => {
    if (!replayTimeline) return;
    if (replayTimeline.progress() >= 0.999) {
      replayTimeline.restart();
      state.replayPaused = false;
      icoReplayPauseUse.setAttribute("href", "#ico-pause");
      return;
    }
    state.replayPaused = !state.replayPaused;
    if (state.replayPaused) {
      replayTimeline.pause();
      icoReplayPauseUse.setAttribute("href", "#ico-play");
    } else {
      replayTimeline.resume();
      icoReplayPauseUse.setAttribute("href", "#ico-pause");
    }
  });

  btnReplaySkip.addEventListener("click", () => {
    if (!replayTimeline) return;
    const t = replayTimeline.time();
    const nextBeat = BEAT_TIMES.find((bt) => bt > t + 0.15);
    if (typeof nextBeat === "number" && nextBeat < REPLAY_DURATION) {
      replayTimeline.seek(nextBeat, false);
      if (state.replayPaused) {
        replayTimeline.resume();
        state.replayPaused = false;
        icoReplayPauseUse.setAttribute("href", "#ico-pause");
      }
    } else {
      stopCinematicReplay();
    }
  });

  btnReplayOpenMemory.addEventListener("click", () => {
    stopCinematicReplay();
    setDrawerOpen(true);
  });

  btnReplayExit.addEventListener("click", stopCinematicReplay);

  /* ========================================================================
     6. PLAYBACK, 360° ORBIT SCRUB, SHORTCUTS & MASTER TICK LOOP
     ======================================================================== */
  function setPlaying(play) {
    state.playing = play;
    icoPlayUse.setAttribute("href", play ? "#ico-pause" : "#ico-play");
    btnPlay.setAttribute("aria-label", play ? "Pause playback" : "Resume playback");
    if (play) {
      activeLayer.vid.play().catch(() => {});
      if (state.compareOn && state.compareKind === "motion") {
        vidCompare.play().catch(() => {});
      }
    } else {
      activeLayer.vid.pause();
      vidCompare.pause();
    }
  }

  function setUiHidden(hidden) {
    root.dataset.ui = hidden ? "hidden" : "visible";
  }

  function updateOrbitReadout(t, dur) {
    if (!Number.isFinite(dur) || dur <= 0) return;
    const deg = Math.round(((t % dur) / dur) * 360) % 360;
    let cardinal = "Front";
    if (deg >= 45 && deg < 135) cardinal = "Right Profile";
    else if (deg >= 135 && deg < 225) cardinal = "Back Drape";
    else if (deg >= 225 && deg < 315) cardinal = "Left Profile";
    orbitDegEl.textContent = `${deg}° ${cardinal}`;
  }

  // 360° Orbit pointer scrub
  stage.addEventListener("pointerdown", (e) => {
    if (state.mode !== "orbit") return;
    if (e.target.closest(".atelier-rail, .transport-dock, .studio-topbar, .compare-divider, .memory-drawer, .replay-hud")) {
      return;
    }
    state.orbitDragging = true;
    root.classList.add("is-dragging");
    state.orbitDragStartX = e.clientX;
    state.orbitDragStartTime = activeLayer.vid.currentTime || 0;
    activeLayer.vid.pause();
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!state.orbitDragging || state.mode !== "orbit") return;
    const dur = activeLayer.vid.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const dx = e.clientX - state.orbitDragStartX;
    const deltaT = (dx / 640) * dur;
    let nextT = (state.orbitDragStartTime + deltaT) % dur;
    if (nextT < 0) nextT += dur;
    activeLayer.vid.currentTime = nextT;
    updateOrbitReadout(nextT, dur);
  });

  function endOrbitDrag(e) {
    if (!state.orbitDragging) return;
    state.orbitDragging = false;
    root.classList.remove("is-dragging");
    try {
      stage.releasePointerCapture(e.pointerId);
    } catch (_) {}
    if (state.playing) activeLayer.vid.play().catch(() => {});
  }
  stage.addEventListener("pointerup", endOrbitDrag);
  stage.addEventListener("pointercancel", endOrbitDrag);

  function masterTick(now) {
    const dt = (now - lastTickTs) / 1000;
    lastTickTs = now;

    if (state.mode === "orbit" && !state.orbitDragging && Number.isFinite(activeLayer.vid.duration)) {
      updateOrbitReadout(activeLayer.vid.currentTime, activeLayer.vid.duration);
    }
    if (state.compareOn) {
      stepElasticPhysics(dt);
      if (state.playing && state.compareKind === "motion") {
        syncCompareClock();
      }
    }
    requestAnimationFrame(masterTick);
  }
  requestAnimationFrame(masterTick);

  // Event Bindings
  occasionFiltersEl.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    applyOccasionFilterFLIP(pill.dataset.occasion);
  });

  btnWearMemory.addEventListener("click", () => setDrawerOpen(!state.drawerOpen));
  btnCloseDrawer.addEventListener("click", () => setDrawerOpen(false));

  btnModeWalk.addEventListener("click", () => setMode("walk"));
  btnModeOrbit.addEventListener("click", () => setMode("orbit"));
  btnCompare.addEventListener("click", () => toggleCompare());
  btnCmpStill.addEventListener("click", () => setCompareKind("still"));
  btnCmpMotion.addEventListener("click", () => setCompareKind("motion"));
  btnReplay.addEventListener("click", () => startCinematicReplay());
  btnPlay.addEventListener("click", () => setPlaying(!state.playing));

  btnSlowmo.addEventListener("click", () => {
    state.slowmo = !state.slowmo;
    const rate = state.slowmo ? 0.5 : 1.0;
    activeLayer.vid.playbackRate = rate;
    vidCompare.playbackRate = rate;
    btnSlowmo.textContent = state.slowmo ? "0.5x" : "1.0x";
    btnSlowmo.classList.toggle("is-active", state.slowmo);
  });

  btnAudio.addEventListener("click", () => {
    state.muted = !state.muted;
    activeLayer.vid.muted = state.muted;
    icoAudioUse.setAttribute("href", state.muted ? "#ico-volume-off" : "#ico-volume-on");
    btnAudio.setAttribute("aria-label", state.muted ? "Unmute audio" : "Mute audio");
    btnAudio.classList.toggle("is-active", !state.muted);
  });

  btnHideUi.addEventListener("click", () => setUiHidden(true));
  btnShowUi.addEventListener("click", () => setUiHidden(false));

  MOBILE_MQ.addEventListener("change", () => {
    animateAccordionSizes(state.lookId, { immediate: true });
    if (state.compareOn) renderElasticCompare();
  });
  window.addEventListener("resize", () => {
    if (state.compareOn) renderElasticCompare();
  });

  // Keyboard shortcuts (ignoring form typing focus)
  window.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      if (e.key === "Escape" && state.drawerOpen) setDrawerOpen(false);
      return;
    }
    if (e.key === " " && tag !== "BUTTON") {
      e.preventDefault();
      setPlaying(!state.playing);
    } else if (e.key.toLowerCase() === "h") {
      setUiHidden(root.dataset.ui !== "hidden");
    } else if (e.key.toLowerCase() === "c") {
      toggleCompare();
    } else if (e.key.toLowerCase() === "r") {
      startCinematicReplay();
    } else if (e.key.toLowerCase() === "m") {
      setDrawerOpen(!state.drawerOpen);
    } else if (e.key === "Escape") {
      if (state.drawerOpen) setDrawerOpen(false);
      else if (state.replayActive) stopCinematicReplay();
    }
  });

  // Expose controlled inspection hook for visual QA / Playwright deterministic captures
  window.__urclosetV2 = {
    selectLook,
    toggleCompare,
    setDrawerOpen,
    startCinematicReplay,
    stopCinematicReplay,
    applyOccasionFilterFLIP,
    setElasticTarget,
    getReplayTimeline: () => replayTimeline,
    getState: () => ({ ...state, elastic: { ...elastic } })
  };

  /* ========================================================================
     BOOT: LOAD MANIFEST WITH AUTOMATIC FALLBACK TO ../photoreal_studio/assets
     ======================================================================== */
  async function loadManifestWithFallback() {
    const candidates = [
      { url: "assets/media/manifest.json", prefix: "" },
      { url: "../photoreal_studio/assets/media/manifest.json", prefix: "../photoreal_studio/" }
    ];
    for (const c of candidates) {
      try {
        const res = await fetch(c.url, { cache: "no-store" });
        if (res.ok) {
          assetPrefix = c.prefix;
          return await res.json();
        }
      } catch (_) {}
    }
    return FALLBACK_MANIFEST;
  }

  async function init() {
    const rawManifest = await loadManifestWithFallback();
    buildUnifiedCatalog(rawManifest);

    if (!orbitVideoUrl) btnModeOrbit.disabled = true;
    if (getCompareCandidates().length < 2) btnCompare.disabled = true;

    loadWearNotes();
    populateNoteLookSelect();
    renderWearMemory();
    renderAccordion();
    renderShades();
    updateHeader();

    const first = getLook("client");
    const second = getLook("gallery") || first;
    if (first) {
      posterA.src = first.still;
      posterB.src = first.still;
      stillPrimary.src = first.still;
      stillCompare.src = second.still;
      swapMedia(first.video, first.still, {
        keepTime: false,
        autoplay: true,
        animateWipe: false
      });
    }
  }

  init();
})();
