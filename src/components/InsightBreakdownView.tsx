import { MessageSquare } from 'lucide-react';
import type { InsightBreakdownItem } from '../types/discovery';

interface InsightBreakdownViewProps {
  breakdowns: InsightBreakdownItem[];
  selectedRank: string;
  onSelectRank: (rank: string) => void;
  onAskAboutItem?: (item: InsightBreakdownItem) => void;
}

function getSignalTone(signalType: 'Drop-off Driver' | 'Silent Drift' | 'Return Driver'): string {
  switch (signalType) {
    case 'Drop-off Driver':
      return 'text-[#DC2626]';
    case 'Silent Drift':
      return 'text-[#B45309]';
    case 'Return Driver':
      return 'text-[#16A34A]';
  }
}

export function InsightBreakdownView({
  breakdowns,
  selectedRank,
  onSelectRank,
  onAskAboutItem,
}: InsightBreakdownViewProps) {
  const activeItem =
    breakdowns.find((b) => b.rank === selectedRank) ?? breakdowns[0];

  if (!activeItem) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm font-medium text-slate-900">No deep-dive insights available.</p>
      </div>
    );
  }

  return (
    <section aria-labelledby="section-2-heading" className="space-y-5">
      <div>
        <h2 id="section-2-heading" className="text-xl font-semibold tracking-tight text-slate-900">
          Deep-Dive Insights
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Why customers drop off, what they say in public forums, and what offline options they switch to.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Ranked Index Selector */}
        <nav
          aria-label="Ranked friction areas"
          className="lg:col-span-4 rounded-lg border border-slate-200 bg-white divide-y divide-slate-100"
        >
          {breakdowns.map((item) => {
            const isSelected = item.rank === activeItem.rank;
            return (
              <button
                key={item.rank}
                type="button"
                onClick={() => onSelectRank(item.rank)}
                aria-current={isSelected ? 'true' : undefined}
                className={`w-full text-left px-4 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F46E5] ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums mt-0.5 ${
                      isSelected ? 'text-indigo-300' : 'text-slate-400'
                    }`}
                  >
                    {item.rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[13px] font-semibold leading-snug ${
                        isSelected ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {item.frictionName}
                    </p>
                    <p
                      className={`mt-1 text-xs truncate ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {item.horizonWindow} · {item.researchVector}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Active Breakdown Detail */}
        <article className="lg:col-span-8 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
          <div className="p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    #{activeItem.rank}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.targetSegment}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeItem.horizonWindow}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">
                  {activeItem.frictionName}
                </h3>
              </div>

              {onAskAboutItem && (
                <button
                  type="button"
                  onClick={() => onAskAboutItem(activeItem)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Ask Assistant</span>
                </button>
              )}
            </div>
          </div>

          <div className="p-6">
            <h4 className="text-sm font-semibold text-slate-900">Why Customers Drop Off</h4>
            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-700 max-w-[72ch]">
              {activeItem.latentProblem}
            </p>
          </div>

          <div className="p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h4 className="text-sm font-semibold text-slate-900">What Customers Say</h4>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {activeItem.customerVoice.length} quotes
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {activeItem.customerVoice.map((v, idx) => (
                <figure key={idx} className="py-4 first:pt-0 last:pb-0">
                  <blockquote className="text-[14px] leading-relaxed text-slate-800">
                    &ldquo;{v.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{v.channel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{v.city}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-medium ${getSignalTone(v.signalType)}`}>
                      {v.signalType}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className="p-6">
            <h4 className="text-sm font-semibold text-slate-900">
              City & Household Differences
            </h4>
            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div>
                <p className="text-xs font-semibold text-slate-900">Metros vs. Tier-2</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {activeItem.crossCategoryAndRegionalVariations.metroVsTier2}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Household Type</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {activeItem.crossCategoryAndRegionalVariations.householdContext}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Service Category</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {activeItem.crossCategoryAndRegionalVariations.categoryDynamics}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h4 className="text-sm font-semibold text-slate-900">What Customers Use Instead</h4>
            <p className="mt-1 text-xs text-slate-500">
              Offline habits and local alternatives that replace Urban Company within 90 days.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-[12px] font-medium text-slate-500">
                    <th scope="col" className="pb-2.5 pr-4">
                      Offline Option
                    </th>
                    <th scope="col" className="pb-2.5 px-3">
                      When They Switch
                    </th>
                    <th scope="col" className="pb-2.5 px-3">
                      How It Happens
                    </th>
                    <th scope="col" className="pb-2.5 pl-3 text-right whitespace-nowrap">
                      Timing
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {activeItem.offlineAlternativeMapping.map((alt, idx) => (
                    <tr key={idx}>
                      <td className="py-3 pr-4 align-top font-medium text-slate-900">
                        {alt.alternativeChannel}
                      </td>
                      <td className="py-3 px-3 align-top text-slate-600">
                        {alt.triggerCondition}
                      </td>
                      <td className="py-3 px-3 align-top text-slate-600">
                        {alt.leakageMechanism}
                      </td>
                      <td className="py-3 pl-3 align-top text-right font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {alt.switchWindow}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
