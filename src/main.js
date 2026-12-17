import './style.css';
import {
  ARTWORK,
  SLIDES_META,
  CONCEPT_DATA,
  CREATOR_DATA,
  CHARACTERS,
  TIMELINE_EVENTS,
  STORY_STAGES,
  INTERLUDE_NOTE,
  ETHAN_NOTES,
} from './data/gddData.js';
import { NightWorld3D } from './scene/NightWorld3D.js';
import { NoirAudio } from './audio/NoirAudio.js';

class NightAddressPresentation {
  constructor() {
    this.currentSlide = 0;
    this.conceptTab = 'gameplay';
    this.cameraMode = 'isometric';
    this.callAnswered = false;
    this.activeCharacter = 0;
    this.activeTimeline = 0;
    this.activeStory = 0;
    this.activeNote = 0;
    this.inspectMode = false;
    this.isTransitioning = false;
    this.userMutedExplicitly = false;

    this.audio = new NoirAudio();
    this.audio.onSceneChange = () => this.syncAudioPills();

    this.cacheDom();
    this.initWorld();
    this.renderAllSlides();
    this.renderProgressSegments();
    this.renderDrawerList();
    this.bindGlobalControls();
    this.syncChrome();
    this.finishBoot();
  }

  cacheDom() {
    this.canvas = document.getElementById('webgl-canvas');
    this.bootScreen = document.getElementById('boot-screen');
    this.bootBar = document.getElementById('boot-bar-fill');
    this.curtain = document.getElementById('transition-curtain');
    this.curtainCode = document.getElementById('curtain-code');

    this.hudClock = document.getElementById('hud-clock');
    this.btnAudio = document.getElementById('btn-audio');
    this.btnInspect = document.getElementById('btn-inspect');
    this.btnMenu = document.getElementById('btn-menu');

    this.inspectBar = document.getElementById('inspect-bar');
    this.inspectSceneName = document.getElementById('inspect-scene-name');
    this.btnExitInspect = document.getElementById('btn-exit-inspect');

    this.slides = Array.from(document.querySelectorAll('.slide'));
    this.progressEl = document.getElementById('progress-segments');
    this.btnPrev = document.getElementById('btn-prev');
    this.btnNext = document.getElementById('btn-next');
    this.btnNextLabel = document.getElementById('btn-next-label');
    this.btnChapterTrigger = document.getElementById('btn-chapter-trigger');
    this.dockIndex = document.getElementById('dock-index');
    this.dockTitle = document.getElementById('dock-title');

    this.drawer = document.getElementById('chapter-drawer');
    this.drawerBackdrop = document.getElementById('drawer-backdrop');
    this.btnCloseDrawer = document.getElementById('btn-close-drawer');
    this.drawerList = document.getElementById('drawer-list');
  }

  initWorld() {
    try {
      this.world = new NightWorld3D(this.canvas);
    } catch (err) {
      console.warn('WebGL fallback:', err);
      this.world = null;
    }
  }

  finishBoot() {
    requestAnimationFrame(() => {
      if (this.bootBar) this.bootBar.style.width = '100%';
      setTimeout(() => {
        if (this.bootScreen) this.bootScreen.classList.add('is-done');
      }, 480);
    });
  }

  renderAudioPillMarkup() {
    return `<button class="audio-pill" data-audio-pill type="button" aria-label="Включить или выключить звук сцены">♪ ВКЛ. ЗВУК</button>`;
  }

  syncAudioPills() {
    const isOn = this.audio.enabled;
    const label = this.audio.getCurrentLabel();
    this.btnAudio.setAttribute('aria-pressed', String(isOn));
    document.querySelectorAll('[data-audio-pill]').forEach((pill) => {
      pill.classList.toggle('is-playing', isOn);
      pill.textContent = isOn ? `♪ ${label}` : '♪ ВКЛ. ЗВУК';
    });
  }

  toggleAudioFromUI() {
    const active = this.audio.toggle();
    this.userMutedExplicitly = !active;
    if (active) {
      this.audio.setSceneForSlide(this.currentSlide, {
        storyFloor: this.activeStory,
        callAnswered: this.callAnswered,
      });
    }
    this.syncAudioPills();
  }

  renderAllSlides() {
    this.renderSlide0();
    this.renderSlide1();
    this.renderSlide2();
    this.renderSlide3();
    this.renderSlide4();
    this.renderSlide5();
    this.renderSlide6();

    // Wire every inline scene audio pill
    document.querySelectorAll('[data-audio-pill]').forEach((pill) => {
      pill.addEventListener('click', () => this.toggleAudioFromUI());
    });
    this.syncAudioPills();
  }

  // SLIDE 0 — HERO TITLE
  renderSlide0() {
    const el = this.slides[0];
    el.innerHTML = `
      <div class="scene-window-spacer">
        <div class="scene-tag">3D · ПРОВЕДИ ПАЛЬЦЕМ</div>
        ${this.renderAudioPillMarkup()}
      </div>
      <div class="sheet">
        <div class="sheet-telemetry">
          <span class="sheet-telemetry-code">FILE // 01 · LA 34.05°N</span>
          <span>GDD · ЧАСТЬ I</span>
        </div>
        <div class="sheet-eyebrow">${CONCEPT_DATA.subtitle}</div>
        <h1 class="hero-h1">${CONCEPT_DATA.title}</h1>
        <div class="hero-meta-grid">
          <button id="btn-open-poster" class="hero-thumb-btn art-zoomable" type="button" aria-label="Открыть концепт-арт Итана полностью">
            <img src="${ARTWORK.hero}" alt="Итан Вектор в ночном Лос-Анджелесе" loading="eager" />
            <span class="art-zoom-badge" aria-hidden="true">⤢</span>
          </button>
          <div class="hero-specs">
            <div class="spec-line"><strong>ЖАНР:</strong> ${CONCEPT_DATA.genre}</div>
            <div class="spec-line"><strong>КАМЕРА:</strong> ${CONCEPT_DATA.camera}</div>
            <div class="spec-line"><strong>СЕТТИНГ:</strong> ${CONCEPT_DATA.setting}</div>
          </div>
        </div>
        <p class="sheet-lead">${CONCEPT_DATA.pitch}</p>
        <div class="hero-actions">
          <button id="btn-start-deck" class="btn-primary" type="button">
            <span>НАЧАТЬ СО ЗВУКОМ</span>
            <span aria-hidden="true">→</span>
          </button>
          <button id="btn-hero-3d" class="btn-secondary" type="button">3D-ОБЗОР</button>
        </div>
      </div>
    `;

    el.querySelector('#btn-start-deck').addEventListener('click', () => {
      if (!this.audio.enabled && !this.userMutedExplicitly) {
        this.audio.enable();
        this.syncAudioPills();
      }
      this.goToSlide(1);
    });
    el.querySelector('#btn-hero-3d').addEventListener('click', () => this.setInspectMode(true));
    el.querySelector('#btn-open-poster').addEventListener('click', () => {
      this.openPosterLightbox(ARTWORK.hero, 'Итан («Вектор») · Лос-Анджелес, 2010+');
    });
  }

  // SLIDE 1 — CONCEPT, LIVE DUAL CAMERA & REFERENCES
  renderSlide1() {
    const el = this.slides[1];
    el.innerHTML = `
      <div class="scene-window-spacer">
        <div id="cam-scene-tag" class="scene-tag scene-tag--crimson">3D: ИЗОМЕТРИЯ 45°</div>
        ${this.renderAudioPillMarkup()}
      </div>
      <div class="sheet">
        <div class="sheet-telemetry">
          <span class="sheet-telemetry-code">CAM // 02 · DUAL PERSPECTIVE</span>
          <span>19:15 LA</span>
        </div>
        <h2 class="sheet-title">ЖИВАЯ СМЕНА КАМЕРЫ</h2>
        <div class="cam-switch" role="group" aria-label="Переключение 3D-камеры сцены">
          <button id="btn-cam-iso" class="cam-btn cam-btn--crimson is-active" type="button">ИЗОМЕТРИЯ · БОЙ</button>
          <button id="btn-cam-side" class="cam-btn" type="button">ВИД СБОКУ · СЮЖЕТ</button>
        </div>
        <div class="tab-row" role="tablist">
          <button id="tab-gameplay" class="tab-btn is-active" type="button" role="tab" aria-selected="true">ГЕЙМПЛЕЙ</button>
          <button id="tab-refs" class="tab-btn" type="button" role="tab" aria-selected="false">РЕФЕРЕНСЫ</button>
        </div>
        <div id="concept-panel-body" class="dossier-list"></div>
      </div>
    `;

    const btnIso = el.querySelector('#btn-cam-iso');
    const btnSide = el.querySelector('#btn-cam-side');
    const tagEl = el.querySelector('#cam-scene-tag');

    const applyCam = (mode) => {
      this.cameraMode = mode;
      btnIso.classList.toggle('is-active', mode === 'isometric');
      btnSide.classList.toggle('is-active', mode === 'side');
      tagEl.textContent = mode === 'isometric' ? '3D: ИЗОМЕТРИЯ 45°' : '3D: ВИД СБОКУ';
      tagEl.classList.toggle('scene-tag--crimson', mode === 'isometric');
      this.audio.playClick(mode === 'isometric' ? 320 : 220);
      if (this.world) this.world.setCameraMode(mode);
    };

    btnIso.addEventListener('click', () => applyCam('isometric'));
    btnSide.addEventListener('click', () => applyCam('side'));

    const tabGame = el.querySelector('#tab-gameplay');
    const tabRefs = el.querySelector('#tab-refs');
    const panel = el.querySelector('#concept-panel-body');

    const renderPanel = (tab) => {
      this.conceptTab = tab;
      tabGame.classList.toggle('is-active', tab === 'gameplay');
      tabGame.setAttribute('aria-selected', String(tab === 'gameplay'));
      tabRefs.classList.toggle('is-active', tab === 'refs');
      tabRefs.setAttribute('aria-selected', String(tab === 'refs'));

      if (tab === 'gameplay') {
        panel.innerHTML = CONCEPT_DATA.gameplayPillars
          .map(
            (p) => `
          <div class="dossier-item">
            <div class="dossier-item-head">
              <span class="dossier-item-title">${p.title}</span>
              <span class="dossier-item-tag">${p.tag}</span>
            </div>
            <p class="dossier-item-text">${p.desc}</p>
          </div>`
          )
          .join('');
      } else {
        panel.innerHTML = CONCEPT_DATA.references
          .map(
            (r) => `
          <div class="dossier-item">
            <div class="dossier-item-head">
              <span class="dossier-item-title">${r.titles}</span>
            </div>
            <div class="dossier-item-tag" style="margin-bottom:4px;">${r.axis}</div>
            <p class="dossier-item-text">${r.desc}</p>
          </div>`
          )
          .join('');
      }
    };

    tabGame.addEventListener('click', () => {
      this.audio.playClick(300);
      renderPanel('gameplay');
    });
    tabRefs.addEventListener('click', () => {
      this.audio.playClick(300);
      renderPanel('refs');
    });

    renderPanel('gameplay');
  }

  // SLIDE 2 — META-LAYER ("THE CREATOR") & BURNER PHONE CALL
  renderSlide2() {
    const el = this.slides[2];
    el.innerHTML = `
      <div class="scene-window-spacer">
        <div id="call-scene-tag" class="scene-tag scene-tag--crimson">СИГНАЛ · 02:47</div>
        ${this.renderAudioPillMarkup()}
      </div>
      <div class="sheet">
        <div class="sheet-telemetry">
          <span class="sheet-telemetry-code sheet-telemetry-code--crimson">CALL // 03 · META-LAYER</span>
          <span>14.06.2010</span>
        </div>
        <h2 class="sheet-title">${CREATOR_DATA.alias}</h2>
        <div class="call-header">
          <div>
            <div id="call-status-title" class="call-status-title">ВХОДЯЩИЙ · ${CREATOR_DATA.callerId}</div>
            <div class="call-status-sub">${CREATOR_DATA.time}</div>
          </div>
          <button id="btn-answer-call" class="call-answer-btn" type="button">ПРИНЯТЬ</button>
        </div>
        <ul id="signal-log" class="signal-log">
          ${CREATOR_DATA.signalLog.map((line) => `<li>› ${line}</li>`).join('')}
        </ul>
        <blockquote id="creator-quote" class="signal-quote" hidden>${CREATOR_DATA.quote}</blockquote>
        <div id="prologue-art-btn" class="media-strip art-zoomable" role="button" tabindex="0" aria-label="Открыть арт пожара мастерской">
          <img src="${ARTWORK.prologue}" alt="Пожар в автомастерской Итана и ночное такси" loading="eager" />
          <span class="art-zoom-badge" aria-hidden="true">⤢</span>
          <div class="media-caption">ПОДЖОГ МАСТЕРСКОЙ · ЗАМАСКИРОВАН ПОД УТЕЧКУ ГАЗА</div>
        </div>
        <p class="sheet-lead" style="margin-bottom:0;">${CREATOR_DATA.metaSummary}</p>
      </div>
    `;

    const btnAnswer = el.querySelector('#btn-answer-call');
    const statusTitle = el.querySelector('#call-status-title');
    const quoteEl = el.querySelector('#creator-quote');
    const tagEl = el.querySelector('#call-scene-tag');

    btnAnswer.addEventListener('click', () => {
      this.callAnswered = !this.callAnswered;
      btnAnswer.classList.toggle('is-connected', this.callAnswered);
      btnAnswer.textContent = this.callAnswered ? 'СВЯЗЬ АКТИВНА' : 'ПРИНЯТЬ';
      statusTitle.textContent = this.callAnswered
        ? 'СОЕДИНЕНИЕ УСТАНОВЛЕНО · КУРАТОР'
        : `ВХОДЯЩИЙ · ${CREATOR_DATA.callerId}`;
      quoteEl.hidden = !this.callAnswered;
      tagEl.textContent = this.callAnswered ? 'КАНАЛ ОТКРЫТ' : 'СИГНАЛ · 02:47';

      if (this.callAnswered) {
        this.audio.stopRing();
      } else if (this.currentSlide === 2) {
        this.audio.startRing();
      }
      this.audio.playSignalPulse();
      if (this.world) this.world.setCallActive(this.callAnswered);
    });

    el.querySelector('#prologue-art-btn').addEventListener('click', () => {
      this.openPosterLightbox(ARTWORK.prologue, 'Пролог · Пожар в мастерской и ночное такси (02:47)');
    });
  }

  // SLIDE 3 — 6 CHARACTERS + LIVE 3D ARTIFACT PEDESTAL
  renderSlide3() {
    const el = this.slides[3];
    el.innerHTML = `
      <div class="scene-window-spacer">
        <div id="char-artifact-tag" class="scene-tag">${CHARACTERS[0].artifactLabel}</div>
        ${this.renderAudioPillMarkup()}
      </div>
      <div class="sheet">
        <div class="sheet-telemetry">
          <span class="sheet-telemetry-code">FILE // 04 · DOSSIER</span>
          <span id="char-counter">1 / ${CHARACTERS.length}</span>
        </div>
        <div id="char-pills" class="pill-strip" role="tablist" aria-label="Выбор персонажа">
          ${CHARACTERS.map(
            (c, i) => `
            <button class="pill-btn ${i === 0 ? 'is-active' : ''}" data-char="${i}" type="button" role="tab" aria-selected="${i === 0}">
              ${c.shortName}
            </button>`
          ).join('')}
        </div>
        <div id="char-track" class="snap-track">
          ${CHARACTERS.map(
            (c) => `
            <article class="snap-card">
              <h2 class="sheet-title" style="margin-bottom:3px;">${c.name}</h2>
              <div class="char-role" style="color:${c.accent};">${c.ageRole}</div>
              <p class="sheet-lead" style="margin-bottom:8px;">${c.summary}</p>
              <p class="dossier-item-text">${c.details}</p>
              <div class="char-tags">
                ${c.tags.map((t) => `<span class="char-tag">${t}</span>`).join('')}
              </div>
            </article>`
          ).join('')}
        </div>
        <div class="swipe-hint">
          <span>⇄ СВАЙПАЙ КАРТОЧКУ — МЕНЯЕТСЯ 3D-АРТЕФАКТ</span>
        </div>
      </div>
    `;

    const pills = Array.from(el.querySelectorAll('#char-pills .pill-btn'));
    const track = el.querySelector('#char-track');
    const tagEl = el.querySelector('#char-artifact-tag');
    const counter = el.querySelector('#char-counter');

    const activateChar = (index, scrollTrack = false) => {
      if (index < 0 || index >= CHARACTERS.length) return;
      this.activeCharacter = index;
      pills.forEach((b, i) => {
        b.classList.toggle('is-active', i === index);
        b.setAttribute('aria-selected', String(i === index));
      });
      pills[index].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      tagEl.textContent = CHARACTERS[index].artifactLabel;
      counter.textContent = `${index + 1} / ${CHARACTERS.length}`;
      if (this.world) this.world.setCharacter(index);

      if (scrollTrack) {
        const cardWidth = track.clientWidth;
        track.scrollTo({ left: index * (cardWidth + 12), behavior: 'smooth' });
      }
    };

    pills.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        this.audio.playClick(300 + i * 25);
        activateChar(i, true);
      });
    });

    let scrollTimer = null;
    track.addEventListener(
      'scroll',
      () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          const step = Math.max(track.clientWidth, 1);
          const idx = Math.round(track.scrollLeft / step);
          if (idx !== this.activeCharacter && idx >= 0 && idx < CHARACTERS.length) {
            activateChar(idx, false);
          }
        }, 70);
      },
      { passive: true }
    );
  }

  // SLIDE 4 — BACKSTORY TIMELINE (1993 -> 2010) + 3D HIGHWAY DEPTH FLIGHT
  renderSlide4() {
    const el = this.slides[4];
    el.innerHTML = `
      <div class="scene-window-spacer">
        <div id="tl-scene-tag" class="scene-tag">ТУННЕЛЬ ПАМЯТИ · 1993</div>
        ${this.renderAudioPillMarkup()}
      </div>
      <div class="sheet">
        <div class="sheet-telemetry">
          <span class="sheet-telemetry-code">TIME // 05 · ARCHIVE</span>
          <span>1993 — 2010</span>
        </div>
        <div id="tl-pills" class="pill-strip" role="tablist" aria-label="Годы хронологии">
          ${TIMELINE_EVENTS.map(
            (ev, i) => `
            <button class="pill-btn ${i === 0 ? 'is-active' : ''}" data-tl="${i}" type="button" role="tab" aria-selected="${i === 0}">
              ${ev.year}
            </button>`
          ).join('')}
        </div>
        <div id="tl-body"></div>
      </div>
    `;

    const pills = Array.from(el.querySelectorAll('#tl-pills .pill-btn'));
    const body = el.querySelector('#tl-body');
    const tagEl = el.querySelector('#tl-scene-tag');

    const renderYear = (idx) => {
      this.activeTimeline = idx;
      const ev = TIMELINE_EVENTS[idx];
      pills.forEach((b, i) => {
        b.classList.toggle('is-active', i === idx);
        b.setAttribute('aria-selected', String(i === idx));
      });
      tagEl.textContent = `ТУННЕЛЬ ПАМЯТИ · ${ev.year}`;
      body.innerHTML = `
        <div class="timeline-head">
          <div class="timeline-year-big">${ev.year}</div>
          <div class="dossier-item-tag">${ev.badge}</div>
        </div>
        <h2 class="sheet-title" style="font-size:clamp(18px,5.2vw,22px);">${ev.title}</h2>
        <p class="sheet-lead" style="margin-bottom:0;">${ev.desc}</p>
        <div class="timeline-motif">${ev.motif}</div>
      `;
      if (this.world) this.world.setTimelineIndex(idx);
    };

    pills.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        this.audio.playClick(260 + i * 35);
        renderYear(i);
      });
    });

    renderYear(0);
  }

  // SLIDE 5 — PROLOGUE & 7 STORY STAGES + 8-FLOOR 3D RAID TOWER
  renderSlide5() {
    const el = this.slides[5];
    el.innerHTML = `
      <div class="scene-window-spacer">
        <div id="story-floor-tag" class="scene-tag scene-tag--crimson">ЭТАЖ 01 / 08 · ПРОЛОГ</div>
        ${this.renderAudioPillMarkup()}
      </div>
      <div class="sheet">
        <div class="sheet-telemetry">
          <span class="sheet-telemetry-code sheet-telemetry-code--crimson">PLOT // 06 · 7 ЭТАПОВ</span>
          <span id="story-counter">1 / ${STORY_STAGES.length}</span>
        </div>
        <div id="story-pills" class="pill-strip" role="tablist" aria-label="Этапы сюжета">
          ${STORY_STAGES.map(
            (s, i) => `
            <button class="pill-btn ${i === 0 ? 'is-active' : ''}" data-story="${i}" type="button" role="tab" aria-selected="${i === 0}">
              ${s.key}
            </button>`
          ).join('')}
        </div>
        <div id="story-track" class="snap-track">
          ${STORY_STAGES.map(
            (s, idx) => `
            <article class="snap-card">
              ${
                s.image
                  ? `<div class="story-art art-zoomable" data-story-art="${idx}" role="button" tabindex="0" aria-label="Увеличить арт: ${s.title}">
                      <img src="${s.image}" alt="${s.title}" loading="eager" />
                      <span class="art-zoom-badge" aria-hidden="true">⤢</span>
                      <div class="media-caption">${s.tag}</div>
                    </div>`
                  : ''
              }
              <div class="story-date" style="color:${s.accent};">${s.date}</div>
              <h2 class="sheet-title" style="font-size:clamp(17.5px,4.8vw,20px);margin-bottom:7px;">${s.title}</h2>
              <p class="dossier-item-text">${s.body}</p>
            </article>`
          ).join('')}
        </div>
        <div class="interlude-callout">
          <strong>СТРУКТУРА УРОВНЕЙ · ПРОМЕЖУТОЧНЫЕ ГЛАВЫ</strong>
          ${INTERLUDE_NOTE}
        </div>
        <div class="swipe-hint">
          <span>⇄ СВАЙПАЙ — КАМЕРА И ЗВУК МЕНЯЮТСЯ ПО ЭТАЖАМ</span>
        </div>
      </div>
    `;

    const pills = Array.from(el.querySelectorAll('#story-pills .pill-btn'));
    const track = el.querySelector('#story-track');
    const tagEl = el.querySelector('#story-floor-tag');
    const counter = el.querySelector('#story-counter');

    el.querySelectorAll('[data-story-art]').forEach((box) => {
      box.addEventListener('click', () => {
        const idx = Number(box.dataset.storyArt);
        const st = STORY_STAGES[idx];
        if (st && st.image) this.openPosterLightbox(st.image, st.title);
      });
    });

    const activateStage = (idx, scrollTrack = false) => {
      if (idx < 0 || idx >= STORY_STAGES.length) return;
      this.activeStory = idx;
      const st = STORY_STAGES[idx];
      pills.forEach((b, i) => {
        b.classList.toggle('is-active', i === idx);
        b.setAttribute('aria-selected', String(i === idx));
      });
      pills[idx].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      tagEl.textContent = `ЭТАЖ 0${idx + 1} / 08 · ${st.key === 'ПР' ? 'ПРОЛОГ' : 'ЭТАП ' + st.key}`;
      counter.textContent = `${idx + 1} / ${STORY_STAGES.length}`;
      if (this.world) this.world.setStoryFloor(idx);
      if (this.currentSlide === 5) {
        this.audio.setSceneForSlide(5, { storyFloor: idx });
      }

      if (scrollTrack) {
        const w = track.clientWidth;
        track.scrollTo({ left: idx * (w + 12), behavior: 'smooth' });
      }
    };

    pills.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        this.audio.playClick(240 + i * 24);
        activateStage(i, true);
      });
    });

    let scrollTimer = null;
    track.addEventListener(
      'scroll',
      () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          const step = Math.max(track.clientWidth, 1);
          const idx = Math.round(track.scrollLeft / step);
          if (idx !== this.activeStory && idx >= 0 && idx < STORY_STAGES.length) {
            activateStage(idx, false);
          }
        }, 70);
      },
      { passive: true }
    );
  }

  // SLIDE 6 — ETHAN'S HANDWRITTEN NOTEPAD & FINALE
  renderSlide6() {
    const el = this.slides[6];
    el.innerHTML = `
      <div class="scene-window-spacer">
        <div class="scene-tag">ОЗЕРО В ПАРКЕ · РАССВЕТ</div>
        ${this.renderAudioPillMarkup()}
      </div>
      <div class="sheet">
        <div class="sheet-telemetry">
          <span class="sheet-telemetry-code">END // 07 · БЛОКНОТ ИТАНА</span>
          <span>05:12 LA</span>
        </div>
        <h2 class="sheet-title">ГОЛОС БЕЗ СЛОВ</h2>
        <div id="notepad-card" class="notepad-card">
          <div class="notepad-top">
            <span id="note-num"></span>
            <span id="note-count"></span>
          </div>
          <p id="note-hand" class="notepad-hand"></p>
          <div class="notepad-footer">
            <span id="note-context"></span>
          </div>
        </div>
        <div class="notepad-nav">
          <button id="btn-prev-note" class="btn-secondary" style="flex:1;" type="button">← ПРЕД. ЗАПИСКА</button>
          <button id="btn-next-note" class="btn-secondary" style="flex:1;" type="button">СЛЕД. ЗАПИСКА →</button>
        </div>
        <div class="hero-actions">
          <button id="btn-finale-3d" class="btn-primary" style="background:var(--amber);color:#090a0d;" type="button">
            3D-ОБЗОР ОЗЕРА
          </button>
          <button id="btn-restart" class="btn-secondary" type="button">В НАЧАЛО ↺</button>
        </div>
      </div>
    `;

    const card = el.querySelector('#notepad-card');
    const noteNum = el.querySelector('#note-num');
    const noteCount = el.querySelector('#note-count');
    const noteHand = el.querySelector('#note-hand');
    const noteContext = el.querySelector('#note-context');

    const renderNote = (idx, animate = false) => {
      const nextIdx = (idx + ETHAN_NOTES.length) % ETHAN_NOTES.length;
      this.activeNote = nextIdx;
      const updateContent = () => {
        const n = ETHAN_NOTES[nextIdx];
        noteNum.textContent = n.num;
        noteCount.textContent = `${nextIdx + 1} / ${ETHAN_NOTES.length}`;
        noteHand.textContent = `«${n.handwriting}»`;
        noteContext.textContent = n.context;
      };

      if (animate) {
        card.classList.add('is-flipping');
        setTimeout(() => {
          updateContent();
          card.classList.remove('is-flipping');
        }, 170);
      } else {
        updateContent();
      }
    };

    el.querySelector('#btn-prev-note').addEventListener('click', () => {
      this.audio.playPageFlip();
      renderNote(this.activeNote - 1, true);
    });
    el.querySelector('#btn-next-note').addEventListener('click', () => {
      this.audio.playPageFlip();
      renderNote(this.activeNote + 1, true);
    });
    el.querySelector('#btn-finale-3d').addEventListener('click', () => this.setInspectMode(true));
    el.querySelector('#btn-restart').addEventListener('click', () => this.goToSlide(0));

    renderNote(0, false);
  }

  renderProgressSegments() {
    this.progressEl.innerHTML = SLIDES_META.map(
      (s, i) => `
      <button class="seg-btn" data-seg="${i}" type="button" role="tab" aria-label="Слайд ${s.code}: ${s.shortTitle}">
        <span class="seg-bar"></span>
      </button>`
    ).join('');

    this.progressEl.querySelectorAll('.seg-btn').forEach((btn, i) => {
      btn.addEventListener('click', () => this.goToSlide(i));
    });
  }

  renderDrawerList() {
    this.drawerList.innerHTML = SLIDES_META.map(
      (s, i) => `
      <button class="drawer-item" data-jump="${i}" type="button">
        <span class="drawer-item-num">${s.code}</span>
        <span class="drawer-item-meta">
          <span class="drawer-item-title">${s.fullTitle}</span>
          <span class="drawer-item-sub">${s.sceneLabel}</span>
        </span>
      </button>`
    ).join('');

    this.drawerList.querySelectorAll('.drawer-item').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        this.closeDrawer();
        this.goToSlide(i);
      });
    });
  }

  bindGlobalControls() {
    this.btnPrev.addEventListener('click', () => {
      if (this.currentSlide > 0) this.goToSlide(this.currentSlide - 1);
    });

    this.btnNext.addEventListener('click', () => {
      if (this.currentSlide < SLIDES_META.length - 1) {
        this.goToSlide(this.currentSlide + 1);
      } else {
        this.goToSlide(0);
      }
    });

    this.btnChapterTrigger.addEventListener('click', () => this.openDrawer());
    this.btnMenu.addEventListener('click', () => {
      if (this.drawer.hidden) this.openDrawer();
      else this.closeDrawer();
    });
    this.btnCloseDrawer.addEventListener('click', () => this.closeDrawer());
    this.drawerBackdrop.addEventListener('click', () => this.closeDrawer());

    this.btnInspect.addEventListener('click', () => this.setInspectMode(!this.inspectMode));
    this.btnExitInspect.addEventListener('click', () => this.setInspectMode(false));

    this.btnAudio.addEventListener('click', () => this.toggleAudioFromUI());

    window.addEventListener('keydown', (e) => {
      if (!this.drawer.hidden && e.key === 'Escape') {
        this.closeDrawer();
        return;
      }
      if (this.inspectMode && e.key === 'Escape') {
        this.setInspectMode(false);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (this.currentSlide < SLIDES_META.length - 1) this.goToSlide(this.currentSlide + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (this.currentSlide > 0) this.goToSlide(this.currentSlide - 1);
      }
    });
  }

  goToSlide(targetIndex) {
    if (
      targetIndex === this.currentSlide ||
      targetIndex < 0 ||
      targetIndex >= SLIDES_META.length ||
      this.isTransitioning
    ) {
      return;
    }

    this.isTransitioning = true;
    const prevIdx = this.currentSlide;
    const prevSlide = this.slides[prevIdx];
    const nextSlide = this.slides[targetIndex];
    const meta = SLIDES_META[targetIndex];

    this.audio.playTransition();
    this.curtainCode.textContent = meta.curtainCode;
    this.curtain.classList.add('is-flashing');

    prevSlide.classList.remove('is-active');
    prevSlide.classList.add('is-leaving-up');

    this.currentSlide = targetIndex;
    if (this.world) this.world.setSlide(targetIndex);
    this.audio.setSceneForSlide(targetIndex, {
      storyFloor: this.activeStory,
      callAnswered: this.callAnswered,
    });
    this.syncChrome();

    setTimeout(() => {
      prevSlide.classList.remove('is-leaving-up');
      nextSlide.classList.add('is-active');
      const sheet = nextSlide.querySelector('.sheet');
      if (sheet) sheet.scrollTop = 0;
    }, 130);

    setTimeout(() => {
      this.curtain.classList.remove('is-flashing');
      this.isTransitioning = false;
    }, 360);
  }

  syncChrome() {
    const meta = SLIDES_META[this.currentSlide];
    this.hudClock.textContent = meta.clock;
    this.dockIndex.textContent = `${meta.code} / 0${SLIDES_META.length}`;
    this.dockTitle.textContent = meta.shortTitle;
    this.inspectSceneName.textContent = meta.sceneLabel;

    this.btnPrev.disabled = this.currentSlide === 0;
    this.btnNextLabel.textContent =
      this.currentSlide === SLIDES_META.length - 1 ? 'В НАЧАЛО' : 'ДАЛЕЕ';

    this.progressEl.querySelectorAll('.seg-btn').forEach((btn, i) => {
      btn.classList.toggle('is-current', i === this.currentSlide);
      btn.classList.toggle('is-passed', i < this.currentSlide);
      btn.setAttribute('aria-selected', String(i === this.currentSlide));
    });

    this.drawerList.querySelectorAll('.drawer-item').forEach((item, i) => {
      item.classList.toggle('is-active', i === this.currentSlide);
    });
  }

  setInspectMode(enabled) {
    this.inspectMode = enabled;
    document.body.classList.toggle('is-inspecting', enabled);
    this.btnInspect.setAttribute('aria-pressed', String(enabled));
    this.inspectBar.hidden = !enabled;
    this.audio.playClick(enabled ? 380 : 240);
    if (this.world) this.world.setInspectMode(enabled);
  }

  openDrawer() {
    this.drawer.hidden = false;
    this.btnMenu.setAttribute('aria-expanded', 'true');
    this.audio.playClick(300);
  }

  closeDrawer() {
    this.drawer.hidden = true;
    this.btnMenu.setAttribute('aria-expanded', 'false');
  }

  openPosterLightbox(src, alt) {
    const box = document.createElement('div');
    box.className = 'poster-lightbox';
    box.innerHTML = `
      <img src="${src}" alt="${alt}" />
      <button class="poster-close-btn" type="button">ЗАКРЫТЬ АРТ</button>
    `;
    const close = () => box.remove();
    box.addEventListener('click', (e) => {
      if (e.target === box || e.target.classList.contains('poster-close-btn')) close();
    });
    document.body.appendChild(box);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new NightAddressPresentation();
});
