import { Fragment, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Maximize2,
  Minimize2,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  ARCHITECTURE_SLIDE,
  WORKFLOW_SLIDE,
  exportPitchSlidePng,
  formatPitchDeckText,
  type ArchitectureStep,
  type PitchSlideId,
  type SlideTheme,
} from '../utils/exportSlidePng';

interface PitchDeckSlideViewProps {
  onBackToWorkspace?: () => void;
}

const SLIDE_ORDER: PitchSlideId[] = ['architecture', 'workflow'];

function StepIcon({
  icon,
  className,
}: {
  icon: ArchitectureStep['icon'];
  className?: string;
}) {
  if (icon === 'capture') {
    return <MonitorSmartphone className={className} aria-hidden="true" />;
  }
  if (icon === 'orchestrate') {
    return <ShieldCheck className={className} aria-hidden="true" />;
  }
  return <Sparkles className={className} aria-hidden="true" />;
}

function ArchitectureSlideCanvas({
  theme,
  isFullscreen,
}: {
  theme: SlideTheme;
  isFullscreen: boolean;
}) {
  const isDark = theme === 'dark';

  return (
    <article
      aria-label="Slide 1: How it works architecture overview"
      className={`relative w-full overflow-hidden rounded-xl border transition-colors duration-200 ${
        isDark
          ? 'border-slate-800 bg-[#0B1120] text-slate-50'
          : 'border-slate-200 bg-white text-slate-900'
      } ${
        isFullscreen
          ? 'max-w-[1360px] lg:aspect-[16/9] shadow-2xl'
          : 'lg:aspect-[16/9] shadow-sm'
      }`}
    >
      <div
        className={`h-1.5 w-full ${isDark ? 'bg-blue-400' : 'bg-blue-600'}`}
        aria-hidden="true"
      />

      <div className="flex h-full flex-col justify-between p-6 sm:p-8 lg:p-10">
        {/* Slide Header */}
        <header className="flex items-start justify-between gap-4">
          <div className="max-w-4xl">
            <p
              className={`text-xs sm:text-[13px] font-semibold tracking-tight ${
                isDark ? 'text-blue-400' : 'text-blue-600'
              }`}
            >
              {ARCHITECTURE_SLIDE.kicker}
            </p>
            <h2
              className={`mt-2 font-display text-2xl sm:text-3xl lg:text-[34px] font-bold leading-[1.15] tracking-tight ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {ARCHITECTURE_SLIDE.headline}
            </h2>
            <p
              className={`mt-2.5 text-sm sm:text-[15px] lg:text-[16px] leading-relaxed max-w-[70ch] ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {ARCHITECTURE_SLIDE.subheadline}
            </p>
          </div>
          <span
            className={`hidden sm:inline font-mono text-xs tabular-nums shrink-0 ${
              isDark ? 'text-slate-400' : 'text-slate-400'
            }`}
          >
            01 / 02
          </span>
        </header>

        {/* 3 Horizontal Cards with Left-to-Right Arrows */}
        <section
          aria-label="3-step AI architecture flow"
          className="my-5 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-3 lg:gap-3.5"
        >
          {ARCHITECTURE_SLIDE.steps.map((step, index) => (
            <Fragment key={step.number}>
              <div
                className={`flex flex-col rounded-xl border p-5 ${
                  isDark
                    ? 'border-slate-800 bg-[#111827]'
                    : 'border-slate-200 bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      isDark
                        ? 'bg-blue-500/12 text-blue-400'
                        : 'bg-blue-50 text-blue-600'
                    }`}
                  >
                    <StepIcon icon={step.icon} className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                    {step.number}
                  </span>
                </div>

                <p
                  className={`mt-3.5 text-xs font-semibold ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`}
                >
                  {step.subtitle}
                </p>

                <h3
                  className={`mt-0.5 font-display text-base sm:text-[18px] font-bold tracking-tight ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {step.stepLabel}
                </h3>

                <p
                  className={`mt-2 text-[13px] leading-relaxed ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {step.description}
                </p>

                <ul
                  className={`mt-3.5 pt-3 border-t space-y-1.5 text-[12.5px] leading-snug ${
                    isDark
                      ? 'border-slate-800 text-slate-300'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {step.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2">
                      <span
                        className={`mt-[1px] font-bold ${
                          isDark ? 'text-blue-400' : 'text-blue-600'
                        }`}
                        aria-hidden="true"
                      >
                        •
                      </span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {index < ARCHITECTURE_SLIDE.steps.length - 1 && (
                <div
                  className="flex items-center justify-center py-0.5 lg:py-0"
                  aria-hidden="true"
                >
                  <ArrowRight
                    className={`hidden lg:block h-5 w-5 ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                  />
                  <ArrowDown
                    className={`block lg:hidden h-5 w-5 ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                  />
                </div>
              )}
            </Fragment>
          ))}
        </section>

        {/* Bottom Callout Strip */}
        <footer
          aria-label="Why this matters"
          className={`rounded-xl border px-5 py-4 ${
            isDark
              ? 'border-slate-800 bg-[#0F172A]'
              : 'border-slate-200 bg-[#F8FAFC]'
          }`}
        >
          <p
            className={`text-xs font-semibold ${
              isDark ? 'text-blue-400' : 'text-blue-600'
            }`}
          >
            {ARCHITECTURE_SLIDE.calloutLabel}
          </p>

          <div
            className={`mt-2.5 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 md:divide-x ${
              isDark ? 'md:divide-slate-800' : 'md:divide-slate-200'
            }`}
          >
            {ARCHITECTURE_SLIDE.callouts.map((item, idx) => (
              <div
                key={item.title}
                className={
                  idx === 0
                    ? 'md:pr-5'
                    : idx === 1
                      ? 'md:px-5'
                      : 'md:pl-5'
                }
              >
                <p
                  className={`font-display text-[13.5px] font-semibold ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {item.title}
                </p>
                <p
                  className={`mt-1 text-[12.5px] leading-snug ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </footer>
      </div>
    </article>
  );
}

function WorkflowSlideCanvas({
  theme,
  isFullscreen,
}: {
  theme: SlideTheme;
  isFullscreen: boolean;
}) {
  const isDark = theme === 'dark';

  return (
    <article
      aria-label="Slide 2: End-to-end 5-step app workflow"
      className={`relative w-full overflow-hidden rounded-xl border transition-colors duration-200 ${
        isDark
          ? 'border-slate-800 bg-[#0B1120] text-slate-50'
          : 'border-slate-200 bg-white text-slate-900'
      } ${
        isFullscreen
          ? 'max-w-[1360px] lg:aspect-[16/9] shadow-2xl'
          : 'lg:aspect-[16/9] shadow-sm'
      }`}
    >
      <div
        className={`h-1.5 w-full ${isDark ? 'bg-blue-400' : 'bg-blue-600'}`}
        aria-hidden="true"
      />

      <div className="flex h-full flex-col justify-between p-6 sm:p-8 lg:p-10">
        {/* Slide Header */}
        <header className="flex items-start justify-between gap-4">
          <div className="max-w-4xl">
            <p
              className={`text-xs sm:text-[13px] font-semibold tracking-tight ${
                isDark ? 'text-blue-400' : 'text-blue-600'
              }`}
            >
              {WORKFLOW_SLIDE.kicker}
            </p>
            <h2
              className={`mt-2 font-display text-2xl sm:text-3xl lg:text-[32px] font-bold leading-[1.15] tracking-tight ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {WORKFLOW_SLIDE.headline}
            </h2>
            <p
              className={`mt-2 text-sm sm:text-[15px] leading-relaxed max-w-[74ch] ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {WORKFLOW_SLIDE.subheadline}
            </p>
          </div>
          <span className="hidden sm:inline font-mono text-xs text-slate-400 tabular-nums shrink-0">
            02 / 02
          </span>
        </header>

        {/* 5-Step End-to-End Flow */}
        <section
          aria-label="5-step discovery pipeline"
          className="my-5 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] items-stretch gap-2.5 lg:gap-2"
        >
          {WORKFLOW_SLIDE.steps.map((step, index) => (
            <Fragment key={step.number}>
              <div
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  isDark
                    ? 'border-slate-800 bg-[#111827]'
                    : 'border-slate-200 bg-[#F8FAFC]'
                }`}
              >
                <div>
                  <p
                    className={`font-mono text-[11px] font-semibold tabular-nums ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                  >
                    {step.number} · {step.stage}
                  </p>
                  <h3
                    className={`mt-2 font-display text-[15px] font-bold leading-snug tracking-tight ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={`mt-2 text-[12.5px] leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {step.description}
                  </p>
                </div>

                <div
                  className={`mt-4 pt-2.5 border-t ${
                    isDark ? 'border-slate-800' : 'border-slate-200'
                  }`}
                >
                  <p className="text-[10.5px] font-medium text-slate-400">Output</p>
                  <p
                    className={`mt-0.5 text-[12px] font-semibold ${
                      isDark ? 'text-slate-100' : 'text-slate-800'
                    }`}
                  >
                    {step.output}
                  </p>
                </div>
              </div>

              {index < WORKFLOW_SLIDE.steps.length - 1 && (
                <div
                  className="flex items-center justify-center py-0.5 lg:py-0"
                  aria-hidden="true"
                >
                  <ArrowRight
                    className={`hidden lg:block h-4 w-4 ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                  />
                  <ArrowDown
                    className={`block lg:hidden h-4 w-4 ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                  />
                </div>
              )}
            </Fragment>
          ))}
        </section>

        {/* Bottom Strip: 5 Connected App Modules */}
        <footer
          aria-label="5 connected workspace views"
          className={`rounded-xl border px-5 py-4 ${
            isDark
              ? 'border-slate-800 bg-[#0F172A]'
              : 'border-slate-200 bg-[#F8FAFC]'
          }`}
        >
          <p
            className={`text-xs font-semibold ${
              isDark ? 'text-blue-400' : 'text-blue-600'
            }`}
          >
            {WORKFLOW_SLIDE.stripLabel}
          </p>

          <div
            className={`mt-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-0 lg:divide-x ${
              isDark ? 'lg:divide-slate-800' : 'lg:divide-slate-200'
            }`}
          >
            {WORKFLOW_SLIDE.modules.map((mod, idx) => (
              <div
                key={mod.index}
                className={
                  idx === 0
                    ? 'lg:pr-4'
                    : idx === WORKFLOW_SLIDE.modules.length - 1
                      ? 'lg:pl-4'
                      : 'lg:px-4'
                }
              >
                <p
                  className={`font-mono text-[11px] font-semibold tabular-nums ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`}
                >
                  {mod.index}
                </p>
                <p
                  className={`mt-0.5 font-display text-[13px] font-semibold ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {mod.name}
                </p>
                <p
                  className={`mt-0.5 text-[11.5px] leading-snug ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {mod.role}
                </p>
              </div>
            ))}
          </div>
        </footer>
      </div>
    </article>
  );
}

export function PitchDeckSlideView({ onBackToWorkspace }: PitchDeckSlideViewProps) {
  const [activeSlide, setActiveSlide] = useState<PitchSlideId>('architecture');
  const [theme, setTheme] = useState<SlideTheme>('light');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const currentIdx = SLIDE_ORDER.indexOf(activeSlide);

  const goToPrev = () => {
    setActiveSlide(SLIDE_ORDER[(currentIdx - 1 + SLIDE_ORDER.length) % SLIDE_ORDER.length]);
  };

  const goToNext = () => {
    setActiveSlide(SLIDE_ORDER[(currentIdx + 1) % SLIDE_ORDER.length]);
  };

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFullscreen(false);
      } else if (event.key === 'ArrowRight') {
        setActiveSlide((prev) => (prev === 'architecture' ? 'workflow' : 'architecture'));
      } else if (event.key === 'ArrowLeft') {
        setActiveSlide((prev) => (prev === 'workflow' ? 'architecture' : 'workflow'));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const handleCopyDeckText = async () => {
    try {
      await navigator.clipboard.writeText(formatPitchDeckText());
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      setExportError('Clipboard access was blocked by the browser.');
    }
  };

  const handleDownloadPng = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      await exportPitchSlidePng(activeSlide, theme);
    } catch (err: unknown) {
      setExportError(
        err instanceof Error ? err.message : 'Unable to export PNG right now.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const renderActiveSlide = (fullscreenMode: boolean) =>
    activeSlide === 'architecture' ? (
      <ArchitectureSlideCanvas theme={theme} isFullscreen={fullscreenMode} />
    ) : (
      <WorkflowSlideCanvas theme={theme} isFullscreen={fullscreenMode} />
    );

  return (
    <>
      <div className="space-y-5">
        {/* Deck Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Pitch Deck</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">2 Slides · 16:9</span>
              {onBackToWorkspace && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onBackToWorkspace}
                    className="font-medium text-slate-700 hover:text-slate-900 underline-offset-2 hover:underline"
                  >
                    Back to Query Assistant
                  </button>
                </>
              )}
            </div>
            <h1 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900">
              How It Works — Pitch Deck
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Theme Toggle */}
            <div
              role="group"
              aria-label="Slide theme"
              className="inline-flex items-center rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Light Slide
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  theme === 'dark'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Dark Slide
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyDeckText}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            >
              {copiedText ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                  <span>Copied Deck</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Copy Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            >
              <Download className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>{isExporting ? 'Exporting...' : 'Download PNG'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Present</span>
            </button>
          </div>
        </div>

        {/* Slide Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div role="tablist" aria-label="Pitch deck slides" className="flex items-center gap-5">
            <button
              type="button"
              role="tab"
              aria-selected={activeSlide === 'architecture'}
              onClick={() => setActiveSlide('architecture')}
              className={`pb-1 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeSlide === 'architecture'
                  ? 'border-[#2563EB] text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className="font-mono text-xs mr-1.5 text-slate-400 tabular-nums">01.</span>
              How It Works (3-Step Stack)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSlide === 'workflow'}
              onClick={() => setActiveSlide('workflow')}
              className={`pb-1 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeSlide === 'workflow'
                  ? 'border-[#2563EB] text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className="font-mono text-xs mr-1.5 text-slate-400 tabular-nums">02.</span>
              End-to-End App Workflow (5 Steps)
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Previous slide"
              className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-1.5 font-mono text-xs text-slate-500 tabular-nums">
              0{currentIdx + 1} / 02
            </span>
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next slide"
              className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {exportError && (
          <p className="text-xs text-red-600" role="alert">
            {exportError}
          </p>
        )}

        {/* Active 16:9 Slide Canvas */}
        {renderActiveSlide(false)}
      </div>

      {/* Full-Viewport Presentation Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen pitch deck presentation"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-8 ${
            theme === 'dark' ? 'bg-[#050811]' : 'bg-slate-950/92'
          }`}
        >
          <div className="mb-4 flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-lg bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setActiveSlide('architecture')}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeSlide === 'architecture'
                      ? 'bg-white text-slate-900'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  01 · Architecture
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlide('workflow')}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeSlide === 'workflow'
                      ? 'bg-white text-slate-900'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  02 · 5-Step Workflow
                </button>
              </div>

              <div className="inline-flex items-center rounded-lg bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    theme === 'light'
                      ? 'bg-white text-slate-900'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    theme === 'dark'
                      ? 'bg-white text-slate-900'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isExporting ? 'Exporting...' : 'Download PNG'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exit (Esc)</span>
              </button>
            </div>
          </div>

          {renderActiveSlide(true)}
        </div>
      )}
    </>
  );
}
