import {
  downloadCertificatePdf,
  printCertificateCanvas,
  renderCertificateCanvas,
  type CertificateData,
} from './certificate-pdf';
import { translations, type Lang } from '../i18n/translations';

export interface MemberEntry {
  id: string;
  name: string;
  region: string;
  descendantNumber: number;
  dateISO: string;
  x: number; // 0..1000 map SVG coordinate
  y: number; // 0..460 map SVG coordinate
  isUser?: boolean;
}

const STORAGE_KEY = 'coe_demo_member_v1';

const SEED_MEMBERS: MemberEntry[] = [
  {
    id: 'seed-1',
    name: 'Dr. Karl Friehs',
    region: 'Bielefeld, Germany',
    descendantNumber: 1,
    dateISO: '2023-02-12T12:00:00Z',
    x: 515,
    y: 138,
  },
  {
    id: 'seed-2',
    name: 'Elena M.',
    region: 'Berlin, Germany',
    descendantNumber: 14,
    dateISO: '2024-04-19T12:00:00Z',
    x: 528,
    y: 134,
  },
  {
    id: 'seed-3',
    name: 'Nino K.',
    region: 'Tbilisi, Georgia',
    descendantNumber: 21,
    dateISO: '2024-09-03T12:00:00Z',
    x: 608,
    y: 174,
  },
  {
    id: 'seed-4',
    name: 'Thomas W.',
    region: 'Edinburgh, UK',
    descendantNumber: 27,
    dateISO: '2025-02-12T12:00:00Z',
    x: 478,
    y: 122,
  },
  {
    id: 'seed-5',
    name: 'Aiko S.',
    region: 'Kyoto, Japan',
    descendantNumber: 33,
    dateISO: '2025-06-11T12:00:00Z',
    x: 846,
    y: 185,
  },
  {
    id: 'seed-6',
    name: 'Mateo R.',
    region: 'Buenos Aires, Argentina',
    descendantNumber: 38,
    dateISO: '2025-11-04T12:00:00Z',
    x: 325,
    y: 365,
  },
  {
    id: 'seed-7',
    name: 'A rather quiet mushroom',
    region: 'Teutoburg Forest',
    descendantNumber: 41,
    dateISO: '2026-02-12T12:00:00Z',
    x: 512,
    y: 143,
  },
];

function guessMapCoordinates(region: string): { x: number; y: number } {
  const r = region.toLowerCase();
  if (r.includes('germany') || r.includes('deutschland') || r.includes('berlin') || r.includes('bielefeld') || r.includes('munich')) {
    return { x: 518 + (Math.random() - 0.5) * 20, y: 138 + (Math.random() - 0.5) * 14 };
  }
  if (r.includes('georgia') || r.includes('tbilisi')) {
    return { x: 608, y: 174 };
  }
  if (r.includes('uk') || r.includes('london') || r.includes('france') || r.includes('paris') || r.includes('europe')) {
    return { x: 492 + (Math.random() - 0.5) * 26, y: 148 + (Math.random() - 0.5) * 20 };
  }
  if (r.includes('usa') || r.includes('new york') || r.includes('california') || r.includes('canada')) {
    return { x: 245 + (Math.random() - 0.5) * 70, y: 165 + (Math.random() - 0.5) * 30 };
  }
  if (r.includes('japan') || r.includes('tokyo') || r.includes('korea') || r.includes('asia')) {
    return { x: 830 + (Math.random() - 0.5) * 40, y: 185 + (Math.random() - 0.5) * 30 };
  }
  if (r.includes('australia') || r.includes('sydney')) {
    return { x: 855, y: 355 };
  }
  // Gentle hash-based fallback across inhabited latitudes
  let hash = 0;
  for (let i = 0; i < region.length; i++) {
    hash = (hash * 31 + region.charCodeAt(i)) % 997;
  }
  return {
    x: 180 + (hash % 680),
    y: 120 + ((hash * 7) % 210),
  };
}

export function initJoinAndWall(
  getLang: () => Lang,
  baseUrl: string,
): { rerenderForLanguage: () => void } {
  const nameInput = document.getElementById('join-name') as HTMLInputElement | null;
  const emailInput = document.getElementById('join-email') as HTMLInputElement | null;
  const regionInput = document.getElementById('join-region') as HTMLInputElement | null;
  const wallCheckbox = document.getElementById('consent-wall') as HTMLInputElement | null;
  const submitBtn = document.getElementById('join-submit-btn') as HTMLButtonElement | null;
  const submitHint = document.getElementById('join-submit-hint');
  const vowButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.vow-btn'));

  const certStage = document.getElementById('certificate-stage');
  const certCanvas = document.getElementById('cert-preview-canvas') as HTMLCanvasElement | null;
  const downloadBtn = document.getElementById('cert-download-btn');
  const printBtn = document.getElementById('cert-print-btn');
  const resetBtn = document.getElementById('cert-reset-btn');

  const wallListEl = document.getElementById('wall-list');
  const wallDotsGroup = document.getElementById('wall-dots-group');
  const wallCountEl = document.getElementById('wall-count');
  const deleteDataBtn = document.getElementById('gdpr-delete-btn');
  const deleteStatusEl = document.getElementById('gdpr-delete-status');

  const affirmed = new Set<number>();
  let currentCertData: CertificateData | null = null;

  const getStoredMember = (): MemberEntry | null => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as MemberEntry;
    } catch {
      return null;
    }
  };

  const renderWall = () => {
    const stored = getStoredMember();
    const members = stored ? [stored, ...SEED_MEMBERS] : [...SEED_MEMBERS];
    const highestNum = Math.max(...members.map((m) => m.descendantNumber));

    if (wallCountEl) {
      wallCountEl.textContent = String(highestNum).padStart(4, '0');
    }

    if (wallListEl) {
      wallListEl.innerHTML = '';
      members.forEach((m) => {
        const li = document.createElement('li');
        const left = document.createElement('span');
        left.className = 'wall-member-name';
        left.textContent = m.name;

        const right = document.createElement('span');
        right.className = 'wall-member-meta';
        right.textContent = `#${String(m.descendantNumber).padStart(4, '0')} · ${m.region}`;

        li.append(left, right);
        wallListEl.appendChild(li);
      });
    }

    if (wallDotsGroup) {
      wallDotsGroup.innerHTML = '';
      const ns = 'http://www.w3.org/2000/svg';
      members.forEach((m, idx) => {
        const g = document.createElementNS(ns, 'g');

        const ring = document.createElementNS(ns, 'circle');
        ring.setAttribute('cx', String(m.x));
        ring.setAttribute('cy', String(m.y));
        ring.setAttribute('r', m.isUser ? '6' : '4.5');
        ring.setAttribute('class', 'wall-dot-ring');
        ring.style.animationDelay = `${(idx * 0.45) % 3}s`;

        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', String(m.x));
        dot.setAttribute('cy', String(m.y));
        dot.setAttribute('r', m.isUser ? '5.5' : '3.8');
        dot.setAttribute('class', 'wall-dot');

        const title = document.createElementNS(ns, 'title');
        title.textContent = `${m.name} (${m.region}) — #${String(m.descendantNumber).padStart(4, '0')}`;
        g.append(ring, dot, title);
        wallDotsGroup.appendChild(g);
      });
    }

    if (deleteDataBtn) {
      deleteDataBtn.style.display = stored ? 'inline-flex' : 'none';
    }
  };

  const updateSubmitState = () => {
    const hasName = Boolean(nameInput?.value.trim());
    const allAffirmed = affirmed.size === vowButtons.length;
    const ready = hasName && allAffirmed;
    if (submitBtn) submitBtn.disabled = !ready;
    if (submitHint) submitHint.style.opacity = ready ? '0' : '1';
  };

  vowButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (affirmed.has(idx)) {
        affirmed.delete(idx);
        btn.classList.remove('is-affirmed');
        btn.setAttribute('aria-pressed', 'false');
      } else {
        affirmed.add(idx);
        btn.classList.add('is-affirmed');
        btn.setAttribute('aria-pressed', 'true');
      }
      updateSubmitState();
    });
  });

  nameInput?.addEventListener('input', updateSubmitState);

  const revealCertificate = async (data: CertificateData) => {
    if (!certStage || !certCanvas) return;
    currentCertData = data;
    const lang = getLang();
    const t = translations[lang].join.cert;

    await renderCertificateCanvas(certCanvas, { ...data, lang }, t, baseUrl);

    certStage.classList.add('is-visible');
    certStage.classList.remove('is-sweeping');
    // Force reflow to replay golden beam sweep animation
    void certStage.offsetWidth;
    certStage.classList.add('is-sweeping');
    certStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  submitBtn?.addEventListener('click', async () => {
    const name = nameInput?.value.trim();
    if (!name || affirmed.size < vowButtons.length) return;

    const region = regionInput?.value.trim() || 'Planet Earth';
    const dateISO = new Date().toISOString();
    const descendantNumber = 42; // Iconic starter number matching Karl's prompt ("Descendant No. 0042")

    // Store locally ONLY if user opted into the Member Wall
    if (wallCheckbox?.checked) {
      const coords = guessMapCoordinates(region);
      const entry: MemberEntry = {
        id: 'user-local',
        name,
        region,
        descendantNumber,
        dateISO,
        x: coords.x,
        y: coords.y,
        isUser: true,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
      } catch {
        // Ignore storage quota errors
      }
      renderWall();
    }

    await revealCertificate({
      name,
      descendantNumber,
      dateISO,
      lang: getLang(),
    });
  });

  downloadBtn?.addEventListener('click', () => {
    if (!certCanvas || !currentCertData) return;
    downloadCertificatePdf(certCanvas, currentCertData.name, currentCertData.descendantNumber);
  });

  printBtn?.addEventListener('click', () => {
    if (!certCanvas) return;
    printCertificateCanvas(certCanvas);
  });

  resetBtn?.addEventListener('click', () => {
    certStage?.classList.remove('is-visible', 'is-sweeping');
    if (nameInput) nameInput.value = '';
    if (emailInput) emailInput.value = '';
    affirmed.clear();
    vowButtons.forEach((btn) => {
      btn.classList.remove('is-affirmed');
      btn.setAttribute('aria-pressed', 'false');
    });
    updateSubmitState();
    nameInput?.focus();
  });

  deleteDataBtn?.addEventListener('click', () => {
    const lang = getLang();
    const tWall = translations[lang].wall;
    if (!window.confirm(tWall.deleteConfirm)) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    renderWall();
    if (deleteStatusEl) {
      deleteStatusEl.textContent = tWall.deletedNotice;
      window.setTimeout(() => {
        deleteStatusEl.textContent = '';
      }, 4500);
    }
  });

  updateSubmitState();
  renderWall();

  return {
    rerenderForLanguage: () => {
      if (currentCertData && certCanvas && certStage?.classList.contains('is-visible')) {
        const lang = getLang();
        renderCertificateCanvas(
          certCanvas,
          { ...currentCertData, lang },
          translations[lang].join.cert,
          baseUrl,
        );
      }
    },
  };
}
