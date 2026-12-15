export type SlideTheme = 'light' | 'dark';
export type PitchSlideId = 'architecture' | 'workflow';

export interface ArchitectureStep {
  number: string;
  stepLabel: string;
  subtitle: string;
  description: string;
  details: string[];
  icon: 'capture' | 'orchestrate' | 'intelligence';
}

export interface SlideCallout {
  title: string;
  description: string;
}

export interface WorkflowStep {
  number: string;
  stage: string;
  title: string;
  description: string;
  output: string;
}

export interface WorkspaceModule {
  index: string;
  name: string;
  role: string;
}

export const ARCHITECTURE_SLIDE = {
  id: 'architecture' as const,
  slideNumber: '01',
  tabLabel: 'Slide 1: How It Works',
  kicker: 'How it works · System Architecture',
  headline: 'Built on Google’s AI stack for speed, scale, and reliability.',
  subheadline:
    'A streamlined, 3-step pipeline turns PM queries and public India customer signals into quantified 90-day repeat insights in real time.',
  steps: [
    {
      number: '01',
      stepLabel: 'Step 1: Capture',
      subtitle: 'Frontend · React Workbench',
      description:
        'PMs interact with our web interface to ask questions, size cohorts, or trigger fresh discovery runs.',
      details: [
        'Query Assistant for cited Q&A with optional live web search',
        'Opportunity Sizing across 50k–250k cohorts & 3-way comparisons',
        'Live research drawer scoped by category, city tier & household',
      ],
      icon: 'capture',
    },
    {
      number: '02',
      stepLabel: 'Step 2: Orchestrate',
      subtitle: 'Secure Backend · Express API',
      description:
        'Our server-side logic pairs user input with active report data, proprietary rules, and secure Gemini API calls.',
      details: [
        'Injects active report matrix, verbatims & audit log per request',
        'Enforces Discovery-Only & bias-correction rules (silent vs. vocal)',
        'Automatic free-tier failover & cold-start retry for public users',
      ],
      icon: 'orchestrate',
    },
    {
      number: '03',
      stepLabel: 'Step 3: Intelligence',
      subtitle: 'Gemini Engine · Live Search',
      description:
        'Google’s Gemini models synthesize public reviews and web signals in real time to return structured, accurate outputs.',
      details: [
        'gemini-3.5-flash-lite for fast chat; gemini-4-hydrogen for cycles',
        'Optional live Google Search grounding with clickable citations',
        'Produces ranked R90 uplift ranges, offline maps & bias audits',
      ],
      icon: 'intelligence',
    },
  ] as ArchitectureStep[],
  calloutLabel: 'Why this matters',
  callouts: [
    {
      title: 'Fast time-to-market',
      description: 'Rapidly prototyped and deployed via Google AI Studio.',
    },
    {
      title: 'Enterprise-grade infrastructure',
      description: 'Hosted on Google Cloud for automatic scaling and data security.',
    },
    {
      title: 'Future-proof & free-tier ready',
      description:
        'Runs on free-tier Gemini models for public access and upgrades seamlessly without rebuilding.',
    },
  ] as SlideCallout[],
};

export const WORKFLOW_SLIDE = {
  id: 'workflow' as const,
  slideNumber: '02',
  tabLabel: 'Slide 2: Step-by-Step Workflow',
  kicker: 'How the app works · End-to-End Pipeline',
  headline: 'From public customer feedback to quantified 90-day repeat opportunities in 5 steps.',
  subheadline:
    'Every query and live research cycle follows a repeatable, evidence-first pipeline anchored to the ~84% of Urban Company NTV driven by repeat users.',
  steps: [
    {
      number: '01',
      stage: 'Scope',
      title: 'Lock Cohort & Metric',
      description:
        'Frames analysis strictly on 90-Day Repeat Rate (R90) across Deep Cleaning, AC, Plumbing & Salon—excluding InstaHelp.',
      output: 'Cohort boundary (B0 → B1)',
    },
    {
      number: '02',
      stage: 'Collect',
      title: 'Triangulate Signals',
      description:
        'Combines pre-loaded India baseline (App Stores, Reddit, forums, disclosures) with optional live Google Search queries.',
      output: 'Multi-channel evidence pool',
    },
    {
      number: '03',
      stage: 'De-bias',
      title: 'Audit Silent Churn',
      description:
        'Separates loud 1-star complaints from silent non-returners and offline leakage (saved pro numbers, MyGate, local maids).',
      output: 'Silent vs. vocal split',
    },
    {
      number: '04',
      stage: 'Synthesize',
      title: 'Run Gemini Pipeline',
      description:
        'Express backend enforces Discovery-Only rules (no feature pitches) and routes to free-tier Gemini with 429/503 failover.',
      output: 'Cited structured insights',
    },
    {
      number: '05',
      stage: 'Compare',
      title: 'Size R90 Impact',
      description:
        'Quantifies exposed cohort share and directional R90 uplift ranges so PMs compare trade-offs across categories.',
      output: 'Ranked opportunity matrix',
    },
  ] as WorkflowStep[],
  stripLabel: 'Inside the app · 5 connected PM workspace views',
  modules: [
    { index: '01', name: 'Query Assistant', role: 'Cited Q&A grounded in report + live web' },
    { index: '02', name: 'Opportunity Sizing', role: 'Reach vs. R90 scatter & 3-way compare' },
    { index: '03', name: 'Deep-Dive Insights', role: 'Verbatims, city splits & offline map' },
    { index: '04', name: 'Sources & Bias Check', role: 'Channel mix, confidence & blind spots' },
    { index: '05', name: 'Research Themes', role: '8 behavioral vectors + Markdown export' },
  ] as WorkspaceModule[],
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawStepIcon(
  ctx: CanvasRenderingContext2D,
  icon: ArchitectureStep['icon'],
  cx: number,
  cy: number,
  strokeColor: string
) {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = strokeColor;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (icon === 'capture') {
    drawRoundedRect(ctx, cx - 16, cy - 13, 25, 20, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 6);
    ctx.lineTo(cx + 9, cy - 6);
    ctx.stroke();
    drawRoundedRect(ctx, cx + 3, cy - 3, 13, 18, 2.5);
    ctx.stroke();
  } else if (icon === 'orchestrate') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 15);
    ctx.lineTo(cx + 13, cy - 10);
    ctx.lineTo(cx + 13, cy + 1);
    ctx.quadraticCurveTo(cx + 13, cy + 11, cx, cy + 16);
    ctx.quadraticCurveTo(cx - 13, cy + 11, cx - 13, cy + 1);
    ctx.lineTo(cx - 13, cy - 10);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 5, cy + 1);
    ctx.lineTo(cx - 1, cy + 5);
    ctx.lineTo(cx + 6.5, cy - 4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 15);
    ctx.quadraticCurveTo(cx - 2, cy - 2, cx + 11, cy - 2);
    ctx.quadraticCurveTo(cx - 2, cy - 2, cx - 2, cy + 11);
    ctx.quadraticCurveTo(cx - 2, cy - 2, cx - 15, cy - 2);
    ctx.quadraticCurveTo(cx - 2, cy - 2, cx - 2, cy - 15);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 10, cy + 5);
    ctx.quadraticCurveTo(cx + 10, cy + 10, cx + 15, cy + 10);
    ctx.quadraticCurveTo(cx + 10, cy + 10, cx + 10, cy + 15);
    ctx.quadraticCurveTo(cx + 10, cy + 10, cx + 5, cy + 10);
    ctx.quadraticCurveTo(cx + 10, cy + 10, cx + 10, cy + 5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function getPalette(theme: SlideTheme) {
  return theme === 'dark'
    ? {
        bg: '#0B1120',
        cardBg: '#111827',
        cardBorder: '#1E293B',
        stripBg: '#0F172A',
        stripBorder: '#1E293B',
        divider: '#1E293B',
        accent: '#60A5FA',
        iconBg: 'rgba(96, 165, 250, 0.12)',
        textPrimary: '#F8FAFC',
        textSecondary: '#CBD5E1',
        textMuted: '#94A3B8',
        arrow: '#60A5FA',
      }
    : {
        bg: '#FFFFFF',
        cardBg: '#F8FAFC',
        cardBorder: '#E2E8F0',
        stripBg: '#F8FAFC',
        stripBorder: '#E2E8F0',
        divider: '#E2E8F0',
        accent: '#2563EB',
        iconBg: '#EFF6FF',
        textPrimary: '#0F172A',
        textSecondary: '#475569',
        textMuted: '#64748B',
        arrow: '#2563EB',
      };
}

function drawRightArrow(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  y: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(startX, y);
  ctx.lineTo(endX, y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(endX - 9, y - 8);
  ctx.lineTo(endX, y);
  ctx.lineTo(endX - 9, y + 8);
  ctx.stroke();
  ctx.restore();
}

export async function exportPitchSlidePng(
  slideId: PitchSlideId,
  theme: SlideTheme
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1920;
  const height = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas for PNG export.');
  }

  const palette = getPalette(theme);
  const padX = 96;
  const totalInnerWidth = width - padX * 2;

  // Canvas background + top accent bar
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, 0, width, 6);

  if (slideId === 'architecture') {
    // Kicker + Slide index
    ctx.fillStyle = palette.accent;
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(ARCHITECTURE_SLIDE.kicker, padX, 92);

    ctx.fillStyle = palette.textMuted;
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('01 / 02', width - padX, 92);
    ctx.textAlign = 'left';

    // Headline
    ctx.fillStyle = palette.textPrimary;
    ctx.font = '700 48px "Plus Jakarta Sans", system-ui, sans-serif';
    const afterHeadlineY = wrapText(
      ctx,
      ARCHITECTURE_SLIDE.headline,
      padX,
      154,
      totalInnerWidth - 120,
      58
    );

    // Subheadline
    ctx.fillStyle = palette.textSecondary;
    ctx.font = '400 23px "DM Sans", system-ui, sans-serif';
    wrapText(
      ctx,
      ARCHITECTURE_SLIDE.subheadline,
      padX,
      afterHeadlineY + 12,
      totalInnerWidth - 160,
      34
    );

    // 3 Horizontal Step Cards
    const cardsTop = 298;
    const cardHeight = 492;
    const arrowGap = 64;
    const cardWidth = (totalInnerWidth - arrowGap * 2) / 3;

    ARCHITECTURE_SLIDE.steps.forEach((step, idx) => {
      const x = padX + idx * (cardWidth + arrowGap);

      drawRoundedRect(ctx, x, cardsTop, cardWidth, cardHeight, 16);
      ctx.fillStyle = palette.cardBg;
      ctx.fill();
      ctx.strokeStyle = palette.cardBorder;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Icon tile
      const iconTileSize = 58;
      drawRoundedRect(ctx, x + 32, cardsTop + 30, iconTileSize, iconTileSize, 12);
      ctx.fillStyle = palette.iconBg;
      ctx.fill();
      drawStepIcon(
        ctx,
        step.icon,
        x + 32 + iconTileSize / 2,
        cardsTop + 30 + iconTileSize / 2,
        palette.accent
      );

      // Step number
      ctx.fillStyle = palette.textMuted;
      ctx.font = '500 18px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(step.number, x + cardWidth - 32, cardsTop + 65);
      ctx.textAlign = 'left';

      // Subtitle
      ctx.fillStyle = palette.accent;
      ctx.font = '600 17px "DM Sans", system-ui, sans-serif';
      ctx.fillText(step.subtitle, x + 32, cardsTop + 124);

      // Step Title
      ctx.fillStyle = palette.textPrimary;
      ctx.font = '700 27px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(step.stepLabel, x + 32, cardsTop + 162);

      // Summary description
      ctx.fillStyle = palette.textSecondary;
      ctx.font = '400 19px "DM Sans", system-ui, sans-serif';
      const afterDescY = wrapText(
        ctx,
        step.description,
        x + 32,
        cardsTop + 202,
        cardWidth - 64,
        28
      );

      // Subtle hairline divider before bullet details
      const divY = afterDescY + 12;
      ctx.strokeStyle = palette.divider;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 32, divY);
      ctx.lineTo(x + cardWidth - 32, divY);
      ctx.stroke();

      // Concrete app bullets
      let bulletY = divY + 30;
      step.details.forEach((detail) => {
        ctx.fillStyle = palette.accent;
        ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
        ctx.fillText('•', x + 32, bulletY);

        ctx.fillStyle = palette.textSecondary;
        ctx.font = '400 17.5px "DM Sans", system-ui, sans-serif';
        bulletY =
          wrapText(ctx, detail, x + 50, bulletY, cardWidth - 82, 24) + 10;
      });

      if (idx < ARCHITECTURE_SLIDE.steps.length - 1) {
        drawRightArrow(
          ctx,
          x + cardWidth + 14,
          x + cardWidth + arrowGap - 14,
          cardsTop + cardHeight / 2,
          palette.arrow
        );
      }
    });

    // Bottom Callout Strip
    const stripTop = 830;
    const stripHeight = 186;
    drawRoundedRect(ctx, padX, stripTop, totalInnerWidth, stripHeight, 16);
    ctx.fillStyle = palette.stripBg;
    ctx.fill();
    ctx.strokeStyle = palette.stripBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(ARCHITECTURE_SLIDE.calloutLabel, padX + 34, stripTop + 42);

    const colWidth = (totalInnerWidth - 68) / 3;
    ARCHITECTURE_SLIDE.callouts.forEach((callout, idx) => {
      const colX = padX + 34 + idx * colWidth;
      if (idx > 0) {
        ctx.strokeStyle = palette.divider;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(colX - 18, stripTop + 60);
        ctx.lineTo(colX - 18, stripTop + stripHeight - 24);
        ctx.stroke();
      }
      ctx.fillStyle = palette.textPrimary;
      ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(callout.title, colX, stripTop + 82);

      ctx.fillStyle = palette.textSecondary;
      ctx.font = '400 18px "DM Sans", system-ui, sans-serif';
      wrapText(ctx, callout.description, colX, stripTop + 114, colWidth - 40, 26);
    });
  } else {
    // Slide 02: 5-Step App Workflow
    ctx.fillStyle = palette.accent;
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(WORKFLOW_SLIDE.kicker, padX, 92);

    ctx.fillStyle = palette.textMuted;
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('02 / 02', width - padX, 92);
    ctx.textAlign = 'left';

    ctx.fillStyle = palette.textPrimary;
    ctx.font = '700 46px "Plus Jakarta Sans", system-ui, sans-serif';
    const afterHeadlineY = wrapText(
      ctx,
      WORKFLOW_SLIDE.headline,
      padX,
      154,
      totalInnerWidth - 80,
      56
    );

    ctx.fillStyle = palette.textSecondary;
    ctx.font = '400 22px "DM Sans", system-ui, sans-serif';
    wrapText(
      ctx,
      WORKFLOW_SLIDE.subheadline,
      padX,
      afterHeadlineY + 12,
      totalInnerWidth - 120,
      32
    );

    // 5 Horizontal Workflow Cards + Arrows
    const cardsTop = 330;
    const cardHeight = 440;
    const arrowGap = 36;
    const cardWidth = (totalInnerWidth - arrowGap * 4) / 5;

    WORKFLOW_SLIDE.steps.forEach((step, idx) => {
      const x = padX + idx * (cardWidth + arrowGap);

      drawRoundedRect(ctx, x, cardsTop, cardWidth, cardHeight, 14);
      ctx.fillStyle = palette.cardBg;
      ctx.fill();
      ctx.strokeStyle = palette.cardBorder;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Number + stage
      ctx.fillStyle = palette.accent;
      ctx.font = '600 17px "IBM Plex Mono", monospace';
      ctx.fillText(`${step.number} · ${step.stage}`, x + 24, cardsTop + 44);

      // Title
      ctx.fillStyle = palette.textPrimary;
      ctx.font = '700 23px "Plus Jakarta Sans", system-ui, sans-serif';
      const afterTitleY = wrapText(
        ctx,
        step.title,
        x + 24,
        cardsTop + 88,
        cardWidth - 48,
        30
      );

      // Description
      ctx.fillStyle = palette.textSecondary;
      ctx.font = '400 18px "DM Sans", system-ui, sans-serif';
      wrapText(ctx, step.description, x + 24, afterTitleY + 16, cardWidth - 48, 27);

      // Output footer inside step card
      const outLineY = cardsTop + cardHeight - 78;
      ctx.strokeStyle = palette.divider;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 24, outLineY);
      ctx.lineTo(x + cardWidth - 24, outLineY);
      ctx.stroke();

      ctx.fillStyle = palette.textMuted;
      ctx.font = '500 14px "DM Sans", system-ui, sans-serif';
      ctx.fillText('Output', x + 24, outLineY + 26);

      ctx.fillStyle = palette.textPrimary;
      ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(step.output, x + 24, outLineY + 52);

      if (idx < WORKFLOW_SLIDE.steps.length - 1) {
        drawRightArrow(
          ctx,
          x + cardWidth + 6,
          x + cardWidth + arrowGap - 6,
          cardsTop + cardHeight / 2,
          palette.arrow
        );
      }
    });

    // Bottom Strip: 5 Connected App Views
    const stripTop = 816;
    const stripHeight = 198;
    drawRoundedRect(ctx, padX, stripTop, totalInnerWidth, stripHeight, 16);
    ctx.fillStyle = palette.stripBg;
    ctx.fill();
    ctx.strokeStyle = palette.stripBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(WORKFLOW_SLIDE.stripLabel, padX + 34, stripTop + 42);

    const modWidth = (totalInnerWidth - 68) / 5;
    WORKFLOW_SLIDE.modules.forEach((mod, idx) => {
      const colX = padX + 34 + idx * modWidth;
      if (idx > 0) {
        ctx.strokeStyle = palette.divider;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(colX - 14, stripTop + 62);
        ctx.lineTo(colX - 14, stripTop + stripHeight - 24);
        ctx.stroke();
      }

      ctx.fillStyle = palette.accent;
      ctx.font = '600 15px "IBM Plex Mono", monospace';
      ctx.fillText(mod.index, colX, stripTop + 82);

      ctx.fillStyle = palette.textPrimary;
      ctx.font = '700 19px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(mod.name, colX, stripTop + 112);

      ctx.fillStyle = palette.textSecondary;
      ctx.font = '400 16.5px "DM Sans", system-ui, sans-serif';
      wrapText(ctx, mod.role, colX, stripTop + 140, modWidth - 28, 24);
    });
  }

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `uc-growth-pitch-slide-${slideId}-${theme}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatPitchDeckText(): string {
  const slide1 = [
    `SLIDE 01 — ${ARCHITECTURE_SLIDE.kicker}`,
    `Headline: ${ARCHITECTURE_SLIDE.headline}`,
    `Subheadline: ${ARCHITECTURE_SLIDE.subheadline}`,
    '',
    '3-Step Visual Flow:',
    ...ARCHITECTURE_SLIDE.steps.map(
      (s) =>
        `${s.number}. ${s.stepLabel} (${s.subtitle})\n   ${s.description}\n${s.details
          .map((d) => `   - ${d}`)
          .join('\n')}`
    ),
    '',
    `${ARCHITECTURE_SLIDE.calloutLabel}:`,
    ...ARCHITECTURE_SLIDE.callouts.map((c) => `• ${c.title}: ${c.description}`),
  ];

  const slide2 = [
    '',
    '---',
    '',
    `SLIDE 02 — ${WORKFLOW_SLIDE.kicker}`,
    `Headline: ${WORKFLOW_SLIDE.headline}`,
    `Subheadline: ${WORKFLOW_SLIDE.subheadline}`,
    '',
    '5-Step End-to-End Pipeline:',
    ...WORKFLOW_SLIDE.steps.map(
      (s) =>
        `${s.number}. ${s.stage} — ${s.title}: ${s.description} (Output: ${s.output})`
    ),
    '',
    `${WORKFLOW_SLIDE.stripLabel}:`,
    ...WORKFLOW_SLIDE.modules.map((m) => `• ${m.index}. ${m.name}: ${m.role}`),
  ];

  return [...slide1, ...slide2].join('\n');
}
