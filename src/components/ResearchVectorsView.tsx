import { ArrowUpRight } from 'lucide-react';
import type { VectorSynthesisItem } from '../types/discovery';

interface ResearchVectorsViewProps {
  vectors: VectorSynthesisItem[];
  onJumpToRank: (rank: string) => void;
}

export function ResearchVectorsView({ vectors, onJumpToRank }: ResearchVectorsViewProps) {
  return (
    <section aria-labelledby="vectors-heading" className="space-y-5">
      <div>
        <h2 id="vectors-heading" className="text-xl font-semibold tracking-tight text-slate-900">
          8 Key Research Themes
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Summary of customer behavior across every lens studied in this report.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 rounded-lg border border-slate-200 bg-white overflow-hidden">
        {vectors.map((item, idx) => {
          const indexLabel = String(idx + 1).padStart(2, '0');
          return (
            <div
              key={item.vector}
              className="p-6 border-b border-slate-200 md:odd:border-r last:border-b-0 md:[&:nth-last-child(2)]:border-b-0 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-400 tabular-nums">
                    {indexLabel}
                  </span>
                  <span className="font-mono tabular-nums">{item.dominantHorizon}</span>
                </div>
                <h3 className="mt-2 text-[15px] font-semibold text-slate-900">
                  {item.vector}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                  {item.coreFinding}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500">Related Issues:</span>
                {item.linkedRanks.length > 0 ? (
                  item.linkedRanks.map((rank) => (
                    <button
                      key={rank}
                      type="button"
                      onClick={() => onJumpToRank(rank)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 hover:border-[#4F46E5] hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                    >
                      <span>#{rank}</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">Across all categories</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
