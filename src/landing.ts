import './landing.css';
import type { Point, Rotation } from './geometry.ts';
import { LANDING_COPY, type Lang } from './landingCopy.ts';
import {
  evaluateBoundaryDemo,
  evaluateGapDemo,
  evaluateKitDemo,
  evaluateRotationDemo,
  type GapPreset,
} from './landingRules.ts';

type RuleTab = 'rot' | 'gap' | 'edge' | 'kit';

const THEME_STORAGE_KEY = 'cutting-viz-theme';
const LANG_STORAGE_KEY = 'cutting-viz-lang';

function initTheme(): 'light' | 'dark' {
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  const initial: 'light' | 'dark' = saved === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', initial);
  return initial;
}

function toggleTheme(): 'light' | 'dark' {
  const current =
    document.documentElement.getAttribute('data-theme') === 'dark'
      ? 'dark'
      : 'light';
  const next: 'light' | 'dark' = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  window.localStorage.setItem(THEME_STORAGE_KEY, next);
  return next;
}

function initLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'en' || queryLang === 'vi') {
    window.localStorage.setItem(LANG_STORAGE_KEY, queryLang);
    return queryLang;
  }
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  return saved === 'en' ? 'en' : 'vi';
}

function formatNum(value: number, lang: Lang): string {
  return value.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN');
}

function formatDecimal(value: number, lang: Lang): string {
  const raw = value.toFixed(2);
  return lang === 'en' ? raw : raw.replace('.', ',');
}

function pointsAttr(
  poly: readonly Point[],
  mapPoint: (p: Point) => Point,
): string {
  return poly
    .map((pt) => {
      const [sx, sy] = mapPoint(pt);
      return `${sx.toFixed(1)},${sy.toFixed(1)}`;
    })
    .join(' ');
}

function fitBBox(
  polys: readonly (readonly Point[])[],
  w: number,
  h: number,
  pad: number,
) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const poly of polys) {
    for (const [x, y] of poly) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);
  const ox = (w - spanX * scale) / 2;
  const oy = (h - spanY * scale) / 2;
  return (pt: Point): Point => [
    ox + (pt[0] - minX) * scale,
    h - (oy + (pt[1] - minY) * scale),
  ];
}

function renderFigure1Svg(lang: Lang): string {
  const copy = LANDING_COPY[lang].sec1;
  return `<svg class="doc-svg" viewBox="0 0 400 220" role="img" aria-label="${copy.fig1AriaLabel}">
    <defs>
      <pattern id="sheet-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--color-grid)" stroke-width="0.9" />
      </pattern>
    </defs>

    <rect x="44" y="34" width="312" height="144" fill="url(#sheet-grid)" stroke="var(--color-border-strong)" stroke-width="1.75" />

    <circle cx="44" cy="178" r="4" fill="var(--color-accent)" />
    <text x="38" y="198" fill="var(--color-accent)" font-family="var(--font-mono)" font-size="14" font-weight="600">(0, 0)</text>

    <text x="200" y="24" text-anchor="middle" fill="var(--color-ink)" font-family="var(--font-serif)" font-size="15" font-weight="600">${copy.fig1LengthLabel}</text>
    <text x="356" y="198" text-anchor="end" fill="var(--color-ink-muted)" font-family="var(--font-serif)" font-style="italic" font-size="14">(L, 0)</text>
    <text x="38" y="32" text-anchor="end" fill="var(--color-ink-muted)" font-family="var(--font-serif)" font-style="italic" font-size="14">W</text>

    <polygon points="88,62 178,62 178,100 130,100 130,152 88,152" fill="var(--color-bg-panel)" stroke="var(--color-ink)" stroke-width="1.75" />
    <circle cx="88" cy="152" r="3" fill="var(--color-accent)" />
    <text x="133" y="169" text-anchor="middle" fill="var(--color-ink)" font-family="var(--font-serif)" font-size="14">${copy.fig1PieceLabel}</text>

    <polygon points="222,62 296,62 296,152 222,152" fill="var(--color-bg-panel)" stroke="var(--color-ink)" stroke-width="1.75" />
    <line x1="178" y1="81" x2="222" y2="81" stroke="var(--color-accent)" stroke-width="2" />
    <line x1="178" y1="75" x2="178" y2="87" stroke="var(--color-accent)" stroke-width="1.5" />
    <line x1="222" y1="75" x2="222" y2="87" stroke="var(--color-accent)" stroke-width="1.5" />
    <text x="259" y="169" text-anchor="middle" fill="var(--color-accent)" font-family="var(--font-serif)" font-style="italic" font-size="15" font-weight="600">g &ge; 1 mm</text>
  </svg>`;
}

function renderRuleDemo(
  lang: Lang,
  tab: RuleTab,
  state: {
    rot: Rotation;
    gapPreset: GapPreset;
    boundaryMode: 'touch' | 'out';
    kitSleeves: 0 | 1 | 2 | 3;
  },
): {
  svg: string;
  controlsHtml: string;
  valid: boolean;
  readoutCode: string;
  readoutDetail: string;
  caption: string;
} {
  const s2 = LANDING_COPY[lang].sec2;

  if (tab === 'rot') {
    const res = evaluateRotationDemo(state.rot);
    const mapLeft = fitBBox([res.poly], 150, 130, 12);
    const mapRight = fitBBox([res.mirrorPoly], 130, 130, 12);
    const leftMap = ([x, y]: Point): Point => {
      const [px, py] = mapLeft([x, y]);
      return [28 + px, 46 + py];
    };
    const rightMap = ([x, y]: Point): Point => {
      const [px, py] = mapRight([x, y]);
      return [228 + px, 46 + py];
    };

    const svg = `<svg class="doc-svg" viewBox="0 0 400 225" role="img" aria-label="${s2.rotSvgAria(res.rot)}">
      <text x="103" y="28" text-anchor="middle" fill="var(--color-accent)" font-family="var(--font-serif)" font-size="16" font-weight="600">${s2.rotValidHead(res.rot)}</text>
      <polygon points="${pointsAttr(res.poly, leftMap)}" fill="var(--color-bg-subtle)" stroke="var(--color-ink)" stroke-width="1.75" />
      <text x="103" y="204" text-anchor="middle" fill="var(--color-ink-muted)" font-family="var(--font-mono)" font-size="14">${s2.rotLeftLabel}</text>

      <line x1="200" y1="18" x2="200" y2="206" stroke="var(--color-rule)" stroke-width="1" stroke-dasharray="4 4" />

      <text x="293" y="28" text-anchor="middle" fill="var(--color-danger)" font-family="var(--font-serif)" font-size="16" font-weight="600">${s2.rotMirrorHead}</text>
      <polygon points="${pointsAttr(res.mirrorPoly, rightMap)}" fill="none" stroke="var(--color-danger)" stroke-width="1.75" stroke-dasharray="4 3" />
      <line x1="234" y1="48" x2="352" y2="176" stroke="var(--color-danger)" stroke-width="1.5" />
      <text x="293" y="204" text-anchor="middle" fill="var(--color-danger)" font-family="var(--font-mono)" font-size="14">${s2.rotRightLabel}</text>
    </svg>`;

    const buttons = ([0, 90, 180, 270] as Rotation[])
      .map(
        (r) =>
          `<button type="button" class="seg-btn" data-rot="${r}" aria-pressed="${r === state.rot}">${r}°</button>`,
      )
      .join('');

    return {
      svg,
      controlsHtml: buttons,
      valid: true,
      readoutCode: s2.rotVerdictCode(res.rot, res.matchesMirror),
      readoutDetail: s2.rotVerdictDetail(res.rot),
      caption: s2.rotCaption,
    };
  }

  if (tab === 'gap') {
    const res = evaluateGapDemo(state.gapPreset);
    const distStr = formatDecimal(res.distMm, lang);
    const mapPt = fitBBox([res.polyA, res.polyB], 340, 145, 22);
    const shift = ([x, y]: Point): Point => {
      const [px, py] = mapPt([x, y]);
      return [30 + px, 28 + py];
    };
    const [p1x, p1y] = shift(res.closestP1);
    const [p2x, p2y] = shift(res.closestP2);
    const strokeCol = res.pass ? 'var(--color-ok)' : 'var(--color-danger)';
    const fillB = res.pass ? 'var(--color-ok-bg)' : 'var(--color-danger-bg)';

    const svg = `<svg class="doc-svg" viewBox="0 0 400 225" role="img" aria-label="${s2.gapSvgAria(distStr)}">
      <polygon points="${pointsAttr(res.polyA, shift)}" fill="var(--color-bg-subtle)" stroke="var(--color-ink)" stroke-width="1.75" />
      <polygon points="${pointsAttr(res.polyB, shift)}" fill="${fillB}" stroke="${strokeCol}" stroke-width="1.75" />
      <line x1="${p1x.toFixed(1)}" y1="${p1y.toFixed(1)}" x2="${p2x.toFixed(1)}" y2="${p2y.toFixed(1)}" stroke="${strokeCol}" stroke-width="3" />
      <circle cx="${p1x.toFixed(1)}" cy="${p1y.toFixed(1)}" r="4" fill="${strokeCol}" />
      <circle cx="${p2x.toFixed(1)}" cy="${p2y.toFixed(1)}" r="4" fill="${strokeCol}" />
      <text x="200" y="204" text-anchor="middle" fill="${strokeCol}" font-family="var(--font-serif)" font-size="15" font-weight="600">${s2.gapSvgAxis(distStr)}</text>
    </svg>`;

    const buttons = s2.gapPresets
      .map(
        (p) =>
          `<button type="button" class="seg-btn" data-gap="${p.id}" aria-pressed="${p.id === state.gapPreset}">${p.label}</button>`,
      )
      .join('');

    return {
      svg,
      controlsHtml: buttons,
      valid: res.pass,
      readoutCode: s2.gapVerdictCode(res.pass, distStr),
      readoutDetail: s2.gapVerdictDetail(res.pass, distStr),
      caption: s2.gapCaption,
    };
  }

  if (tab === 'edge') {
    const res = evaluateBoundaryDemo(state.boundaryMode);
    const originX = 68;
    const originY = 34;
    const scale = 1.65;
    const sheetPxW = res.sheetL * scale;
    const sheetPxH = res.sheetW * scale;

    const mapPt = ([x, y]: Point): Point => [
      originX + x * scale,
      originY + sheetPxH - y * scale,
    ];
    const color = res.result.valid ? 'var(--color-ok)' : 'var(--color-danger)';
    const fill = res.result.valid
      ? 'var(--color-ok-bg)'
      : 'var(--color-danger-bg)';

    const svg = `<svg class="doc-svg" viewBox="0 0 400 225" role="img" aria-label="${s2.edgeSvgAria}">
      <rect x="${originX}" y="${originY}" width="${sheetPxW}" height="${sheetPxH}" fill="none" stroke="var(--color-border-strong)" stroke-width="1.5" />
      <polygon points="${pointsAttr(res.poly, mapPt)}" fill="${fill}" stroke="${color}" stroke-width="1.75" />
      <text x="${originX}" y="22" fill="var(--color-ink)" font-family="var(--font-serif)" font-size="14" font-weight="600">${s2.edgeLeftAxis}</text>
      <text x="${originX + sheetPxW}" y="22" text-anchor="end" fill="var(--color-ink-muted)" font-family="var(--font-mono)" font-size="14">L = ${res.sheetL}</text>
      <text x="200" y="216" text-anchor="middle" fill="${color}" font-family="var(--font-serif)" font-size="14" font-weight="600">${s2.edgeStatusText(res.mode)}</text>
    </svg>`;

    const buttons = s2.edgeModes
      .map(
        (b) =>
          `<button type="button" class="seg-btn" data-boundary="${b.id}" aria-pressed="${b.id === state.boundaryMode}">${b.label}</button>`,
      )
      .join('');

    return {
      svg,
      controlsHtml: buttons,
      valid: res.result.valid,
      readoutCode: s2.edgeVerdictCode(res.result.valid),
      readoutDetail: s2.edgeVerdictDetail(res.result.valid),
      caption: s2.edgeCaption,
    };
  }

  // tab === 'kit'
  const res = evaluateKitDemo(state.kitSleeves);
  const ox = 46;
  const oy = 32;
  const scale = 1.4;
  const sw = res.sheetL * scale;
  const sh = res.sheetW * scale;
  const mapPt = ([x, y]: Point): Point => [ox + x * scale, oy + sh - y * scale];

  const polysSvg = res.placedPolys
    .map((item) => {
      const col = item.valid ? 'var(--color-ok)' : 'var(--color-danger)';
      const bg = item.valid ? 'var(--color-ok-bg)' : 'var(--color-danger-bg)';
      return `<polygon points="${pointsAttr(item.poly, mapPt)}" fill="${bg}" stroke="${col}" stroke-width="1.75" />`;
    })
    .join('');

  const svg = `<svg class="doc-svg" viewBox="0 0 400 225" role="img" aria-label="${s2.kitSvgAria(res.sleeveCount)}">
    <rect x="${ox}" y="${oy}" width="${sw}" height="${sh}" fill="none" stroke="var(--color-border-strong)" stroke-width="1.5" />
    ${polysSvg}
    <text x="${ox}" y="22" fill="var(--color-ink)" font-family="var(--font-serif)" font-size="14" font-weight="600">${s2.kitRequirementAxis}</text>
    <text x="200" y="210" text-anchor="middle" fill="${res.result.valid ? 'var(--color-ok)' : 'var(--color-danger)'}" font-family="var(--font-serif)" font-size="14" font-weight="600">${s2.kitPlacedText(res.sleeveCount, res.result.n)}</text>
  </svg>`;

  const sleeveButtons = ([0, 1, 2, 3] as (0 | 1 | 2 | 3)[])
    .map(
      (c) =>
        `<button type="button" class="seg-btn" data-sleeves="${c}" aria-pressed="${c === state.kitSleeves}">${s2.kitSleeveOption(c)}</button>`,
    )
    .join('');

  return {
    svg,
    controlsHtml: sleeveButtons,
    valid: res.result.valid,
    readoutCode: s2.kitVerdictCode(
      res.result.valid,
      res.result.n,
      formatNum(res.result.WA, lang),
    ),
    readoutDetail: s2.kitVerdictDetail(res.result.valid),
    caption: s2.kitCaption,
  };
}

function mountLanding(): void {
  const root = document.getElementById('landing-app');
  if (!root) return;

  let theme = initTheme();
  let lang: Lang = initLang();
  let activeTab: RuleTab = 'rot';
  let rotState: Rotation = 90;
  let gapPreset: GapPreset = 'exact_1';
  let boundaryMode: 'touch' | 'out' = 'touch';
  let kitSleeves: 0 | 1 | 2 | 3 = 1;
  let mobileTocOpen = false;
  let cleanupScrollSpy: (() => void) | null = null;

  function renderPage(): void {
    cleanupScrollSpy?.();
    cleanupScrollSpy = null;

    const appRoot = root!;
    const c = LANDING_COPY[lang];
    document.documentElement.lang = lang;
    document.title = c.docTitle;
    const skip = document.querySelector<HTMLAnchorElement>('.skip-link');
    if (skip) skip.textContent = c.skipLink;

    const tocHtml = c.tocItems
      .map((item) => {
        const subHtml = item.children?.length
          ? `<ul class="toc-sublist">${item.children
              .map(
                (sub) =>
                  `<li><a class="toc-link is-sub" href="#${sub.id}"${sub.tab ? ` data-jump-tab="${sub.tab}"` : ''}>${sub.label}</a></li>`,
              )
              .join('')}</ul>`
          : '';
        return `<li><a class="toc-link" href="#${item.id}">${item.label}</a>${subHtml}</li>`;
      })
      .join('');

    const rulesHtml = c.sec2.rules
      .map(
        (r) =>
          `<li><span class="rule-num">${r.num}</span><strong>${r.title}</strong> ${r.body}</li>`,
      )
      .join('');

    appRoot.innerHTML = `
      <header class="contest-bar">
        <div class="contest-bar-inner">
          <a class="contest-id" href="#noi-dung">
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
              <rect x="1.5" y="1.5" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" />
              <polygon points="4,4 12,4 12,9 8,9 8,16 4,16" fill="currentColor" />
              <rect x="13" y="11" width="3" height="5" fill="var(--color-accent)" />
            </svg>
            <span>${c.contestTitle}</span>
          </a>
          <div class="contest-controls">
            <div class="lang-switch" role="group" aria-label="${c.langAriaLabel}">
              <button type="button" class="lang-btn" data-lang="vi" aria-pressed="${lang === 'vi'}">VI</button>
              <button type="button" class="lang-btn" data-lang="en" aria-pressed="${lang === 'en'}">EN</button>
            </div>
            <button type="button" id="theme-toggle-btn" class="quiet-btn" aria-label="${c.themeAriaLabel}">
              ${theme === 'dark' ? c.themeToLight : c.themeToDark}
            </button>
          </div>
        </div>
      </header>

      <main id="noi-dung">
        <div class="docs-layout">
          <aside class="docs-sidebar" aria-label="${c.tocAriaLabel}">
            <button
              type="button"
              id="toc-mobile-toggle"
              class="toc-mobile-toggle"
              aria-expanded="${mobileTocOpen ? 'true' : 'false'}"
              aria-controls="toc-nav"
            >
              <span>${c.tocMobileBtn}</span>
              <span class="toc-plus" aria-hidden="true"></span>
            </button>
            <nav id="toc-nav" class="toc-nav${mobileTocOpen ? ' is-open' : ''}" aria-label="${c.tocAriaLabel}">
              <p class="toc-heading">${c.tocHeading}</p>
              <ul class="toc-list">${tocHtml}</ul>
            </nav>
          </aside>

          <article class="problem-sheet">
            <div id="tong-quan" class="problem-header">
            <h1 class="problem-title">${c.headingH1}</h1>
            <dl class="spec-ledger">
              <div class="spec-row">
                <dt>${c.specs.domainLabel}</dt>
                <dd>${c.specs.domainValue}</dd>
              </div>
              <div class="spec-row">
                <dt>${c.specs.transformLabel}</dt>
                <dd>${c.specs.transformValue}</dd>
              </div>
              <div class="spec-row">
                <dt>${c.specs.clearanceLabel}</dt>
                <dd>${c.specs.clearanceValue}</dd>
              </div>
              <div class="spec-row">
                <dt>${c.specs.rankingLabel}</dt>
                <dd>${c.specs.rankingValue}</dd>
              </div>
            </dl>
          </div>

          <section id="phat-bieu" class="exam-section first-section">
            <h2 class="sec-heading">${c.sec1.heading}</h2>
            <p class="prose">${c.sec1.p1}</p>
            <p class="prose">${c.sec1.p2}</p>

            <div class="math-block" aria-label="${c.sec1.mathAriaLabel}">
              ${c.sec1.equationsHtml}
              <p class="math-note">${c.sec1.mathNote}</p>
            </div>

            <figure class="doc-figure">
              ${renderFigure1Svg(lang)}
              <figcaption class="doc-figcaption">
                <strong>${c.sec1.fig1CaptionPrefix}</strong> ${c.sec1.fig1CaptionRest}
              </figcaption>
            </figure>
          </section>

          <section id="rang-buoc" class="exam-section">
            <h2 class="sec-heading">${c.sec2.heading}</h2>
            <ul class="rule-list">${rulesHtml}</ul>

            <div class="interactive-figure">
              <div class="rule-tablist" role="tablist" aria-label="${c.sec2.tabAriaLabel}">
                <button type="button" class="rule-tab" role="tab" data-tab="rot" aria-selected="${activeTab === 'rot'}">${c.sec2.tabs.rot}</button>
                <button type="button" class="rule-tab" role="tab" data-tab="gap" aria-selected="${activeTab === 'gap'}">${c.sec2.tabs.gap}</button>
                <button type="button" class="rule-tab" role="tab" data-tab="edge" aria-selected="${activeTab === 'edge'}">${c.sec2.tabs.edge}</button>
                <button type="button" class="rule-tab" role="tab" data-tab="kit" aria-selected="${activeTab === 'kit'}">${c.sec2.tabs.kit}</button>
              </div>
              <div id="rule-stage-mount"></div>
            </div>
          </section>

          <section id="dinh-dang" class="exam-section">
            <h2 class="sec-heading">${c.sec3.heading}</h2>
          </section>

          <section id="manh-rap" class="exam-section">
            <h2 class="sec-heading">${c.sec4.heading}</h2>
          </section>

          <section id="hoi-dap" class="exam-section">
            <h2 class="sec-heading">${c.sec5.heading}</h2>
          </section>
          </article>
        </div>
      </main>
    `;

    const stageMount = document.getElementById('rule-stage-mount');
    const tabButtons = Array.from(
      appRoot.querySelectorAll<HTMLButtonElement>('.rule-tab'),
    );
    const themeBtn = document.getElementById('theme-toggle-btn');

    function renderStage(): void {
      if (!stageMount) return;
      const view = renderRuleDemo(lang, activeTab, {
        rot: rotState,
        gapPreset,
        boundaryMode,
        kitSleeves,
      });

      stageMount.innerHTML = `
        <figure class="doc-figure">
          ${view.svg}
          <div class="demo-controls" aria-label="${c.sec2.controlsAriaLabel}">
            ${view.controlsHtml}
          </div>
          <div class="verdict-line ${view.valid ? 'is-ok' : 'is-fail'}">
            <p class="readout-code">${view.readoutCode}</p>
            <p class="readout-detail">${view.readoutDetail}</p>
          </div>
          <figcaption class="doc-figcaption">${view.caption}</figcaption>
        </figure>
      `;

      stageMount
        .querySelectorAll<HTMLButtonElement>('[data-rot]')
        .forEach((btn) => {
          btn.addEventListener('click', () => {
            rotState = Number(btn.dataset.rot) as Rotation;
            renderStage();
          });
        });

      stageMount
        .querySelectorAll<HTMLButtonElement>('[data-gap]')
        .forEach((btn) => {
          btn.addEventListener('click', () => {
            gapPreset = btn.dataset.gap as GapPreset;
            renderStage();
          });
        });

      stageMount
        .querySelectorAll<HTMLButtonElement>('[data-boundary]')
        .forEach((btn) => {
          btn.addEventListener('click', () => {
            boundaryMode = btn.dataset.boundary as 'touch' | 'out';
            renderStage();
          });
        });

      stageMount
        .querySelectorAll<HTMLButtonElement>('[data-sleeves]')
        .forEach((btn) => {
          btn.addEventListener('click', () => {
            kitSleeves = Number(btn.dataset.sleeves) as 0 | 1 | 2 | 3;
            renderStage();
          });
        });
    }

    const tocLinks = Array.from(
      appRoot.querySelectorAll<HTMLAnchorElement>('.toc-link'),
    );
    const tocNav = document.getElementById('toc-nav');
    const tocMobileToggle = document.getElementById('toc-mobile-toggle');
    const anchorIds = [
      'tong-quan',
      'phat-bieu',
      'rang-buoc',
      'dinh-dang',
      'manh-rap',
      'hoi-dap',
    ] as const;
    let currentAnchor: string = anchorIds[0];
    let lockedAnchorUntil = 0;

    function syncTocHighlight(targetId: string): void {
      currentAnchor = targetId;
      for (const link of tocLinks) {
        const hrefId = link.getAttribute('href')?.slice(1) ?? '';
        const jumpTab = link.dataset.jumpTab;
        const active = jumpTab
          ? targetId === 'rang-buoc' && jumpTab === activeTab
          : hrefId === targetId;
        link.classList.toggle('is-active', active);
        if (active) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }

    function computeScrollAnchor(): string {
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (nearBottom) return 'hoi-dap';
      let chosen: string = anchorIds[0];
      for (const id of anchorIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 145) {
          chosen = id;
        }
      }
      return chosen;
    }

    let scrollRafPending = false;
    const onScroll = (): void => {
      if (scrollRafPending || performance.now() < lockedAnchorUntil) return;
      scrollRafPending = true;
      window.requestAnimationFrame(() => {
        scrollRafPending = false;
        if (performance.now() < lockedAnchorUntil) return;
        syncTocHighlight(computeScrollAnchor());
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanupScrollSpy = () => window.removeEventListener('scroll', onScroll);

    tocMobileToggle?.addEventListener('click', () => {
      mobileTocOpen = !mobileTocOpen;
      tocMobileToggle.setAttribute(
        'aria-expanded',
        mobileTocOpen ? 'true' : 'false',
      );
      tocNav?.classList.toggle('is-open', mobileTocOpen);
    });

    tocLinks.forEach((link) => {
      link.addEventListener('click', (evt) => {
        evt.preventDefault();
        const targetId = link.getAttribute('href')?.slice(1) ?? 'tong-quan';
        const jumpTab = link.dataset.jumpTab as RuleTab | undefined;
        if (jumpTab && jumpTab !== activeTab) {
          activeTab = jumpTab;
          tabButtons.forEach((b) =>
            b.setAttribute(
              'aria-selected',
              b.dataset.tab === jumpTab ? 'true' : 'false',
            ),
          );
          renderStage();
        }
        const targetEl = document.getElementById(targetId);
        const reduced = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        lockedAnchorUntil = performance.now() + (reduced ? 120 : 800);
        targetEl?.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        });
        window.history.replaceState(null, '', `#${targetId}`);
        syncTocHighlight(targetId);

        if (mobileTocOpen) {
          mobileTocOpen = false;
          tocMobileToggle?.setAttribute('aria-expanded', 'false');
          tocNav?.classList.remove('is-open');
        }
      });
    });

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = (btn.dataset.tab as RuleTab) || 'rot';
        tabButtons.forEach((b) =>
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false'),
        );
        renderStage();
        syncTocHighlight(currentAnchor);
      });
    });

    appRoot
      .querySelectorAll<HTMLButtonElement>('[data-lang]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextLang = btn.dataset.lang === 'en' ? 'en' : 'vi';
          if (nextLang !== lang) {
            lang = nextLang;
            window.localStorage.setItem(LANG_STORAGE_KEY, lang);
            renderPage();
          }
        });
      });

    themeBtn?.addEventListener('click', () => {
      theme = toggleTheme();
      themeBtn.textContent = theme === 'dark' ? c.themeToLight : c.themeToDark;
    });

    renderStage();
    syncTocHighlight(computeScrollAnchor());
  }

  renderPage();
}

mountLanding();
