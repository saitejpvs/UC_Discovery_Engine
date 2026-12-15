import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import type {
  CoreCategory,
  DiscoveryConfig,
  PublicDataSource,
  ResearchVectorName,
} from '../types/discovery';

interface NewCycleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialConfig: DiscoveryConfig;
  isRunning: boolean;
  errorMessage: string | null;
  onRunCycle: (config: DiscoveryConfig) => void;
}

const ALL_CATEGORIES: CoreCategory[] = [
  'Deep Cleaning',
  'AC Service/Repair',
  'Plumbing',
  'Salon/Grooming',
];

const ALL_SOURCES: PublicDataSource[] = [
  'App Stores',
  'Consumer Forums',
  'Community Platforms',
  'Social & Video Media',
  'Corporate Disclosures',
];

const ALL_VECTORS: ResearchVectorName[] = [
  'Post-Completion Mindset',
  'Trigger Mechanics',
  'Alternative Channels',
  'Verbatim Drivers',
  'Offline Leakage',
  'Divergent Pathways',
  'Cross-Category Chasm',
  'Latent Needs',
];

const GEOGRAPHY_OPTIONS = [
  'All India (Metros & Tier-2)',
  'Tier-1 Metros (Delhi NCR, Bengaluru, Mumbai, Hyderabad)',
  'Tier-2 Cities (Jaipur, Indore, Pune, Ahmedabad, Lucknow)',
  'Delhi NCR & Gurugram',
  'Bengaluru & Hyderabad',
  'Mumbai & Pune',
];

const HOUSEHOLD_OPTIONS = [
  'All Households (Nuclear, Joint, Gated & Independent)',
  'Nuclear Families in Gated Societies',
  'Joint Families & Independent Homes',
  'Young Working Renters / Shared Flats',
];

const ACQUISITION_OPTIONS = [
  'All Acquisition Vectors',
  'Performance Marketing (Promo / First-Order Acquired)',
  'Word-of-Mouth & Society Referrals',
  'Organic Search & Brand Recall',
];

const HORIZON_OPTIONS = [
  'Full 90-Day Window (Days 1–90)',
  'Days 1–7 (Right After Service)',
  'Days 8–30 (First Month)',
  'Days 31–90 (Months 2 & 3)',
];

const BASELINE_MONTH_OPTIONS = [
  'August 2026 (90-Day Mature Cohort)',
  'July 2026 (90-Day Mature Cohort)',
  'June 2026 (Pre-Monsoon Cohort)',
  'April 2026 (Peak Summer AC Cohort)',
  'October 2025 (Festive Deep-Clean Cohort)',
];

export function NewCycleDrawer({
  isOpen,
  onClose,
  initialConfig,
  isRunning,
  errorMessage,
  onRunCycle,
}: NewCycleDrawerProps) {
  const [config, setConfig] = useState<DiscoveryConfig>(initialConfig);

  if (!isOpen) return null;

  const toggleCategory = (category: CoreCategory) => {
    setConfig((prev) => {
      const exists = prev.categories.includes(category);
      if (exists && prev.categories.length === 1) return prev;
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== category)
          : [...prev.categories, category],
      };
    });
  };

  const toggleSource = (source: PublicDataSource) => {
    setConfig((prev) => {
      const exists = prev.sources.includes(source);
      if (exists && prev.sources.length === 1) return prev;
      return {
        ...prev,
        sources: exists
          ? prev.sources.filter((s) => s !== source)
          : [...prev.sources, source],
      };
    });
  };

  const toggleVector = (vector: ResearchVectorName) => {
    setConfig((prev) => {
      const exists = prev.researchVectors.includes(vector);
      if (exists && prev.researchVectors.length === 1) return prev;
      return {
        ...prev,
        researchVectors: exists
          ? prev.researchVectors.filter((v) => v !== vector)
          : [...prev.researchVectors, vector],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRunCycle(config);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div className="relative flex h-full w-full max-w-2xl flex-col bg-white border-l border-slate-200 shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="drawer-title" className="text-base font-semibold text-slate-900">
              Run New Research Report
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Gather fresh public feedback for a specific city, category, or customer question.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isRunning}
            aria-label="Close drawer"
            className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form id="discovery-cycle-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              <p className="font-semibold">Could not generate report</p>
              <p className="mt-1 leading-relaxed">{errorMessage}</p>
            </div>
          )}

          <div className="space-y-2.5">
            <label htmlFor="baseline-month" className="block text-xs font-semibold text-slate-900">
              First-Booking Month
            </label>
            <select
              id="baseline-month"
              value={config.baselineMonth}
              onChange={(e) => setConfig((p) => ({ ...p, baselineMonth: e.target.value }))}
              disabled={isRunning}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            >
              {BASELINE_MONTH_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900">
                Service Categories
              </span>
              <span className="text-[11px] text-slate-500">
                InstaHelp excluded
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ALL_CATEGORIES.map((category) => {
                const selected = config.categories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    disabled={isRunning}
                    onClick={() => toggleCategory(category)}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-slate-100">
            <div className="space-y-1.5">
              <label htmlFor="geography-select" className="block text-xs font-semibold text-slate-900">
                City & Region
              </label>
              <select
                id="geography-select"
                value={config.geography}
                onChange={(e) => setConfig((p) => ({ ...p, geography: e.target.value }))}
                disabled={isRunning}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                {GEOGRAPHY_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="household-select" className="block text-xs font-semibold text-slate-900">
                Household Type
              </label>
              <select
                id="household-select"
                value={config.householdType}
                onChange={(e) => setConfig((p) => ({ ...p, householdType: e.target.value }))}
                disabled={isRunning}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                {HOUSEHOLD_OPTIONS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="acquisition-select" className="block text-xs font-semibold text-slate-900">
                How Customers Found UC
              </label>
              <select
                id="acquisition-select"
                value={config.acquisitionVector}
                onChange={(e) => setConfig((p) => ({ ...p, acquisitionVector: e.target.value }))}
                disabled={isRunning}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                {ACQUISITION_OPTIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="horizon-select" className="block text-xs font-semibold text-slate-900">
                Time After First Booking
              </label>
              <select
                id="horizon-select"
                value={config.horizon}
                onChange={(e) => setConfig((p) => ({ ...p, horizon: e.target.value }))}
                disabled={isRunning}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                {HORIZON_OPTIONS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <span className="block text-xs font-semibold text-slate-900">
              Public Sources to Scan
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALL_SOURCES.map((src) => {
                const selected = config.sources.includes(src);
                return (
                  <label
                    key={src}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 cursor-pointer hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={isRunning}
                      onChange={() => toggleSource(src)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
                    />
                    <span>{src}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <span className="block text-xs font-semibold text-slate-900">
              Research Themes ({config.researchVectors.length}/8 selected)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALL_VECTORS.map((vec) => {
                const selected = config.researchVectors.includes(vec);
                return (
                  <label
                    key={vec}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 cursor-pointer hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={isRunning}
                      onChange={() => toggleVector(vec)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
                    />
                    <span>{vec}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <label htmlFor="custom-hypothesis" className="block text-xs font-semibold text-slate-900">
              Specific Question to Focus On (Optional)
            </label>
            <textarea
              id="custom-hypothesis"
              rows={3}
              value={config.customHypothesis}
              disabled={isRunning}
              onChange={(e) => setConfig((p) => ({ ...p, customHypothesis: e.target.value }))}
              placeholder="e.g., Why do Bengaluru Salon customers rarely try AC Repair or Deep Cleaning within 90 days?"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={config.useLiveSearch}
                disabled={isRunning}
                onChange={(e) => setConfig((p) => ({ ...p, useLiveSearch: e.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
              />
              <div className="text-xs">
                <p className="font-semibold text-slate-900">
                  Include Live Web Search
                </p>
                <p className="mt-0.5 text-slate-600 leading-relaxed">
                  Scans live Reddit threads, app store reviews, and consumer forums before generating the report, and attaches verified web links.
                </p>
              </div>
            </label>
          </div>
        </form>

        <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-slate-50/60 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isRunning}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="discovery-cycle-form"
            disabled={isRunning}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-70 transition-colors whitespace-nowrap shrink-0"
          >
            {isRunning ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Building Report...</span>
              </>
            ) : (
              <span>Generate Report</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
