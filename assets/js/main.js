import { FEST_CONFIG, staticAsset } from "./config.js";
import { initAnimations } from "./animations.js";
import { startThreeScene } from "./three-scene.js";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);
const EVENT_CARD_IMAGE_PATHS = [
  "assets/events/poster1.png",
  "assets/events/poster2.png",
  "assets/events/poster3.png",
  "assets/events/poster4.png",
  "assets/events/poster5.png",
  "assets/events/poster6.png"
];
const EVENT_CARD_IMAGE_ORDER = (() => {
  const images = EVENT_CARD_IMAGE_PATHS.slice();
  let seed = 0x5052414c;
  for (let index = images.length - 1; index > 0; index--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const swapIndex = seed % (index + 1);
    [images[index], images[swapIndex]] = [images[swapIndex], images[index]];
  }
  return images;
})();
const { RM, wireStack, wire, getPointer } = initAnimations();
let home = true;

function wireTaleBannerSlider(containerEl) {
  if (!containerEl) return;

  const images = [...containerEl.querySelectorAll("img[data-slide-src]")];
  if (images.length === 0 || images.some(image => !image.dataset.slideSrc)) {
    console.error("Each Tale banner requires at least one image source.");
    return;
  }

  let activeIndex = 0;
  let loadedCount = 0;
  let ready = false;
  let visible = false;
  let intervalId = 0;
  let startedLoading = false;

  const startSlideshow = () => {
    if (images.length < 2 || !ready || !visible || intervalId) return;
    intervalId = window.setInterval(() => {
      images[activeIndex].classList.remove("is-active");
      activeIndex = (activeIndex + 1) % images.length;
      images[activeIndex].classList.add("is-active");
    }, 2500);
  };

  const observer = new IntersectionObserver(entries => {
    const entry = entries[0];
    visible = Boolean(entry && entry.isIntersecting);
    containerEl.classList.toggle("is-paused", !visible);

    if (!visible) {
      window.clearInterval(intervalId);
      intervalId = 0;
      return;
    }

    startSlideshow();
    if (startedLoading) return;
    startedLoading = true;

    images.forEach((image, index) => {
      image.addEventListener("load", () => {
        loadedCount++;
        if (index === 0) image.classList.add("is-active");
        if (loadedCount === images.length) {
          ready = true;
          startSlideshow();
        }
      }, { once: true });
      image.addEventListener("error", () => {
        console.error(`Unable to load Tale banner image: ${image.dataset.slideSrc}`);
      }, { once: true });
      image.src = image.dataset.slideSrc;
    });
  }, { threshold: 0.1 });

  containerEl.classList.add("is-paused");
  observer.observe(containerEl);
}

  if (FEST_CONFIG.logos.customHeroPng) {
    const hp = $("#hero-custom-png");
    hp.onload = () => hp.classList.add("ready");
    hp.src = staticAsset(FEST_CONFIG.logos.customHeroPng);
  }
  if (FEST_CONFIG.logos.navCrest) {
    const nc = $("#nav-crest-img");
    nc.onload = () => nc.classList.add("ready");
    nc.src = staticAsset(FEST_CONFIG.logos.navCrest);
  }

  (() => {
    const g = $("#nautilus-o");
    if (!g) return;
    const cx = 506, cy = 186, outerR = 96, innerR = 80, lobes = 16;
    let scallopPath = "";
    for (let i = 0; i < lobes; i++) {
      const a1 = (i / lobes) * Math.PI * 2;
      const aMid = ((i + 0.5) / lobes) * Math.PI * 2;
      const a2 = ((i + 1) / lobes) * Math.PI * 2;
      const x1 = cx + Math.cos(a1) * outerR, y1 = cy + Math.sin(a1) * outerR;
      const xm = cx + Math.cos(aMid) * innerR, ym = cy + Math.sin(aMid) * innerR;
      const x2 = cx + Math.cos(a2) * outerR, y2 = cy + Math.sin(a2) * outerR;
      scallopPath += (i === 0 ? `M${x1.toFixed(1)} ${y1.toFixed(1)} ` : "") +
        `Q${xm.toFixed(1)} ${ym.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} `;
    }
    scallopPath += "Z";

    let ribs = "";
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const x1 = cx + Math.cos(a) * 18, y1 = cy + Math.sin(a) * 18;
      const xc = cx + Math.cos(a + 0.28) * 58, yc = cy + Math.sin(a + 0.28) * 58;
      const x2 = cx + Math.cos(a + 0.12) * 90, y2 = cy + Math.sin(a + 0.12) * 90;
      ribs += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${xc.toFixed(1)} ${yc.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${i % 3 === 0 ? '#ffd166' : '#7ef9ff'}" stroke-opacity=".5" stroke-width="${i % 3 === 0 ? 1.5 : 1}" fill="none"/>`;
    }

    let spiral = "";
    for (let k = 0; k <= 140; k++) {
      const t = (k / 140) * 5.2 * Math.PI;
      const r = 2.2 * Math.exp(0.205 * t);
      const px = cx + Math.cos(t) * r, py = cy + Math.sin(t) * r;
      spiral += (k === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1) + " ";
    }

    let droplets = "";
    for (let d = 0; d < 18; d++) {
      const a = (d / 18) * Math.PI * 2 + 0.2;
      const dist = 108 + (d % 3) * 9;
      droplets += `<circle cx="${(cx + Math.cos(a) * dist).toFixed(1)}" cy="${(cy + Math.sin(a) * dist).toFixed(1)}" r="${(1.2 + (d % 3) * 0.9).toFixed(1)}" fill="${d % 4 === 0 ? '#ffd166' : '#9ff9ff'}" opacity=".85"/>`;
    }

    g.innerHTML = `
      <circle cx="${cx}" cy="${cy}" r="108" fill="#031530" fill-opacity=".45"/>
      <path d="${scallopPath}" fill="url(#shellGrad)" stroke="#8ef7ff" stroke-width="2.4"/>
      <circle cx="${cx}" cy="${cy}" r="74" fill="none" stroke="#4deeea" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="3 4"/>
      ${ribs}
      <path d="${spiral}" stroke="#ffe29a" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <circle cx="${cx}" cy="${cy}" r="5.5" fill="#fff6d6"/>
      ${droplets}
    `;
  })();

  const archesEl = $("#arches");
  archesEl.innerHTML = FEST_CONFIG.arches.map((a, idx) => {
    const image = archesEl.dataset[`${a.route}Image`];
    return `
      <div class="col-12 col-lg-4">
        <article class="arch fr tl rv card" style="transition-delay:${idx * 0.14}s">
          ${image ? `<div class="arch-media">
            <img data-src="${escapeHtml(image)}" alt="" loading="lazy" decoding="async">
          </div>` : ""}
          <div class="sc"></div>
          <div class="n">${a.roman}</div>
          <h3>${a.title}</h3>
          <p>${a.desc}</p>
          <button class="btn" data-r="${a.route}" type="button">Enter</button>
        </article>
      </div>
    `;
  }).join("");
  archesEl.querySelectorAll(".arch-media").forEach(wireStack);

  const cinemaEl = $("#cinema-wrap");
  cinemaEl.innerHTML = `
    <div class="cinema-player" data-cinema-player>
      <div class="cinema-stage">
        <video class="cinema-video" preload="none" playsinline muted
          data-src="${escapeHtml(cinemaEl.dataset.videoSrc)}"
          data-mobile-src="${escapeHtml(cinemaEl.dataset.mobileVideoSrc)}"
          aria-label="Visions Pralay official theme reveal video"></video>
        <div class="cinema-overlay">
          <div class="eb">Official Theme Reveal · 2026–27</div>
          <h3 class="metal mw">Pralay: The Beginning Beyond The End</h3>
          <p>Press Play to descend into the Pralay theme reveal.</p>
        </div>
      </div>
      <div class="cinema-controls" role="group" aria-label="Video playback controls">
        <div class="cinema-actions">
          <button class="cinema-control cinema-play" type="button" data-video-play aria-label="Play video">
            <span aria-hidden="true">▶</span> Play
          </button>
          <button class="cinema-control" type="button" data-video-pause aria-label="Pause video" disabled>
            <span aria-hidden="true">Ⅱ</span> Pause
          </button>
          <button class="cinema-control" type="button" data-video-mute aria-label="Unmute video" aria-pressed="true">
            Unmute
          </button>
          <label class="cinema-volume">
            <span>Volume</span>
            <input type="range" min="0" max="1" step="0.05" value="1"
              data-video-volume aria-label="Video volume">
          </label>
          <button class="cinema-control" type="button" data-video-fullscreen aria-label="Enter fullscreen">
            Fullscreen
          </button>
        </div>
        <div class="cinema-timeline">
          <span data-video-current>0:00</span>
          <input type="range" min="0" max="0" step="0.1" value="0"
            data-video-seek aria-label="Seek video" disabled>
          <span data-video-duration>--:--</span>
        </div>
        <p class="cinema-status" data-video-status role="status" aria-live="polite">
          Paused. Select Play to load the video.
        </p>
      </div>
    </div>`;

  const cinemaPlayer = cinemaEl.querySelector("[data-cinema-player]");
  const cinemaVideo = cinemaPlayer.querySelector(".cinema-video");
  const playButton = cinemaPlayer.querySelector("[data-video-play]");
  const pauseButton = cinemaPlayer.querySelector("[data-video-pause]");
  const muteButton = cinemaPlayer.querySelector("[data-video-mute]");
  const volumeSlider = cinemaPlayer.querySelector("[data-video-volume]");
  const seekSlider = cinemaPlayer.querySelector("[data-video-seek]");
  const currentTimeLabel = cinemaPlayer.querySelector("[data-video-current]");
  const durationLabel = cinemaPlayer.querySelector("[data-video-duration]");
  const statusLabel = cinemaPlayer.querySelector("[data-video-status]");
  const fullscreenButton = cinemaPlayer.querySelector("[data-video-fullscreen]");
  let cinemaSourceLoaded = false;
  let playbackRequested = false;
  let isSeeking = false;

  const formatVideoTime = seconds => {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const wholeSeconds = Math.floor(seconds);
    const minutes = Math.floor(wholeSeconds / 60);
    return `${minutes}:${String(wholeSeconds % 60).padStart(2, "0")}`;
  };
  const updatePlaybackButtons = () => {
    playButton.disabled = !cinemaVideo.paused && !cinemaVideo.ended;
    pauseButton.disabled = cinemaVideo.paused;
  };
  const updateTimeline = () => {
    const currentTimeText = formatVideoTime(cinemaVideo.currentTime);
    if (currentTimeLabel.textContent !== currentTimeText) {
      currentTimeLabel.textContent = currentTimeText;
    }
    if (Number.isFinite(cinemaVideo.duration)) {
      if (!isSeeking && Math.abs(Number(seekSlider.value) - cinemaVideo.currentTime) >= 0.1) {
        seekSlider.value = String(cinemaVideo.currentTime);
      }
      const durationText = formatVideoTime(cinemaVideo.duration);
      if (durationLabel.textContent !== durationText) {
        durationLabel.textContent = durationText;
      }
    }
  };
  const loadCinemaSource = () => {
    if (cinemaSourceLoaded) return true;
    const useMobileSource = window.matchMedia("(max-width: 768px)").matches ||
      (Number.isFinite(navigator.deviceMemory) && navigator.deviceMemory <= 4);
    const source = useMobileSource && cinemaVideo.dataset.mobileSrc
      ? cinemaVideo.dataset.mobileSrc
      : cinemaVideo.dataset.src;
    if (!source) {
      statusLabel.textContent = "The video source is unavailable.";
      return false;
    }
    cinemaSourceLoaded = true;
    cinemaVideo.preload = "metadata";
    cinemaVideo.src = source;
    statusLabel.textContent = "Loading video metadata…";
    return true;
  };

  cinemaVideo.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(cinemaVideo.duration)) {
      seekSlider.max = String(cinemaVideo.duration);
      seekSlider.disabled = false;
      durationLabel.textContent = formatVideoTime(cinemaVideo.duration);
    }
    updateTimeline();
    if (!playbackRequested) statusLabel.textContent = "Video ready. Select Play to watch.";
  });
  cinemaVideo.addEventListener("loadeddata", () => cinemaPlayer.classList.add("has-frame"));
  cinemaVideo.addEventListener("timeupdate", updateTimeline);
  cinemaVideo.addEventListener("play", updatePlaybackButtons);
  cinemaVideo.addEventListener("pause", () => {
    playbackRequested = false;
    updatePlaybackButtons();
  });
  cinemaVideo.addEventListener("playing", () => {
    playbackRequested = false;
    statusLabel.textContent = "Playing.";
  });
  cinemaVideo.addEventListener("waiting", () => {
    statusLabel.textContent = "Buffering video…";
  });
  cinemaVideo.addEventListener("stalled", () => {
    if (!cinemaVideo.paused) statusLabel.textContent = "Connection stalled. Waiting for media data…";
  });
  cinemaVideo.addEventListener("canplay", () => {
    if (cinemaVideo.paused && !playbackRequested) {
      statusLabel.textContent = "Video ready. Select Play to watch.";
    }
  });
  cinemaVideo.addEventListener("ended", () => {
    playbackRequested = false;
    updatePlaybackButtons();
    statusLabel.textContent = "Playback complete.";
  });
  cinemaVideo.addEventListener("error", () => {
    playbackRequested = false;
    updatePlaybackButtons();
    statusLabel.textContent = "The video could not be loaded. Please try again later.";
  });
  cinemaVideo.addEventListener("volumechange", () => {
    muteButton.textContent = cinemaVideo.muted ? "Unmute" : "Mute";
    muteButton.setAttribute("aria-label", cinemaVideo.muted ? "Unmute video" : "Mute video");
    muteButton.setAttribute("aria-pressed", String(cinemaVideo.muted));
    volumeSlider.value = String(cinemaVideo.volume);
  });

  playButton.addEventListener("click", () => {
    if (playbackRequested) return;
    if (!loadCinemaSource()) return;
    playbackRequested = true;
    cinemaVideo.play().catch(error => {
      playbackRequested = false;
      updatePlaybackButtons();
      statusLabel.textContent = `Playback could not start: ${error.message}`;
    });
  });
  pauseButton.addEventListener("click", () => cinemaVideo.pause());
  muteButton.addEventListener("click", () => {
    if (cinemaVideo.muted || cinemaVideo.volume === 0) {
      if (cinemaVideo.volume === 0) cinemaVideo.volume = 0.5;
      cinemaVideo.muted = false;
    } else {
      cinemaVideo.muted = true;
    }
  });
  volumeSlider.addEventListener("input", () => {
    cinemaVideo.volume = Number(volumeSlider.value);
    cinemaVideo.muted = cinemaVideo.volume === 0;
  });
  seekSlider.addEventListener("pointerdown", () => { isSeeking = true; });
  seekSlider.addEventListener("pointerup", () => { isSeeking = false; });
  seekSlider.addEventListener("pointercancel", () => { isSeeking = false; });
  seekSlider.addEventListener("input", () => {
    if (!Number.isFinite(cinemaVideo.duration)) return;
    isSeeking = true;
    cinemaVideo.currentTime = Number(seekSlider.value);
    currentTimeLabel.textContent = formatVideoTime(cinemaVideo.currentTime);
  });
  seekSlider.addEventListener("change", () => { isSeeking = false; });
  fullscreenButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === cinemaPlayer) {
        await document.exitFullscreen();
      } else if (cinemaPlayer.requestFullscreen) {
        await cinemaPlayer.requestFullscreen();
      } else if (typeof cinemaVideo.webkitEnterFullscreen === "function") {
        cinemaVideo.webkitEnterFullscreen();
      } else {
        statusLabel.textContent = "Fullscreen is not supported by this browser.";
      }
    } catch (error) {
      statusLabel.textContent = `Fullscreen could not start: ${error.message}`;
    }
  });
  cinemaPlayer.addEventListener("fullscreenchange", () => {
    const isFullscreen = document.fullscreenElement === cinemaPlayer;
    fullscreenButton.textContent = isFullscreen ? "Exit fullscreen" : "Fullscreen";
    fullscreenButton.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
  });

  updatePlaybackButtons();

  const taleEl = $("#tale-cards");
  const taleBannerSources = {
    tale: [
      taleEl.dataset.bannerSlideOne,
      taleEl.dataset.bannerSlideTwo,
      taleEl.dataset.bannerSlideThree
    ],
    pralay: [
      taleEl.dataset.pralaySlideOne,
      taleEl.dataset.pralaySlideTwo
    ],
    sies: [taleEl.dataset.siesSlide]
  };
  taleEl.innerHTML = FEST_CONFIG.taleSections.map(sec => {
    const taleStack = sec.bannerSlider
      ? `<div class="tale-stack tale-banner-slider is-paused" data-tale-banner>
          ${taleBannerSources[sec.bannerSlider].map(src => `<img data-slide-src="${escapeHtml(src)}" alt="" decoding="async">`).join("")}
        </div>`
      : `<div class="tale-stack">
          <div class="slot-hint">Drop Tale Photo(s)<span><code>${sec.slotLabel}</code></span></div>
          ${sec.images.map(src => `<img data-src="${staticAsset(src)}" alt="${sec.title}">`).join("")}
        </div>`;
    return `
      <article class="fr rv card">
        ${taleStack}
        <h3>${sec.title}</h3>
        ${sec.paragraphs.map(p => `<p>${p}</p>`).join("")}
      </article>
    `;
  }).join("");
  taleEl.querySelectorAll(".tale-stack:not([data-tale-banner])").forEach(wireStack);
  taleEl.querySelectorAll("[data-tale-banner]").forEach(wireTaleBannerSlider);

  const partnersEl = $("#partners-grid");
  partnersEl.innerHTML = FEST_CONFIG.partners.map(sp => `
    <div class="col">
      <div class="fr cd tl rv card h-100">
        <div class="sp-logo-box">
          <div class="slot-hint">Logo<span><code>${sp.logo}</code></span></div>
          ${sp.logo ? `<img data-src="${staticAsset(sp.logo)}" alt="${sp.name}">` : ""}
        </div>
        <div class="eb">${sp.tier}</div>
        <h3>${sp.name}</h3>
        <p>${sp.desc}</p>
        ${sp.url ? `<a class="btn" href="${sp.url}" target="_blank" rel="noopener">Visit Partner</a>` : ""}
      </div>
    </div>
  `).join("");
  partnersEl.querySelectorAll(".sp-logo-box").forEach(wireStack);

  const teamEl = $("#team-grid");
  const uploadedTeamPhotoUrls = {
    "Vidhhi Sharma": teamEl.dataset.vidhiPhoto,
    "Greshi Singh": teamEl.dataset.greshiPhoto,
    "Aryan Sandu": teamEl.dataset.aryanPhoto
  };
  const leadershipSections = FEST_CONFIG.teamSections.filter(section =>
    section.className === "team-section--president" ||
    section.className === "team-section--vice-president"
  );
  const portfolioSections = FEST_CONFIG.teamSections.filter(section =>
    section.className === "team-section--chairpersons" ||
    section.className === "team-section--vice-chairpersons"
  );
  const portfolioMembers = new Map();
  portfolioSections.forEach(section => section.portfolios.forEach(portfolio => {
    const title = portfolio.title.startsWith("PRH") ? "PRH" : portfolio.title;
    if (!portfolioMembers.has(title)) portfolioMembers.set(title, []);
    portfolioMembers.get(title).push(...portfolio.members);
  }));
  const portfolioOrder = ["Finance", "Logistics", "Marketing", "PRH", "Programming"];
  const portfolios = portfolioOrder.map(title => {
    const members = portfolioMembers.get(title);
    if (!members) throw new Error(`Missing team portfolio: ${title}`);
    return { title, members };
  });
  const renderTeamCard = member => {
    const initials = member.name.split(/\s+/).map(part => part[0]).slice(0, 2).join("");
    const photoUrl = uploadedTeamPhotoUrls[member.name] || (member.photo ? staticAsset(member.photo) : "");
    const photo = FEST_CONFIG.teamPortraitsEnabled && photoUrl
      ? `<img data-team-photo="${escapeHtml(photoUrl)}" alt="Portrait of ${escapeHtml(member.name)}, ${escapeHtml(member.designation)}" loading="lazy" decoding="async">`
      : "";
    return `
      <article class="team-card fr cd rv card" role="button" tabindex="0"
        aria-label="${escapeHtml(member.name)}, ${escapeHtml(member.designation)}. Activate for a gold highlight.">
        <div class="tm-avatar">
          <span class="team-initials" aria-hidden="true">${escapeHtml(initials)}</span>
          ${photo}
        </div>
        <div class="team-card-content">
          <h3>${escapeHtml(member.name)}</h3>
          <p class="team-designation">${escapeHtml(member.designation)}</p>
          <p class="team-character"><span>Ocean character</span>${escapeHtml(member.character)}</p>
          <p class="team-bio">${escapeHtml(member.bio)}</p>
        </div>
      </article>
    `;
  };
  const renderLeadershipSection = section => `
    <section class="team-section ${escapeHtml(section.className)}" aria-labelledby="team-${escapeHtml(section.className)}">
      <h2 class="team-section-title rv" id="team-${escapeHtml(section.className)}">${escapeHtml(section.title)}</h2>
      <div class="team-leadership-cards">
        ${section.portfolios.flatMap(portfolio => portfolio.members).map(renderTeamCard).join("")}
      </div>
    </section>
  `;
  teamEl.innerHTML = `
    ${leadershipSections.map(renderLeadershipSection).join("")}
    <section class="team-section team-section--portfolios" aria-labelledby="team-portfolios-title">
      <h2 class="team-section-title rv" id="team-portfolios-title">Portfolios</h2>
      <div class="team-portfolios-grid">
        ${portfolios.map(portfolio => {
          const memberCount = portfolio.members.length;
          return `
            <section class="team-portfolio" aria-labelledby="team-portfolio-${portfolio.title.toLowerCase()}">
              <h3 class="team-portfolio-title rv" id="team-portfolio-${portfolio.title.toLowerCase()}">${escapeHtml(portfolio.title)}</h3>
              <div class="team-carousel" data-team-carousel role="region" aria-roledescription="carousel" aria-label="${escapeHtml(portfolio.title)} portfolio">
                <div class="team-carousel-viewport" tabindex="0" aria-label="Use the arrow keys or swipe to browse ${escapeHtml(portfolio.title)} members">
                  <div class="team-carousel-track">
                    ${portfolio.members.map((member, index) => `
                      <div class="team-slide" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${memberCount}: ${escapeHtml(member.name)}" aria-hidden="${index !== 0}" ${index !== 0 ? "inert" : ""}>
                        ${renderTeamCard(member)}
                      </div>
                    `).join("")}
                  </div>
                </div>
                <div class="team-carousel-controls">
                  <button class="team-carousel-arrow" type="button" data-carousel-prev aria-label="Previous ${escapeHtml(portfolio.title)} member"><span aria-hidden="true">←</span></button>
                  <span class="team-carousel-position" aria-live="polite" aria-atomic="true">1 / ${memberCount}</span>
                  <button class="team-carousel-arrow" type="button" data-carousel-next aria-label="Next ${escapeHtml(portfolio.title)} member"><span aria-hidden="true">→</span></button>
                </div>
              </div>
            </section>
          `;
        }).join("")}
      </div>
    </section>
  `;
  const loadTeamPortrait = card => {
    const img = card.querySelector("img[data-team-photo]");
    if (!img) return;
    img.onerror = () => img.remove();
    img.src = img.dataset.teamPhoto;
    delete img.dataset.teamPhoto;
  };
  teamEl.querySelectorAll(".team-leadership-cards .team-card").forEach(loadTeamPortrait);
  teamEl.querySelectorAll("[data-team-carousel]").forEach(carousel => {
    const viewport = carousel.querySelector(".team-carousel-viewport");
    const track = carousel.querySelector(".team-carousel-track");
    const slides = [...track.children];
    const status = carousel.querySelector(".team-carousel-position");
    const previous = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    const memberCount = slides.length;
    let activeIndex = 0;
    let requestedIndex = 0;
    let scrollTimer = 0;
    let autoplayTimer = 0;
    let isVisible = false;
    let isHovered = false;
    let hasFocus = false;
    let isPointerDown = false;
    let isScrolling = false;
    let isAutoplayScrolling = false;
    const slideOffset = slide =>
      slide.getBoundingClientRect().left - viewport.getBoundingClientRect().left + viewport.scrollLeft;
    const stopAutoplay = () => {
      window.clearInterval(autoplayTimer);
      autoplayTimer = 0;
    };
    const startAutoplay = () => {
      if (RM || memberCount < 2 || !isVisible || isHovered || hasFocus ||
          isPointerDown || isScrolling || autoplayTimer) return;
      autoplayTimer = window.setInterval(() => {
        scrollToAutomaticMember((requestedIndex + 1) % memberCount);
      }, 2500);
    };
    const setActiveMember = index => {
      activeIndex = Math.max(0, Math.min(memberCount - 1, index));
      slides.forEach((slide, slideIndex) => {
        const active = slideIndex === activeIndex;
        slide.setAttribute("aria-hidden", String(!active));
        slide.inert = !active;
      });
      status.textContent = `${activeIndex + 1} / ${memberCount}`;
      previous.disabled = activeIndex === 0;
      next.disabled = activeIndex === memberCount - 1;
      loadTeamPortrait(slides[activeIndex].querySelector(".team-card"));
    };
    const updateActiveMember = () => {
      let nearestIndex = 0;
      let nearestDistance = Infinity;
      slides.forEach((slide, index) => {
        const distance = Math.abs(slideOffset(slide) - viewport.scrollLeft);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });
      setActiveMember(nearestIndex);
    };
    const scrollToMember = index => {
      requestedIndex = Math.max(0, Math.min(memberCount - 1, index));
      stopAutoplay();
      isAutoplayScrolling = false;
      isScrolling = true;
      const targetOffset = slideOffset(slides[requestedIndex]);
      if (Math.abs(targetOffset - viewport.scrollLeft) < 1) {
        isScrolling = false;
        startAutoplay();
        return;
      }
      viewport.scrollTo({ left: targetOffset, behavior: "smooth" });
    };
    const scrollToAutomaticMember = index => {
      requestedIndex = index;
      isAutoplayScrolling = true;
      viewport.scrollTo({ left: slideOffset(slides[requestedIndex]), behavior: "smooth" });
    };
    const settleScroll = () => {
      updateActiveMember();
      requestedIndex = activeIndex;
      if (isAutoplayScrolling) {
        isAutoplayScrolling = false;
        return;
      }
      isScrolling = false;
      startAutoplay();
    };
    const onScroll = () => {
      window.clearTimeout(scrollTimer);
      if (!isAutoplayScrolling) {
        isScrolling = true;
        stopAutoplay();
      }
      scrollTimer = window.setTimeout(settleScroll, 120);
    };
    const onPointerDown = () => {
      isPointerDown = true;
      stopAutoplay();
      const finishPointerInteraction = () => {
        window.removeEventListener("pointerup", finishPointerInteraction);
        window.removeEventListener("pointercancel", finishPointerInteraction);
        isPointerDown = false;
        startAutoplay();
      };
      window.addEventListener("pointerup", finishPointerInteraction, { once: true });
      window.addEventListener("pointercancel", finishPointerInteraction, { once: true });
    };
    const onKeyDown = () => {
      hasFocus = true;
      stopAutoplay();
    };
    const onKeyUp = () => {
      hasFocus = false;
      startAutoplay();
    };

    previous.addEventListener("click", () => scrollToMember(requestedIndex - 1));
    next.addEventListener("click", () => scrollToMember(requestedIndex + 1));
    viewport.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        scrollToMember(requestedIndex + (event.key === "ArrowRight" ? 1 : -1));
      }
    });
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("scrollend", () => {
      window.clearTimeout(scrollTimer);
      settleScroll();
    });
    carousel.addEventListener("pointerdown", onPointerDown, { passive: true });
    carousel.addEventListener("mouseenter", () => {
      isHovered = true;
      stopAutoplay();
    });
    carousel.addEventListener("mouseleave", () => {
      isHovered = false;
      startAutoplay();
    });
    carousel.addEventListener("focusin", () => {
      hasFocus = true;
      stopAutoplay();
    });
    carousel.addEventListener("focusout", event => {
      if (!carousel.contains(event.relatedTarget)) {
        hasFocus = false;
        startAutoplay();
      }
    });
    carousel.addEventListener("keydown", onKeyDown);
    carousel.addEventListener("keyup", onKeyUp);
    const resizeObserver = new ResizeObserver(() => {
      viewport.scrollLeft = slideOffset(slides[activeIndex]);
    });
    resizeObserver.observe(viewport);
    setActiveMember(0);
    viewport.scrollLeft = slideOffset(slides[0]);
    if (!RM && memberCount > 1) {
      const visibilityObserver = new IntersectionObserver(entries => {
        isVisible = Boolean(entries[0] && entries[0].isIntersecting);
        if (isVisible) startAutoplay();
        else stopAutoplay();
      }, { threshold: 0.1 });
      visibilityObserver.observe(carousel);
    }
  });
  const playTeamGlow = card => {
    card.classList.remove("is-glowing");
    requestAnimationFrame(() => {
      if (card.isConnected) card.classList.add("is-glowing");
    });
  };
  teamEl.addEventListener("click", event => {
    const card = event.target.closest(".team-card");
    if (card) playTeamGlow(card);
  });
  teamEl.addEventListener("keydown", event => {
    const card = event.target.closest(".team-card");
    if (card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      playTeamGlow(card);
    }
  });
  teamEl.addEventListener("animationend", event => {
    if (event.target.classList.contains("team-card") && event.animationName === "team-golden-rise") {
      event.target.classList.remove("is-glowing");
    }
  });

  function go(r) {
    $$(".view").forEach(v => v.classList.toggle("on", v.id === "v-" + r));
    $$(".nl[data-r]").forEach(b => b.classList.toggle("act", b.dataset.r === r));
    $("#dr").classList.remove("open");
    $("#tg").setAttribute("aria-expanded", "false");
    home = r === "home";
    scrollTo({ top: 0, behavior: "instant" });
    wire($("#v-" + r));
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-r]");
    if (b) { e.preventDefault(); go(b.dataset.r); }
  });

  $("#tg").onclick = () => {
    const open = $("#dr").classList.toggle("open");
    $("#tg").setAttribute("aria-expanded", String(open));
  };
  $("#ddb").onclick = e => { e.stopPropagation(); $("#dd").classList.toggle("open"); };
  document.addEventListener("click", () => $("#dd").classList.remove("open"));

  if (!RM) {
    const hero = $(".hero");
    const logo = $("#logo");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    hero.addEventListener("pointermove", e => {
      if (innerWidth <= 991 || !finePointer.matches) {
        logo.style.transform = "";
        return;
      }
      logo.style.transform = `translate3d(${(e.clientX / innerWidth - .5) * 16}px,${(e.clientY / innerHeight - .5) * 10}px,0)`;
    });
  }

  function showEventDetails(ev) {
    $("#mt").textContent = ev.title;
    const facts = ev.facts.map(fact =>
      `<li class="event-detail-meta">${escapeHtml(fact)}</li>`
    ).join("");
    const rules = ev.rules.map(rule =>
      `<li class="event-detail-rule">${escapeHtml(rule)}</li>`
    ).join("");
    $("#mb").innerHTML = `
      <li class="event-detail-meta"><b>CATEGORY</b> ${escapeHtml(ev.category)}</li>
      <li class="event-detail-meta"><b>EVENT TYPE</b> ${escapeHtml(ev.type)}</li>
      <li class="event-detail-meta"><b>REGISTRATION FEE</b> ${escapeHtml(ev.fee)}</li>
      ${facts}
      <li class="event-detail-heading">Description</li>
      <li class="event-detail-description">${escapeHtml(ev.description)}</li>
      <li class="event-detail-heading">Rules &amp; Regulations</li>
      ${rules}`;
    bootstrap.Modal.getOrCreateInstance($("#mo")).show();
  }

  function renderEvents(filter) {
    const categories = filter === "all"
      ? FEST_CONFIG.eventCategories
      : FEST_CONFIG.eventCategories.filter(category => category === filter);
    $("#ev").innerHTML = categories.map(category => `
      <section class="event-category" aria-label="${escapeHtml(category)} events">
        <h3 class="metal rv">${escapeHtml(category)}</h3>
        <div class="eg row g-4">
          ${FEST_CONFIG.events.map((ev, index) => ({ ev, index }))
            .filter(({ ev }) => ev.category === category)
            .map(({ ev, index }) => `
              <div class="col-12 col-md-6 col-xl-4">
                <article class="fc rv w-100" tabindex="0" role="group"
                  aria-label="${escapeHtml(ev.title)}. Press Enter to reveal event details."
                  data-event-index="${index}">
                  <div class="fi">
                  <div class="ff fr card">
                    <div class="bn sc" style="background-color:hsl(${ev.hue} 70% 12%)">
                      <img data-event-image src="${escapeHtml(staticAsset(EVENT_CARD_IMAGE_ORDER[index % EVENT_CARD_IMAGE_ORDER.length]))}" alt="" loading="lazy" decoding="async">
                      <span>${escapeHtml(ev.type)}</span>
                    </div>
                    <div class="fb2">
                      <div>
                        <h4>${escapeHtml(ev.title)}</h4>
                        <div class="event-card-category">${escapeHtml(ev.category)}</div>
                        <div class="event-card-fee"><b>Registration fee:</b> ${escapeHtml(ev.fee)}</div>
                      </div>
                      <div class="hn">Tap to reveal details</div>
                    </div>
                  </div>
                  <div class="fb fr card">
                    <div class="event-card-content">
                      <h5>${escapeHtml(ev.title)}</h5>
                      <p class="event-card-description">${escapeHtml(ev.description)}</p>
                      ${ev.facts.map(fact => `<p class="event-card-fact">${escapeHtml(fact)}</p>`).join("")}
                      <p class="event-card-fact"><b>Registration fee:</b> ${escapeHtml(ev.fee)}</p>
                    </div>
                    <button class="btn event-details" type="button" data-event-index="${index}">
                      Full details &amp; rules
                    </button>
                    <div class="hn">Tap to return ↻</div>
                  </div>
                  </div>
                </article>
              </div>
            `).join("")}
        </div>
      </section>
    `).join("");

    $$("#ev .bn img[data-event-image]").forEach(image => {
      image.onerror = () => image.remove();
    });

    const eventSweepTimers = new WeakMap();
    const triggerEventSweep = card => {
      if (card.classList.contains("is-sweeping")) return;
      card.classList.add("is-sweeping");
      const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 400 : 1200;
      eventSweepTimers.set(card, window.setTimeout(() => {
        card.classList.remove("is-sweeping");
        eventSweepTimers.delete(card);
      }, delay));
    };
    $$("#ev .fc").forEach(card => {
      const eventIndex = Number(card.dataset.eventIndex);
      card.onclick = e => {
        if (e.target.closest("button, a, input, select, textarea, [role='button']")) return;
        card.classList.toggle("is-revealed");
        triggerEventSweep(card);
      };
      card.onkeydown = e => {
        if (e.target.closest("button, a, input, select, textarea, [role='button']")) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          card.classList.toggle("is-revealed");
          triggerEventSweep(card);
        }
      };
      card.querySelector(".fi").addEventListener("animationend", event => {
        if (event.animationName !== "event-golden-sweep") return;
        window.clearTimeout(eventSweepTimers.get(card));
        eventSweepTimers.delete(card);
        card.classList.remove("is-sweeping");
      });
      card.querySelector(".event-details").onclick = e => {
        e.stopPropagation();
        showEventDetails(FEST_CONFIG.events[eventIndex]);
      };
    });
    wire($("#ev"));
  }

  $$(".pill").forEach(b => {
    b.onclick = () => {
      $$(".pill").forEach(x => x.classList.toggle("act", x === b));
      renderEvents(b.dataset.f);
    };
  });
  renderEvents("all");
  wire(document);
  const rules = [
    "A valid College ID for the current academic year is mandatory for entry.",
    "Proper, decent dress code must be followed inside the premises.",
    "No crop tops without jackets, ripped jeans, low-waist attire, shorts or dresses above the knee.",
    "No pointed heels, vests or hazardous accessories.",
    "No vulgarity or obscenity in any stage or off-stage event.",
    "Smoking, alcohol, tobacco or drugs in any form are strictly prohibited.",
    "Power banks, chargers, sprays, lighters, deodorants and sharp objects are not allowed.",
    "Outside eatables, water bottles, paints and polythene are restricted.",
    "Valuables are at your own risk; Team Visions and management are not liable for loss.",
    "Judges' and Organizing Committee decisions are final."
  ];
  const br = [
    "<b>Festival:</b> SIES Visions 2026–27 — Pralay: The Beginning Beyond The End.",
    "<b>Eligibility:</b> Junior &amp; Degree College students with valid College ID.",
    "<b>Contingent Leaders:</b> Register your contingent to earn cross-realm PR points.",
    "<b>Reporting:</b> Report 45 minutes before your slot.",
    "<b>Scoring:</b> 1st +500, 2nd +300, 3rd +150, Participation +50.",
    "<b>Audio &amp; Props:</b> Submit tracks 48 hours prior; fire, water and glass props are prohibited."
  ];

  const om = (t, l) => {
    $("#mt").textContent = t;
    $("#mb").innerHTML = l.map(i => `<li>${i}</li>`).join("");
    bootstrap.Modal.getOrCreateInstance($("#mo")).show();
  };
  const cm = () => bootstrap.Modal.getOrCreateInstance($("#mo")).hide();

  $("#rules").onclick = () => om("Rules & Regulations", rules);
  $("#broch").onclick = () => {
    if (FEST_CONFIG.brochurePdf) window.open(staticAsset(FEST_CONFIG.brochurePdf), "_blank", "noopener");
    else om("Pralay Brochure", br);
  };
  $("#mx").onclick = cm;

window.addEventListener("load", () => {
  startThreeScene(() => ({ home, ...getPointer(), RM }));
});
