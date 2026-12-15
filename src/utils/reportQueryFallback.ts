import type { DiscoveryReport, InsightBreakdownItem, OpportunityMatrixRow } from '../types/discovery';

const GENERIC_QUERY_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'what', 'which', 'why', 'how',
  'are', 'does', 'have', 'into', 'about', 'their', 'they', 'when', 'where', 'most',
  'compare', 'comparison', 'top', 'highest', 'lowest', 'strongest', 'widest', 'biggest',
  'opportunity', 'opportunities', 'area', 'areas', 'friction', 'frictions', 'estimated',
  'repeat', 'rate', 'r90', '90', 'day', 'days', 'lift', 'uplift', 'impact', 'cohort',
  'reach', 'evidence', 'confidence', 'proof', 'public', 'data', 'report', 'urban',
  'company', 'customer', 'customers', 'user', 'users', 'service', 'services', 'booking',
  'bookings', 'within', 'inside', 'after', 'carry', 'higher', 'than',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9#]+/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !GENERIC_QUERY_WORDS.has(token));
}

function getMidpointLift(row: OpportunityMatrixRow): number {
  return (row.quantification.liftMinPct + row.quantification.liftMaxPct) / 2;
}

function scoreOpportunityMatch(
  queryLower: string,
  tokens: string[],
  row: OpportunityMatrixRow,
  breakdown?: InsightBreakdownItem
): number {
  let score = 0;

  // Direct rank match like "#01", "#1", "rank 02"
  const numRank = Number(row.rank);
  if (
    queryLower.includes(`#${row.rank}`) ||
    queryLower.includes(`#${numRank}`) ||
    queryLower.includes(`rank ${row.rank}`) ||
    queryLower.includes(`rank ${numRank}`)
  ) {
    score += 40;
  }

  const searchable = [
    row.frictionName,
    row.targetSegment,
    row.rootBehavioralDriver,
    row.churnMechanism,
    row.horizonWindow,
    row.researchVector,
    row.categoryType,
    breakdown?.latentProblem ?? '',
    breakdown?.crossCategoryAndRegionalVariations.metroVsTier2 ?? '',
    breakdown?.crossCategoryAndRegionalVariations.householdContext ?? '',
    breakdown?.crossCategoryAndRegionalVariations.categoryDynamics ?? '',
    ...(breakdown?.offlineAlternativeMapping.map(
      (o) => `${o.alternativeChannel} ${o.triggerCondition} ${o.leakageMechanism}`
    ) ?? []),
  ]
    .join(' ')
    .toLowerCase();

  for (const token of tokens) {
    if (token.length < 3) continue;
    if (row.frictionName.toLowerCase().includes(token)) {
      score += 6;
    } else if (row.targetSegment.toLowerCase().includes(token)) {
      score += 4;
    } else if (searchable.includes(token)) {
      score += 2;
    }
  }

  return score;
}

export function buildReportDirectAnswer(query: string, report: DiscoveryReport): string {
  const qLower = query.toLowerCase();
  const tokens = tokenize(query);

  const breakdownByRank = new Map(
    report.section2Breakdowns.map((item) => [item.rank, item])
  );

  const rankedByLift = [...report.section1Matrix].sort(
    (a, b) => getMidpointLift(b) - getMidpointLift(a)
  );

  const isSourceOrBiasQuery =
    /\b(bias|source|channel|reddit|app store|confidence|blind spot|data gap|vocal minority|methodology)\b/.test(
      qLower
    );

  const isOfflineQuery =
    /\b(offline|local|alternative|plumber|maid|mygate|rwa|whatsapp|direct|bypass|number|cash|upi|leakage)\b/.test(
      qLower
    );

  const isComparisonOrTopQuery =
    /\b(compare|top|highest|rank|widest|reach|proof|uplift|lift|vs\.?|versus|strongest|biggest|impact|quantif)\b/.test(
      qLower
    );

  // 1. Source, Bias & Confidence Queries
  if (isSourceOrBiasQuery && !isComparisonOrTopQuery) {
    const sources = report.section3EvidenceLog.sourceTraceabilityMatrix
      .map(
        (s) =>
          `- **${s.channelName} (${s.contributionPercent}% · ${s.signalsAnalyzed} signals):** ${s.platformsSampled}. Skew: ${s.dominantSkew}`
      )
      .join('\n');

    const gaps = report.section3EvidenceLog.confidenceRating.dataGaps
      .map((g) => `- ${g}`)
      .join('\n');

    return [
      `### Sources, Bias Mitigation & Evidence Confidence (${report.config.baselineMonth})`,
      `**Overall Confidence:** ${report.section3EvidenceLog.confidenceRating.score} — ${report.section3EvidenceLog.confidenceRating.rationale}`,
      `**Silent vs. Vocal Split:** ${report.cycleSummary.silentChurnShareEstimate} across ${report.cycleSummary.totalSignalsSynthesized.toLocaleString()} synthesized public signals.`,
      `### Public Source Mix`,
      sources,
      `### Key Bias Adjustments`,
      `- **Vocal Minority Adjustment:** ${report.section3EvidenceLog.biasMitigationAudit.vocalMinorityAdjustment}`,
      `- **Silent Churn Triangulation:** ${report.section3EvidenceLog.biasMitigationAudit.silentChurnTriangulation}`,
      `### Primary Data Gaps`,
      gaps,
    ].join('\n\n');
  }

  // Score opportunities against query terms
  const scored = report.section1Matrix
    .map((row) => ({
      row,
      breakdown: breakdownByRank.get(row.rank),
      score: scoreOpportunityMatch(qLower, tokens, row, breakdownByRank.get(row.rank)),
    }))
    .sort((a, b) => b.score - a.score || getMidpointLift(b.row) - getMidpointLift(a.row));

  const strongMatches = scored.filter((s) => s.score >= 8).slice(0, 3);

  // 2. Offline Alternatives Query
  if (isOfflineQuery && !isComparisonOrTopQuery) {
    const targetItems = strongMatches.length > 0 ? strongMatches : scored.slice(0, 3);
    const blocks = targetItems.map(({ row, breakdown }) => {
      const alts = (breakdown?.offlineAlternativeMapping ?? [])
        .map(
          (a) =>
            `- **${a.alternativeChannel} (${a.switchWindow}):** Triggered by ${a.triggerCondition}. Mechanism: ${a.leakageMechanism}`
        )
        .join('\n');
      return [
        `### #${row.rank} ${row.frictionName} (${row.targetSegment})`,
        `**Directional R90 Impact:** +${row.quantification.liftMinPct}–${row.quantification.liftMaxPct}pp · **Exposed B0 Cohort:** ~${row.quantification.affectedCohortSharePct}% · **Churn Type:** ${row.churnMechanism}`,
        alts || `- ${row.rootBehavioralDriver}`,
      ].join('\n');
    });

    return [
      `### Offline Alternatives Replacing Urban Company Within 90 Days`,
      `Across core categories (excluding InstaHelp), silent and hybrid churners frequently switch to informal local channels once initial trust or price friction emerges:`,
      ...blocks,
      `*Note: All lift ranges and exposed cohort shares are directional estimates grounded in public proxies from the active discovery report.*`,
    ].join('\n\n');
  }

  // 3. Targeted Comparison or Top-Ranked Opportunity Sizing
  if (isComparisonOrTopQuery) {
    const targets =
      strongMatches.length >= 2
        ? strongMatches
        : rankedByLift.slice(0, 3).map((row) => ({
            row,
            breakdown: breakdownByRank.get(row.rank),
            score: 0,
          }));

    const rowsSummary = targets.map(({ row, breakdown }) => {
      const q = row.quantification;
      const sampleQuote = breakdown?.customerVoice[0];
      return [
        `- **#${row.rank} ${row.frictionName}** (${row.targetSegment}):`,
        `  - **Directional R90 Uplift:** +${q.liftMinPct}–${q.liftMaxPct}pp | **Exposed B0 Share:** ~${q.affectedCohortSharePct}% | **Evidence Confidence:** ${q.evidenceStrength} (${q.signalSharePct}% signal share)`,
        `  - **Diagnostic Axes (1–5):** Reach ${q.comparisonAxes.addressableReach}/5 · Severity ${q.comparisonAxes.repeatSeverity}/5 · Cross-Category Spillover ${q.comparisonAxes.crossCategorySpillover}/5 · Measurement Confidence ${q.comparisonAxes.measurementConfidence}/5`,
        `  - **Core Mechanism (${row.churnMechanism} · ${row.horizonWindow}):** ${row.rootBehavioralDriver}`,
        sampleQuote
          ? `  - **Public Signal (${sampleQuote.channel}, ${sampleQuote.city}):** "${sampleQuote.quote}"`
          : '',
      ]
        .filter(Boolean)
        .join('\n');
    });

    const widestReach = [...report.section1Matrix].sort(
      (a, b) => b.quantification.affectedCohortSharePct - a.quantification.affectedCohortSharePct
    )[0];
    const highestConfidence = [...report.section1Matrix].sort(
      (a, b) =>
        b.quantification.comparisonAxes.measurementConfidence -
        a.quantification.comparisonAxes.measurementConfidence
    )[0];

    return [
      `### Quantified Opportunity Comparison (${report.title})`,
      ...rowsSummary,
      `### Key Trade-Offs Across the Portfolio`,
      `- **Widest Exposed B0 Reach:** #${widestReach.rank} ${widestReach.frictionName} (~${widestReach.quantification.affectedCohortSharePct}% of B0 cohort exposed; ${widestReach.churnMechanism}).`,
      `- **Strongest Public Evidence Confidence:** #${highestConfidence.rank} ${highestConfidence.frictionName} (${highestConfidence.quantification.evidenceStrength} confidence, ${highestConfidence.quantification.comparisonAxes.measurementConfidence}/5 measurement clarity).`,
      `- **Primary Caveat:** ${report.section3EvidenceLog.confidenceRating.dataGaps[0] ?? 'Public proxies require internal UC cohort validation.'}`,
      `*All quantified figures above are directional estimates derived from public signals in the active report (anchored to ~84% repeat NTV).*`,
    ].join('\n\n');
  }

  // 4. Specific Opportunity Deep-Dive or General Report Summary
  const focus = strongMatches.length > 0 ? strongMatches.slice(0, 2) : scored.slice(0, 2);
  const focusBlocks = focus.map(({ row, breakdown }) => {
    const q = row.quantification;
    const quotes = (breakdown?.customerVoice ?? [])
      .slice(0, 2)
      .map((v) => `- "${v.quote}" — *${v.channel}, ${v.city} (${v.signalType})*`)
      .join('\n');
    const offline = (breakdown?.offlineAlternativeMapping ?? [])
      .slice(0, 2)
      .map((o) => `- **${o.alternativeChannel} (${o.switchWindow}):** ${o.leakageMechanism}`)
      .join('\n');

    return [
      `### #${row.rank} ${row.frictionName}`,
      `**Directional R90 Uplift:** +${q.liftMinPct}–${q.liftMaxPct}pp · **Exposed B0 Cohort:** ~${q.affectedCohortSharePct}% · **Churn Mechanism:** ${row.churnMechanism} · **Horizon:** ${row.horizonWindow} · **Evidence:** ${q.evidenceStrength}`,
      breakdown?.latentProblem ?? row.rootBehavioralDriver,
      quotes ? `**Customer Verbatims:**\n${quotes}` : '',
      breakdown?.crossCategoryAndRegionalVariations
        ? `**Regional & Household Split:** ${breakdown.crossCategoryAndRegionalVariations.metroVsTier2} ${breakdown.crossCategoryAndRegionalVariations.householdContext}`
        : '',
      offline ? `**Offline Alternatives:**\n${offline}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  });

  return [
    `### Discovery Report Findings (${report.config.baselineMonth} · ${report.config.geography})`,
    report.cycleSummary.executiveDiscoveryThesis,
    ...focusBlocks,
    `*Directional estimates from the active discovery report (${report.cycleSummary.totalSignalsSynthesized.toLocaleString()} public signals, ${report.cycleSummary.silentChurnShareEstimate}).*`,
  ].join('\n\n');
}
