import { ExternalLink } from 'lucide-react';
import type { DiscoveryReport } from '../types/discovery';

interface EvidenceAuditViewProps {
  evidenceLog: DiscoveryReport['section3EvidenceLog'];
  groundingSources: DiscoveryReport['groundingSources'];
  totalSignals: number;
  silentChurnEstimate: string;
}

const CHANNEL_BAR_COLORS: Record<string, string> = {
  'Community Platforms': 'bg-[#4F46E5]',
  'App Stores': 'bg-[#0F172A]',
  'Consumer Forums': 'bg-[#64748B]',
  'Social & Video Media': 'bg-[#94A3B8]',
  'Corporate Disclosures': 'bg-[#CBD5E1]',
};

function getConfidenceColor(score: 'High' | 'Medium' | 'Low'): string {
  switch (score) {
    case 'High':
      return 'text-[#16A34A]';
    case 'Medium':
      return 'text-[#B45309]';
    case 'Low':
      return 'text-[#DC2626]';
  }
}

export function EvidenceAuditView({
  evidenceLog,
  groundingSources,
  totalSignals,
  silentChurnEstimate,
}: EvidenceAuditViewProps) {
  const { sourceTraceabilityMatrix, biasMitigationAudit, confidenceRating } = evidenceLog;

  return (
    <section aria-labelledby="section-3-heading" className="space-y-6">
      <div>
        <h2 id="section-3-heading" className="text-xl font-semibold tracking-tight text-slate-900">
          Sources & Bias Check
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Where the public feedback came from, how we balanced negative review bias, and what gaps remain.
        </p>
      </div>

      {/* Source Breakdown */}
      <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
        <div className="p-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Where the Feedback Came From</h3>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              {totalSignals.toLocaleString()} reviews & posts · {silentChurnEstimate}
            </p>
          </div>

          <div className="mt-4">
            <div
              className="flex h-2.5 w-full overflow-hidden rounded-sm bg-slate-100"
              role="img"
              aria-label="Source share bar"
            >
              {sourceTraceabilityMatrix.map((src) => (
                <div
                  key={src.channelName}
                  style={{ width: `${src.contributionPercent}%` }}
                  className={`${CHANNEL_BAR_COLORS[src.channelName] ?? 'bg-slate-400'} border-r border-white last:border-r-0`}
                  title={`${src.channelName}: ${src.contributionPercent}%`}
                />
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
              {sourceTraceabilityMatrix.map((src) => (
                <div key={src.channelName} className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2 w-2 rounded-xs ${CHANNEL_BAR_COLORS[src.channelName] ?? 'bg-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span>{src.channelName}</span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {src.contributionPercent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[12px] font-medium text-slate-500">
                <th scope="col" className="py-3 pl-6 pr-3">
                  Source
                </th>
                <th scope="col" className="py-3 px-3">
                  Platforms Included
                </th>
                <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                  Share
                </th>
                <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                  Items
                </th>
                <th scope="col" className="py-3 px-3">
                  Typical Bias
                </th>
                <th scope="col" className="py-3 pl-3 pr-6">
                  Main Insights Found
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px] leading-relaxed">
              {sourceTraceabilityMatrix.map((row) => (
                <tr key={row.channelName} className="hover:bg-slate-50/60">
                  <td className="py-3.5 pl-6 pr-3 align-top font-medium text-slate-900 whitespace-nowrap">
                    {row.channelName}
                  </td>
                  <td className="py-3.5 px-3 align-top text-slate-600">
                    {row.platformsSampled}
                  </td>
                  <td className="py-3.5 px-3 align-top text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                    {row.contributionPercent}%
                  </td>
                  <td className="py-3.5 px-3 align-top text-right font-mono text-xs text-slate-600 tabular-nums">
                    {row.signalsAnalyzed.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 align-top text-slate-600">
                    {row.dominantSkew}
                  </td>
                  <td className="py-3.5 pl-3 pr-6 align-top text-slate-600">
                    {row.keySignalTypes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bias Check + Confidence */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
          <div className="p-6">
            <h3 className="text-sm font-semibold text-slate-900">How We Corrected for Bias</h3>
            <p className="mt-1 text-xs text-slate-500">
              Steps taken to avoid over-weighting angry reviews and to surface quiet non-returners.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            <div className="p-6 space-y-5">
              <div>
                <h4 className="text-xs font-semibold text-slate-900">
                  01. Balancing Loud Complaints
                </h4>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {biasMitigationAudit.vocalMinorityAdjustment}
                </p>
              </div>
              <div className="pt-5 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-slate-900">
                  02. Tracking Offline Habits
                </h4>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {biasMitigationAudit.behavioralProxyFindings}
                </p>
              </div>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <h4 className="text-xs font-semibold text-slate-900">
                  03. Finding Quiet Non-Returners
                </h4>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {biasMitigationAudit.silentChurnTriangulation}
                </p>
              </div>
              <div className="pt-5 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-slate-900">
                  04. Segment Coverage
                </h4>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  {biasMitigationAudit.segmentationCoverage}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
          <div className="p-6">
            <p className="text-xs font-medium text-slate-500">Confidence Level</p>
            <div className="mt-2">
              <span className={`text-2xl font-bold tracking-tight ${getConfidenceColor(confidenceRating.score)}`}>
                {confidenceRating.score}
              </span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
              {confidenceRating.rationale}
            </p>
          </div>
          <div className="p-6">
            <h4 className="text-xs font-semibold text-slate-900">
              What Public Reviews Can’t Show
            </h4>
            <ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-slate-600">
              {confidenceRating.dataGaps.map((gap, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-400 tabular-nums mt-0.5">
                    0{index + 1}
                  </span>
                  <span>{gap}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {groundingSources.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-sm font-semibold text-slate-900">Live Web Sources</h3>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {groundingSources.length} links
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {groundingSources.map((src, idx) => (
              <a
                key={`${src.uri}-${idx}`}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-md border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
              >
                <span className="truncate font-medium text-slate-900">{src.title}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
