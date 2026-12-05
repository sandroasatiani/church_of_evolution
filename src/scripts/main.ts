import { translations, type Lang } from '../i18n/translations';
import { initHeroScene } from './hero-scene';
import { initScrollStory } from './scroll-story';
import { initJoinAndWall } from './join-and-wall';

function getNestedValue(obj: unknown, path: string): string {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return '';
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : '';
}

function formatYearCounter(progress: number, stageIndex: number, lang: Lang): string {
  const stages = translations[lang].story.stages;
  const lastIdx = stages.length - 1;
  if (stageIndex === lastIdx) {
    return stages[lastIdx].yearDisplay;
  }
  if (progress <= 0.015) {
    return stages[0].yearDisplay;
  }

  // Piecewise interpolation across all 9 evolutionary milestones
  const segs = stages.length - 1;
  const exact = progress * segs;
  const i0 = Math.min(Math.floor(exact), segs - 1);
  const i1 = Math.min(i0 + 1, segs);
  const localT = exact - i0;
  const y0 = stages[i0].yearNumber;
  const y1 = stages[i1].yearNumber;
  const years = Math.round(y0 + (y1 - y0) * localT);

  if (lang === 'de') {
    if (years >= 1_000_000_000) {
      return `Vor ${(years / 1_000_000_000).toFixed(2).replace('.', ',')} Mrd. Jahren`;
    }
    if (years >= 10_000_000) {
      return `Vor ${Math.round(years / 1_000_000)} Mio. Jahren`;
    }
    if (years >= 1_000_000) {
      return `Vor ${(years / 1_000_000).toFixed(1).replace('.', ',')} Mio. Jahren`;
    }
    return `Vor ${years.toLocaleString('de-DE')} Jahren`;
  }

  if (years >= 1_000_000_000) {
    return `${(years / 1_000_000_000).toFixed(2)} billion years ago`;
  }
  if (years >= 10_000_000) {
    return `${Math.round(years / 1_000_000)} million years ago`;
  }
  if (years >= 1_000_000) {
    return `${(years / 1_000_000).toFixed(1)} million years ago`;
  }
  return `${years.toLocaleString('en-US')} years ago`;
}

function initFaithVideos(): void {
  const containers = Array.from(document.querySelectorAll<HTMLElement>('.faith-media'));
  const entries = containers
    .map((container) => ({
      container,
      video: container.querySelector<HTMLVideoElement>('.faith-video'),
      playBtn: container.querySelector<HTMLButtonElement>('.faith-play-btn'),
    }))
    .filter(
      (item): item is { container: HTMLElement; video: HTMLVideoElement; playBtn: HTMLButtonElement } =>
        Boolean(item.video && item.playBtn),
    );

  const pauseOthers = (current: HTMLVideoElement) => {
    for (const item of entries) {
      if (item.video !== current && !item.video.paused) {
        item.video.pause();
        item.container.classList.remove('is-playing');
      }
    }
  };

  const startPlayback = (video: HTMLVideoElement) => {
    pauseOthers(video);
    if (video.ended || (video.duration && video.currentTime >= video.duration - 0.05)) {
      video.currentTime = 0;
    }
    void video.play().catch(() => {});
  };

  for (const { container, video, playBtn } of entries) {
    playBtn.addEventListener('click', () => startPlayback(video));

    video.addEventListener('click', () => {
      if (video.paused || video.ended) {
        startPlayback(video);
      } else {
        video.pause();
      }
    });

    video.addEventListener('play', () => {
      container.classList.add('is-playing');
      container.classList.remove('is-ended');
    });

    video.addEventListener('pause', () => {
      container.classList.remove('is-playing');
    });

    video.addEventListener('ended', () => {
      // Leave currentTime intact so the video freezes cleanly on its last frame
      container.classList.remove('is-playing');
      container.classList.add('is-ended');
    });
  }
}

export function bootApp(): void {
  const baseUrl = document.body.dataset.baseUrl || '/';
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  // Detect initial language from URL (?lang=de) or localStorage, defaulting to English
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  let storedLang: string | null = null;
  try {
    storedLang = localStorage.getItem('coe_lang');
  } catch {
    // ignore
  }
  let currentLang: Lang =
    urlLang === 'de' || urlLang === 'en'
      ? urlLang
      : storedLang === 'de'
        ? 'de'
        : 'en';

  const header = document.getElementById('site-header');
  const langButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.lang-btn'));

  // Sticky header scroll state
  const updateHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 32);
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Hero follow-the-light arrow jump
  document.getElementById('hero-follow-btn')?.addEventListener('click', () => {
    document.getElementById('journey')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Privacy modal wiring
  const privacyDialog = document.getElementById('privacy-dialog') as HTMLDialogElement | null;
  document.querySelectorAll('[data-open-privacy]').forEach((btn) => {
    btn.addEventListener('click', () => privacyDialog?.showModal());
  });
  document.getElementById('privacy-close-btn')?.addEventListener('click', () => {
    privacyDialog?.close();
  });
  privacyDialog?.addEventListener('click', (e) => {
    if (e.target === privacyDialog) privacyDialog.close();
  });

  // Initialize Three.js Hero
  initHeroScene();

  // Initialize GSAP + Three.js Scroll Story (all 13 photorealistic storyboard stages + Tree of Life)
  const stageImages = [
    `${base}images/journey-01-human.webp`,
    `${base}images/journey-02-erectus.webp`,
    `${base}images/journey-03-australopithecus.webp`,
    `${base}images/journey-04-chimp.webp`,
    `${base}images/journey-05-primate.webp`,
    `${base}images/journey-06-mammal.webp`,
    `${base}images/journey-07-reptile.webp`,
    `${base}images/journey-08-tetrapod.webp`,
    `${base}images/journey-09-fish.webp`,
    `${base}images/journey-10-worm.webp`,
    `${base}images/journey-11-eukaryote.webp`,
    `${base}images/journey-12-protocell.webp`,
    `${base}images/stage-5-tree-of-life.webp`,
  ];

  const storyController = initScrollStory(stageImages, (progress, stageIndex) =>
    formatYearCounter(progress, stageIndex, currentLang),
  );

  // Initialize Join Ceremony, PDF Generator, and Member Wall
  const joinController = initJoinAndWall(() => currentLang, base);

  // Initialize Our Faith video players
  initFaithVideos();

  // Language switcher engine
  const applyLanguage = (lang: Lang) => {
    currentLang = lang;
    const dict = translations[lang];

    document.documentElement.lang = lang;
    document.title = dict.meta.title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', dict.meta.description);

    document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (!key) return;
      const val = getNestedValue(dict, key);
      if (val) el.textContent = val;
    });

    document.querySelectorAll<HTMLInputElement>('[data-i18n-placeholder]').forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (!key) return;
      const val = getNestedValue(dict, key);
      if (val) el.placeholder = val;
    });

    document.querySelectorAll<HTMLImageElement>('[data-i18n-alt]').forEach((el) => {
      const key = el.dataset.i18nAlt;
      if (!key) return;
      const val = getNestedValue(dict, key);
      if (val) el.alt = val;
    });

    langButtons.forEach((btn) => {
      const isMatch = btn.dataset.lang === lang;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    try {
      localStorage.setItem('coe_lang', lang);
    } catch {
      // ignore
    }

    storyController.refreshLanguage();
    joinController.rerenderForLanguage();
  };

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLang = btn.dataset.lang as Lang | undefined;
      if (nextLang === 'en' || nextLang === 'de') {
        applyLanguage(nextLang);
      }
    });
  });

  if (currentLang !== 'en') {
    applyLanguage(currentLang);
  }
}

bootApp();
