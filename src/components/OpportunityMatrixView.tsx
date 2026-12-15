import { useMemo, useState } from 'react';
import { ArrowUpRight, MessageSquare, Search, X } from 'lucide-react';
import type {
  ChurnMechanism,
  InsightBreakdownItem,
  OpportunityMatrixRow,
  OpportunityQuantification,
} from '../types/discovery';

interface OpportunityMatrixViewProps {
  rows: OpportunityMatrixRow[];
  breakdowns: InsightBreakdownItem[];
  onSelectRank: (rank: string) => void;
  onCompareInAssistant?: (selectedRows: OpportunityMatrixRow[]) => void;
}

type SortKey = 'rank' | 'impact' | 'reach' | 'evidence';

const CHURN_FILTERS: Array<{ value: 'All' | ChurnMechanism; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'Silent Churn', label: 'Silent Drop-Off' },
  { value: 'Vocal Complaint', label: 'Public Complaint' },
  { value: 'Hybrid (Vocal + Silent)', label: 'Both' },
];

const HORIZON_FILTERS = ['All Windows', 'Days 1–7', 'Days 8–30', 'Days 31–90'];
const COHORT_PRESETS = [50000, 100000, 250000];

const DEFAULT_QUANTIFICATION: OpportunityQuantification = {
  liftMinPct: 1.0,
  liftMaxPct: 2.0,
  affectedCohortSharePct: 25,
  signalSharePct: 12,
  evidenceStrength: 'Medium',
  quantificationBasis:
    'Directional estimate derived from public signal frequency and category repeat intervals.',
  comparisonAxes: {
    addressableReach: 3,
    repeatSeverity: 3,
    crossCategorySpillover: 3,
    measurementConfidence: 3,
  },
};

function getQuant(row: OpportunityMatrixRow): OpportunityQuantification {
  return row.quantification ?? DEFAULT_QUANTIFICATION;
}

function getMidpointLift(row: OpportunityMatrixRow): number {
  const q = getQuant(row);
  return (q.liftMinPct + q.liftMaxPct) / 2;
}

function formatChurnLabel(mechanism: ChurnMechanism): string {
  switch (mechanism) {
    case 'Vocal Complaint':
      return 'Public Complaint';
    case 'Silent Churn':
      return 'Silent Drop-Off';
    case 'Hybrid (Vocal + Silent)':
      return 'Both';
  }
}

function getChurnTextTone(mechanism: ChurnMechanism): string {
  switch (mechanism) {
    case 'Vocal Complaint':
      return 'text-[#DC2626] font-medium';
    case 'Silent Churn':
      return 'text-[#B45309] font-medium';
    case 'Hybrid (Vocal + Silent)':
      return 'text-[#4338CA] font-medium';
  }
}

function getChurnStrokeFill(mechanism: ChurnMechanism): { fill: string; stroke: string } {
  switch (mechanism) {
    case 'Vocal Complaint':
      return { fill: '#DC2626', stroke: '#991B1B' };
    case 'Silent Churn':
      return { fill: '#D97706', stroke: '#92400E' };
    case 'Hybrid (Vocal + Silent)':
      return { fill: '#4F46E5', stroke: '#3730A3' };
  }
}

function formatCount(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

export function OpportunityMatrixView({
  rows,
  breakdowns,
  onSelectRank,
  onCompareInAssistant,
}: OpportunityMatrixViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [churnFilter, setChurnFilter] = useState<'All' | ChurnMechanism>('All');
  const [horizonFilter, setHorizonFilter] = useState<string>('All Windows');
  const [sortBy, setSortBy] = useState<SortKey>('impact');
  const [monthlyCohortSize, setMonthlyCohortSize] = useState<number>(100000);
  const [hoveredRank, setHoveredRank] = useState<string | null>(null);
  const [comparedRanks, setComparedRanks] = useState<string[]>(() =>
    rows.slice(0, 3).map((r) => r.rank)
  );

  // Keep compared ranks valid when switching reports
  const validComparedRanks = useMemo(() => {
    const validSet = new Set(rows.map((r) => r.rank));
    const kept = comparedRanks.filter((r) => validSet.has(r));
    if (kept.length > 0) return kept;
    return rows.slice(0, Math.min(3, rows.length)).map((r) => r.rank);
  }, [rows, comparedRanks]);

  const comparedRows = useMemo(
    () =>
      validComparedRanks
        .map((rank) => rows.find((r) => r.rank === rank))
        .filter((r): r is OpportunityMatrixRow => Boolean(r)),
    [rows, validComparedRanks]
  );

  const toggleCompareRank = (rank: string) => {
    setComparedRanks((prev) => {
      const validSet = new Set(rows.map((r) => r.rank));
      const clean = prev.filter((r) => validSet.has(r));
      if (clean.includes(rank)) {
        return clean.length > 1 ? clean.filter((r) => r !== rank) : clean;
      }
      if (clean.length >= 3) {
        return [...clean.slice(1), rank];
      }
      return [...clean, rank];
    });
  };

  const filteredAndSortedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (churnFilter !== 'All' && row.churnMechanism !== churnFilter) {
        return false;
      }
      if (horizonFilter !== 'All Windows' && !row.horizonWindow.includes(horizonFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        row.frictionName.toLowerCase().includes(q) ||
        row.targetSegment.toLowerCase().includes(q) ||
        row.rootBehavioralDriver.toLowerCase().includes(q) ||
        row.researchVector.toLowerCase().includes(q) ||
        row.rank.includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'impact':
          return getMidpointLift(b) - getMidpointLift(a);
        case 'reach':
          return getQuant(b).affectedCohortSharePct - getQuant(a).affectedCohortSharePct;
        case 'evidence':
          return getQuant(b).signalSharePct - getQuant(a).signalSharePct;
        case 'rank':
        default:
          return Number(a.rank) - Number(b.rank);
      }
    });
  }, [rows, searchQuery, churnFilter, horizonFilter, sortBy]);

  const maxLiftBound = useMemo(() => {
    const maxVal = Math.max(...rows.map((r) => getQuant(r).liftMaxPct), 5);
    return Math.ceil(maxVal + 0.5);
  }, [rows]);

  const maxReachBound = useMemo(() => {
    const maxVal = Math.max(...rows.map((r) => getQuant(r).affectedCohortSharePct), 60);
    return Math.min(100, Math.ceil((maxVal + 8) / 10) * 10);
  }, [rows]);

  const focusedChartRow =
    rows.find((r) => r.rank === hoveredRank) ??
    comparedRows[0] ??
    rows[0];

  const primaryOfflineByRank = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of breakdowns) {
      const firstAlt = b.offlineAlternativeMapping[0]?.alternativeChannel;
      if (firstAlt) map.set(b.rank, firstAlt);
    }
    return map;
  }, [breakdowns]);

  return (
    <section aria-labelledby="section-1-heading" className="space-y-7">
      {/* Header + Cohort Sizing Scenario Control */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="section-1-heading" className="text-xl font-semibold tracking-tight text-slate-900">
            Opportunity Sizing & Comparison
          </h2>
          <p className="mt-1 text-xs text-slate-500 max-w-2xl">
            Quantify and compare which repeat-booking opportunities carry the largest potential impact on 90-day repeat rate. Ranges are directional estimates derived from public signal share and category repeat physics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="text-slate-500 whitespace-nowrap">Monthly new-user cohort:</span>
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {COHORT_PRESETS.map((size) => {
              const isSelected = monthlyCohortSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setMonthlyCohortSize(size)}
                  className={`px-2.5 py-1 font-mono text-xs rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    isSelected
                      ? 'bg-white text-slate-900 font-medium shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {(size / 1000).toLocaleString()}k
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reach vs. 90-Day Repeat Impact Scatter Plot + Selected Opportunity Readout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-lg border border-slate-200 bg-white overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="lg:col-span-7 p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Cohort Reach vs. Estimated 90-Day Repeat Uplift
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Click any point to inspect or toggle it in the side-by-side comparison below.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
                Silent Drop-Off
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
                Public Complaint
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#4F46E5]" aria-hidden="true" />
                Both
              </span>
            </div>
          </div>

          {/* Crisp SVG Chart */}
          <div className="mt-4 w-full overflow-x-auto">
            <svg
              viewBox="0 0 560 270"
              className="w-full min-w-[420px] h-auto select-none"
              role="img"
              aria-label="Scatter plot comparing cohort reach against estimated 90-day repeat uplift"
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = 225 - t * 195;
                const val = (t * maxLiftBound).toFixed(1);
                return (
                  <g key={`y-${t}`}>
                    <line
                      x1={52}
                      y1={y}
                      x2={536}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth={1}
                      strokeDasharray={t === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={44}
                      y={y + 4}
                      textAnchor="end"
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      +{val}%
                    </text>
                  </g>
                );
              })}

              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const x = 52 + t * 484;
                const val = Math.round(t * maxReachBound);
                return (
                  <g key={`x-${t}`}>
                    <line
                      x1={x}
                      y1={30}
                      x2={x}
                      y2={225}
                      stroke="#F1F5F9"
                      strokeWidth={1}
                    />
                    <text
                      x={x}
                      y={243}
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val}%
                    </text>
                  </g>
                );
              })}

              {/* Axis captions */}
              <text
                x={294}
                y={262}
                textAnchor="middle"
                fill="#475569"
                fontSize="11"
                fontWeight="500"
              >
                Estimated Share of First-Time Users Exposed (%)
              </text>

              {/* High-leverage upper-right guide label */}
              <text
                x={530}
                y={42}
                textAnchor="end"
                fill="#94A3B8"
                fontSize="10"
              >
                Higher Reach & Higher Repeat Uplift
              </text>

              {/* Vertical min-max uncertainty whiskers + numbered bubbles */}
              {rows.map((row) => {
                const q = getQuant(row);
                const mid = (q.liftMinPct + q.liftMaxPct) / 2;
                const cx = 52 + (Math.min(q.affectedCohortSharePct, maxReachBound) / maxReachBound) * 484;
                const cy = 225 - (Math.min(mid, maxLiftBound) / maxLiftBound) * 195;
                const yMin = 225 - (Math.min(q.liftMinPct, maxLiftBound) / maxLiftBound) * 195;
                const yMax = 225 - (Math.min(q.liftMaxPct, maxLiftBound) / maxLiftBound) * 195;
                const radius = Math.max(12, Math.min(20, 10 + q.signalSharePct * 0.35));
                const isCompared = validComparedRanks.includes(row.rank);
                const isHovered = focusedChartRow?.rank === row.rank;
                const colors = getChurnStrokeFill(row.churnMechanism);

                return (
                  <g
                    key={row.rank}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredRank(row.rank)}
                    onFocus={() => setHoveredRank(row.rank)}
                    onClick={() => toggleCompareRank(row.rank)}
                    tabIndex={0}
                    role="button"
                    aria-label={`Opportunity ${row.rank}: ${row.frictionName}, +${q.liftMinPct} to +${q.liftMaxPct} percent estimated lift, ${q.affectedCohortSharePct} percent exposed`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleCompareRank(row.rank);
                      }
                    }}
                  >
                    {/* Min-Max Range Whisker */}
                    <line
                      x1={cx}
                      y1={yMax}
                      x2={cx}
                      y2={yMin}
                      stroke={colors.fill}
                      strokeOpacity={isHovered ? 0.85 : 0.35}
                      strokeWidth={isHovered ? 2.5 : 1.5}
                    />
                    {/* Selection Ring */}
                    {isCompared && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={radius + 4}
                        fill="none"
                        stroke="#0F172A"
                        strokeWidth={1.5}
                        strokeDasharray="3 2"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={radius}
                      fill={colors.fill}
                      fillOpacity={isHovered ? 1 : 0.85}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                    <text
                      x={cx}
                      y={cy + 3.5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {row.rank}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Focused Opportunity Sizing Detail */}
        {focusedChartRow && (
          <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5 bg-slate-50/40">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  Opportunity #{focusedChartRow.rank}
                </span>
                <span className={getChurnTextTone(focusedChartRow.churnMechanism)}>
                  {formatChurnLabel(focusedChartRow.churnMechanism)}
                </span>
              </div>

              <div>
                <h3 className="text-[15px] font-semibold leading-snug text-slate-900">
                  {focusedChartRow.frictionName}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{focusedChartRow.targetSegment}</p>
              </div>

              {/* Key Quantified Figures */}
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Est. 90-Day Repeat Lift</p>
                  <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                    +{getQuant(focusedChartRow).liftMinPct.toFixed(1)}% to +
                    {getQuant(focusedChartRow).liftMaxPct.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Extra Repeats / {(monthlyCohortSize / 1000).toLocaleString()}k Cohort
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold text-[#4F46E5] tabular-nums">
                    +{formatCount((monthlyCohortSize * getQuant(focusedChartRow).liftMinPct) / 100)}–
                    {formatCount((monthlyCohortSize * getQuant(focusedChartRow).liftMaxPct) / 100)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">New Users Exposed</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    ~{getQuant(focusedChartRow).affectedCohortSharePct}% of cohort
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Evidence Share</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {getQuant(focusedChartRow).signalSharePct}% · {getQuant(focusedChartRow).evidenceStrength}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <p className="text-[11px] font-semibold text-slate-700">How this range is estimated</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {getQuant(focusedChartRow).quantificationBasis}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => toggleCompareRank(focusedChartRow.rank)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                {validComparedRanks.includes(focusedChartRow.rank)
                  ? 'Pinned in Comparison'
                  : 'Add to Comparison'}
              </button>
              <button
                type="button"
                onClick={() => onSelectRank(focusedChartRow.rank)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Open Deep-Dive</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Side-by-Side Opportunity Comparator (Up to 3 Selected) */}
      <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
        <div className="px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Side-by-Side Opportunity Comparison ({comparedRows.length}/3 selected)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Use the checkboxes in the table below (or click chart bubbles above) to swap which opportunities you compare directly.
            </p>
          </div>
          {onCompareInAssistant && comparedRows.length >= 2 && (
            <button
              type="button"
              onClick={() => onCompareInAssistant(comparedRows)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <MessageSquare className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Compare in Assistant</span>
            </button>
          )}
        </div>

        <div
          className={`grid grid-cols-1 ${
            comparedRows.length === 2
              ? 'md:grid-cols-2'
              : comparedRows.length >= 3
                ? 'md:grid-cols-3'
                : 'md:grid-cols-1'
          } divide-y md:divide-y-0 md:divide-x divide-slate-200`}
        >
          {comparedRows.map((item) => {
            const q = getQuant(item);
            const minPctLeft = (q.liftMinPct / maxLiftBound) * 100;
            const rangeWidth = Math.max(4, ((q.liftMaxPct - q.liftMinPct) / maxLiftBound) * 100);
            const minRepeats = formatCount((monthlyCohortSize * q.liftMinPct) / 100);
            const maxRepeats = formatCount((monthlyCohortSize * q.liftMaxPct) / 100);
            const primaryOffline = primaryOfflineByRank.get(item.rank);

            const axisItems = [
              { label: 'Cohort Reach', score: q.comparisonAxes.addressableReach },
              { label: 'Drop-Off Severity', score: q.comparisonAxes.repeatSeverity },
              { label: 'Cross-Category Spillover', score: q.comparisonAxes.crossCategorySpillover },
              { label: 'Evidence Strength', score: q.comparisonAxes.measurementConfidence },
            ];

            return (
              <div key={item.rank} className="p-5 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        #{item.rank} · {item.horizonWindow}
                      </span>
                      <span className={getChurnTextTone(item.churnMechanism)}>
                        {formatChurnLabel(item.churnMechanism)}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-[14px] font-semibold leading-snug text-slate-900">
                      {item.frictionName}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500">{item.targetSegment}</p>
                  </div>

                  {/* Visual Lift Range Bar */}
                  <div className="pt-3 border-t border-slate-100">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-500">
                        Est. 90-Day Repeat Lift
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        +{q.liftMinPct.toFixed(1)}% to +{q.liftMaxPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-xs bg-slate-100 relative overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 rounded-xs bg-[#4F46E5]"
                        style={{
                          left: `${Math.min(92, minPctLeft)}%`,
                          width: `${Math.min(100 - minPctLeft, rangeWidth)}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1.5 font-mono text-[11px] text-slate-500 tabular-nums">
                      +{minRepeats} to +{maxRepeats} repeat bookings / {(monthlyCohortSize / 1000).toLocaleString()}k cohort
                    </p>
                  </div>

                  {/* 4-Axis Diagnostic Bars */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-100">
                    {axisItems.map((axis) => (
                      <div key={axis.label} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-600">{axis.label}</span>
                          <span className="font-mono font-medium text-slate-900 tabular-nums">
                            {axis.score}/5
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <div
                              key={n}
                              className={`h-1.5 rounded-xs ${
                                n <= axis.score ? 'bg-slate-800' : 'bg-slate-100'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Basis & Primary Offline Substitute */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <p className="font-medium text-slate-700">Estimation Basis</p>
                      <p className="mt-0.5 text-slate-600 leading-relaxed">
                        {q.quantificationBasis}
                      </p>
                    </div>
                    {primaryOffline && (
                      <div>
                        <p className="font-medium text-slate-700">Top Offline Substitute</p>
                        <p className="mt-0.5 text-slate-600">{primaryOffline}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-500 tabular-nums">
                    ~{q.affectedCohortSharePct}% exposed
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectRank(item.rank)}
                    className="inline-flex items-center gap-1 font-medium text-[#4F46E5] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Evidence & Quotes</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter, Sort & Search Toolbar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by drop-off type"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {CHURN_FILTERS.map((item) => {
              const isActive = churnFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setChurnFilter(item.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter by timeframe"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {HORIZON_FILTERS.map((window) => {
              const isActive = horizonFilter === window;
              return (
                <button
                  key={window}
                  type="button"
                  onClick={() => setHorizonFilter(window)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {window}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600">
            <span className="whitespace-nowrap">Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort opportunities"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#4F46E5] focus:outline-none"
            >
              <option value="impact">Highest Est. Repeat Impact</option>
              <option value="reach">Broadest Cohort Reach</option>
              <option value="evidence">Highest Evidence Share</option>
              <option value="rank">Original Rank</option>
            </select>
          </label>

          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search issues or cities..."
              aria-label="Search opportunities"
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quantified Opportunity Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {filteredAndSortedRows.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              No opportunities match your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setChurnFilter('All');
                setHorizonFilter('All Windows');
              }}
              className="mt-4 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[12px] font-medium text-slate-500">
                  <th scope="col" className="py-3 pl-4 pr-2 w-12 text-center">
                    Compare
                  </th>
                  <th scope="col" className="py-3 px-2 w-12 font-mono">
                    #
                  </th>
                  <th scope="col" className="py-3 px-3 min-w-[230px]">
                    Opportunity Area
                  </th>
                  <th scope="col" className="py-3 px-3 min-w-[165px]">
                    Affected Segment
                  </th>
                  <th scope="col" className="py-3 px-3 whitespace-nowrap">
                    Drop-Off Type
                  </th>
                  <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                    Cohort Exposed
                  </th>
                  <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                    Est. Repeat Lift
                  </th>
                  <th scope="col" className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                    Evidence Share
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px] leading-relaxed">
                {filteredAndSortedRows.map((row) => {
                  const q = getQuant(row);
                  const isCompared = validComparedRanks.includes(row.rank);
                  return (
                    <tr
                      key={row.rank}
                      onMouseEnter={() => setHoveredRank(row.rank)}
                      className="group transition-colors hover:bg-slate-50/90"
                    >
                      <td className="py-4 pl-4 pr-2 align-top text-center">
                        <input
                          type="checkbox"
                          checked={isCompared}
                          onChange={() => toggleCompareRank(row.rank)}
                          aria-label={`Compare opportunity ${row.rank}: ${row.frictionName}`}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] cursor-pointer"
                        />
                      </td>
                      <td className="py-4 px-2 align-top font-mono text-xs font-semibold text-slate-500 tabular-nums">
                        {row.rank}
                      </td>
                      <td className="py-4 px-3 align-top">
                        <button
                          type="button"
                          onClick={() => onSelectRank(row.rank)}
                          className="text-left group/btn focus-visible:outline-none"
                        >
                          <div className="flex items-start gap-1.5">
                            <span className="font-semibold text-slate-900 group-hover/btn:text-[#4F46E5] transition-colors">
                              {row.frictionName}
                            </span>
                            <ArrowUpRight
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 group-hover/btn:text-[#4F46E5] transition-colors"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {row.horizonWindow} · {row.researchVector}
                          </p>
                        </button>
                      </td>
                      <td className="py-4 px-3 align-top text-slate-700 text-xs leading-relaxed">
                        {row.targetSegment}
                      </td>
                      <td className="py-4 px-3 align-top whitespace-nowrap text-xs">
                        <span className={getChurnTextTone(row.churnMechanism)}>
                          {formatChurnLabel(row.churnMechanism)}
                        </span>
                      </td>
                      <td className="py-4 px-3 align-top text-right font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                        ~{q.affectedCohortSharePct}%
                      </td>
                      <td className="py-4 px-3 align-top text-right font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                        +{q.liftMinPct.toFixed(1)}%–+{q.liftMaxPct.toFixed(1)}%
                      </td>
                      <td className="py-4 pl-3 pr-5 align-top text-right font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {q.signalSharePct}% · {q.evidenceStrength}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
