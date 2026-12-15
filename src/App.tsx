import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Menu,
  Plus,
  Presentation,
  Trash2,
  X,
} from 'lucide-react';
import { BASELINE_DISCOVERY_REPORT } from './data/baselineCycle';
import { DiscoveryChatView, type ChatMessage } from './components/DiscoveryChatView';
import { EvidenceAuditView } from './components/EvidenceAuditView';
import { InsightBreakdownView } from './components/InsightBreakdownView';
import { NewCycleDrawer } from './components/NewCycleDrawer';
import { OpportunityMatrixView } from './components/OpportunityMatrixView';
import { PitchDeckSlideView } from './components/PitchDeckSlideView';
import { ResearchVectorsView } from './components/ResearchVectorsView';
import type {
  DiscoveryConfig,
  DiscoveryReport,
  InsightBreakdownItem,
  OpportunityMatrixRow,
} from './types/discovery';
import { postApiJson, warmUpBackend } from './utils/apiClient';
import { downloadTextFile, formatReportAsMarkdown } from './utils/exportReport';

type WorkspaceSection = 'chat' | 'matrix' | 'breakdown' | 'evidence' | 'vectors' | 'pitch-slide';

function getInitialSection(): WorkspaceSection {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'pitch-slide' || window.location.hash === '#pitch-slide') {
      return 'pitch-slide';
    }
  }
  return 'chat';
}

const STORAGE_KEY = 'uc_growth_discovery_cycles_v1';

const NAV_ITEMS: Array<{ id: WorkspaceSection; index: string; label: string; breadcrumb: string }> = [
  { id: 'chat', index: '01', label: 'Query Assistant', breadcrumb: 'Query Assistant' },
  { id: 'matrix', index: '02', label: 'Opportunity Sizing', breadcrumb: 'Opportunity Sizing & Comparison' },
  { id: 'breakdown', index: '03', label: 'Deep-Dive Insights', breadcrumb: 'Deep-Dive Insights' },
  { id: 'evidence', index: '04', label: 'Sources & Bias Check', breadcrumb: 'Sources & Bias Check' },
  { id: 'vectors', index: '05', label: 'Research Themes', breadcrumb: 'Research Themes' },
];

function loadSavedCycles(): DiscoveryReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [BASELINE_DISCOVERY_REPORT];
    const parsed = JSON.parse(raw) as DiscoveryReport[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [BASELINE_DISCOVERY_REPORT];
    }
    // Always use the latest baseline definition so newly added quantification fields appear immediately
    const customCycles = parsed.filter((c) => c.id !== BASELINE_DISCOVERY_REPORT.id);
    return [...customCycles, BASELINE_DISCOVERY_REPORT];
  } catch {
    return [BASELINE_DISCOVERY_REPORT];
  }
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function App() {
  const [cycles, setCycles] = useState<DiscoveryReport[]>(() => loadSavedCycles());
  const [activeCycleId, setActiveCycleId] = useState<string>(() => loadSavedCycles()[0].id);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>(() => getInitialSection());
  const [selectedRank, setSelectedRank] = useState<string>('01');

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isRunningCycle, setIsRunningCycle] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [copiedMemo, setCopiedMemo] = useState(false);
  const [chatThreads, setChatThreads] = useState<Record<string, ChatMessage[]>>({});
  const [chatDraftPrompt, setChatDraftPrompt] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cycles));
    } catch {
      // Ignore storage quota errors
    }
  }, [cycles]);

  useEffect(() => {
    warmUpBackend();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        warmUpBackend();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const activeReport = useMemo(
    () => cycles.find((c) => c.id === activeCycleId) ?? cycles[0] ?? BASELINE_DISCOVERY_REPORT,
    [cycles, activeCycleId]
  );

  const activeBreadcrumb =
    activeSection === 'pitch-slide'
      ? 'How It Works Slide'
      : (NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0]).breadcrumb;

  const handleSelectRankAndOpenBreakdown = (rank: string) => {
    setSelectedRank(rank);
    setActiveSection('breakdown');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskAboutBreakdown = (item: InsightBreakdownItem) => {
    setChatDraftPrompt(
      `Explain #${item.rank} (${item.frictionName}): why do customers quietly drop off here, and what offline options do they use instead?`
    );
    setActiveSection('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareInAssistant = (selectedRows: OpportunityMatrixRow[]) => {
    const labels = selectedRows.map((r) => `#${r.rank} (${r.frictionName})`).join(' vs. ');
    setChatDraftPrompt(
      `Compare ${labels}: contrast their estimated 90-day repeat impact ranges, exposed cohort shares, cross-category spillover, and evidence confidence—and highlight what trade-offs or data gaps separate them.`
    );
    setActiveSection('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCycle = (id: string) => {
    const target = cycles.find((c) => c.id === id);
    if (!target) return;
    setActiveCycleId(id);
    setSelectedRank(target.section1Matrix[0]?.rank ?? '01');
    setMobileNavOpen(false);
  };

  const handleDeleteCycle = (id: string) => {
    if (id === BASELINE_DISCOVERY_REPORT.id) return;
    setCycles((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeCycleId === id) {
        setActiveCycleId(next[0]?.id ?? BASELINE_DISCOVERY_REPORT.id);
      }
      return next;
    });
  };

  const handleRunCycle = async (config: DiscoveryConfig) => {
    setIsRunningCycle(true);
    setRunError(null);

    try {
      const payload = await postApiJson<{
        report?: DiscoveryReport;
        error?: string;
      }>({
        url: '/api/discover',
        body: config,
      });

      if (!payload.report) {
        throw new Error('The server returned an empty report. Please try again.');
      }

      const newReport = payload.report;
      setCycles((prev) => [newReport, ...prev]);
      setActiveCycleId(newReport.id);
      setSelectedRank(newReport.section1Matrix[0]?.rank ?? '01');
      setActiveSection('matrix');
      setDrawerOpen(false);
    } catch (err: unknown) {
      setRunError(
        err instanceof Error
          ? err.message
          : 'Unable to build a new report right now. Please try again.'
      );
    } finally {
      setIsRunningCycle(false);
    }
  };

  const handleExportMarkdown = () => {
    const md = formatReportAsMarkdown(activeReport);
    const slug = activeReport.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48);
    downloadTextFile(`uc-repeat-insights-${slug || 'report'}.md`, md);
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(formatReportAsMarkdown(activeReport));
      setCopiedMemo(true);
      window.setTimeout(() => setCopiedMemo(false), 1800);
    } catch {
      handleExportMarkdown();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0F172A] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/35 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between">
          <span className="font-display text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            UC Growth Insights
          </span>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-7">
          <div>
            <p className="px-2.5 text-[11px] font-semibold text-slate-400">
              Sections
            </p>
            <nav aria-label="Workspace sections" className="mt-2 space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileNavOpen(false);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                      isActive
                        ? 'bg-slate-100 font-semibold text-slate-900'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-[#4F46E5] font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="px-2.5 text-[11px] font-semibold text-slate-400">
              Pitch Deck
            </p>
            <nav aria-label="Pitch deck slides" className="mt-2 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setActiveSection('pitch-slide');
                  setMobileNavOpen(false);
                }}
                aria-current={activeSection === 'pitch-slide' ? 'page' : undefined}
                className={`w-full flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                  activeSection === 'pitch-slide'
                    ? 'bg-slate-100 font-semibold text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Presentation
                  className={`h-3.5 w-3.5 shrink-0 ${
                    activeSection === 'pitch-slide' ? 'text-[#4F46E5]' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">How It Works Slide</span>
              </button>
            </nav>
          </div>

          <div>
            <div className="flex items-center justify-between px-2.5">
              <p className="text-[11px] font-semibold text-slate-400">
                Saved Reports
              </p>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {cycles.length}
              </span>
            </div>
            <div className="mt-2 space-y-1">
              {cycles.map((cycle) => {
                const isCurrent = cycle.id === activeReport.id;
                const isBaseline = cycle.id === BASELINE_DISCOVERY_REPORT.id;
                return (
                  <div
                    key={cycle.id}
                    className={`group flex items-start justify-between gap-1 rounded-md px-2.5 py-2 transition-colors ${
                      isCurrent ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectCycle(cycle.id)}
                      className="min-w-0 flex-1 text-left focus-visible:outline-none"
                    >
                      <p
                        className={`text-xs font-medium leading-snug line-clamp-2 ${
                          isCurrent ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {cycle.title}
                      </p>
                      <p
                        className={`mt-1 font-mono text-[11px] tabular-nums ${
                          isCurrent ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {cycle.isLiveGenerated ? 'Live Run' : 'Baseline'} · {formatShortDate(cycle.createdAt)}
                      </p>
                    </button>
                    {!isBaseline && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCycle(cycle.id)}
                        aria-label={`Delete report ${cycle.title}`}
                        className={`mt-0.5 rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                          isCurrent
                            ? 'text-slate-300 hover:text-white'
                            : 'text-slate-400 hover:text-red-600'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 px-5 py-4 text-[11px] leading-relaxed text-slate-500">
          <p className="font-medium text-slate-700">Research Only</p>
          <p className="mt-0.5">
            Customer findings and evidence only (excludes InstaHelp; no feature pitches).
          </p>
        </div>
      </aside>

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden rounded-md p-2 -ml-2 text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-4 w-4" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
              {activeSection === 'pitch-slide' ? (
                <>
                  <span className="hidden sm:inline whitespace-nowrap">Pitch Deck</span>
                  <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
                  <span className="font-medium text-slate-900 truncate">{activeBreadcrumb}</span>
                </>
              ) : (
                <>
                  <span className="hidden sm:inline whitespace-nowrap">Consumer Growth</span>
                  <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
                  <span className="hidden md:inline whitespace-nowrap">90-Day Repeat</span>
                  <span className="hidden md:inline text-slate-300" aria-hidden="true">/</span>
                  <span className="font-medium text-slate-900 truncate">{activeBreadcrumb}</span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeSection === 'pitch-slide' ? (
              <button
                type="button"
                onClick={() => setActiveSection('chat')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
              >
                <span>Back to App</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                >
                  {copiedMemo ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>Copy Report</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                >
                  <Download className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunError(null);
                    setDrawerOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>New Research</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="mx-auto max-w-[1160px] space-y-7">
            {activeSection === 'pitch-slide' ? (
              <PitchDeckSlideView onBackToWorkspace={() => setActiveSection('chat')} />
            ) : (
              <>
                {/* Minimal Report Context Header */}
                <section
                  aria-labelledby="cycle-title-heading"
                  className="rounded-lg border border-slate-200 bg-white px-6 py-5"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">{activeReport.config.baselineMonth}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeReport.config.geography}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {activeReport.cycleSummary.totalSignalsSynthesized.toLocaleString()} reviews & posts
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>~84% revenue from repeat users</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">
                      {activeReport.section3EvidenceLog.confidenceRating.score} confidence
                    </span>
                  </div>

                  <h1
                    id="cycle-title-heading"
                    className="mt-2 text-xl font-bold tracking-tight text-slate-900"
                  >
                    {activeReport.title}
                  </h1>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-600 max-w-[78ch]">
                    {activeReport.cycleSummary.executiveDiscoveryThesis}
                  </p>
                </section>

                {/* Section View Switcher Bar (01 Query Assistant first) */}
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 overflow-x-auto">
                  <div role="tablist" aria-label="Report sections" className="flex items-center gap-6">
                    {NAV_ITEMS.map((item) => {
                      const isActive = activeSection === item.id;
                      return (
                        <button
                          key={item.id}
                          role="tab"
                          type="button"
                          aria-selected={isActive}
                          onClick={() => setActiveSection(item.id)}
                          className={`pb-3 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
                            isActive
                              ? 'border-[#4F46E5] text-slate-900'
                              : 'border-transparent text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <span className="font-mono text-xs mr-1.5 text-slate-400 tabular-nums">
                            {item.index}.
                          </span>
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Section Content */}
                {activeSection === 'chat' && (
                  <DiscoveryChatView
                    activeReport={activeReport}
                    messages={chatThreads[activeReport.id] ?? []}
                    onMessagesChange={(next) =>
                      setChatThreads((prev) => ({ ...prev, [activeReport.id]: next }))
                    }
                    draftPrompt={chatDraftPrompt}
                    onDraftConsumed={() => setChatDraftPrompt('')}
                  />
                )}

                {activeSection === 'matrix' && (
                  <OpportunityMatrixView
                    rows={activeReport.section1Matrix}
                    breakdowns={activeReport.section2Breakdowns}
                    onSelectRank={handleSelectRankAndOpenBreakdown}
                    onCompareInAssistant={handleCompareInAssistant}
                  />
                )}

                {activeSection === 'breakdown' && (
                  <InsightBreakdownView
                    breakdowns={activeReport.section2Breakdowns}
                    selectedRank={selectedRank}
                    onSelectRank={setSelectedRank}
                    onAskAboutItem={handleAskAboutBreakdown}
                  />
                )}

                {activeSection === 'evidence' && (
                  <EvidenceAuditView
                    evidenceLog={activeReport.section3EvidenceLog}
                    groundingSources={activeReport.groundingSources}
                    totalSignals={activeReport.cycleSummary.totalSignalsSynthesized}
                    silentChurnEstimate={activeReport.cycleSummary.silentChurnShareEstimate}
                  />
                )}

                {activeSection === 'vectors' && (
                  <ResearchVectorsView
                    vectors={activeReport.vectorCoverage}
                    onJumpToRank={handleSelectRankAndOpenBreakdown}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>

      <NewCycleDrawer
        key={activeReport.id}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        initialConfig={activeReport.config}
        isRunning={isRunningCycle}
        errorMessage={runError}
        onRunCycle={handleRunCycle}
      />
    </div>
  );
}
