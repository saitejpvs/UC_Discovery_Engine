import type { DiscoveryReport } from '../types/discovery';

export function formatReportAsMarkdown(report: DiscoveryReport): string {
  const lines: string[] = [];

  lines.push(`# Urban Company Consumer Growth — R90 AI Discovery Report`);
  lines.push(`**Cycle Title:** ${report.title}`);
  lines.push(`**Baseline Cohort (B0):** ${report.config.baselineMonth}`);
  lines.push(`**Core Categories (InstaHelp Excluded):** ${report.config.categories.join(', ')}`);
  lines.push(`**Geography & Household Scope:** ${report.config.geography} | ${report.config.householdType}`);
  lines.push(`**Acquisition Vector:** ${report.config.acquisitionVector}`);
  lines.push(`**Post-Service Horizon:** ${report.config.horizon}`);
  lines.push(`**Generated:** ${new Date(report.createdAt).toLocaleString('en-IN')}`);
  lines.push('');
  lines.push(`> **Discovery-Only Mandate:** Purely diagnostic findings, behavioral synthesis, and evidence logs. Contains no solution proposals or feature specifications.`);
  lines.push('');
  lines.push(`## Executive Discovery Thesis`);
  lines.push(report.cycleSummary.executiveDiscoveryThesis);
  lines.push('');
  lines.push(`- **Anchor Definition (B0):** ${report.cycleSummary.anchorDefinition}`);
  lines.push(`- **Repeat Qualifier (R90):** ${report.cycleSummary.repeatQualifier}`);
  lines.push(`- **Strategic Context:** ${report.cycleSummary.ntvStrategicContext}`);
  lines.push(`- **Signals Synthesized:** ${report.cycleSummary.totalSignalsSynthesized.toLocaleString()} (${report.cycleSummary.silentChurnShareEstimate})`);
  lines.push('');

  lines.push(`---`);
  lines.push(`## SECTION 1: SYNTHESIZED OPPORTUNITY & FRICTION MATRIX`);
  lines.push('');
  lines.push(`| Rank | Opportunity / Friction Area | Target Segment | Drop-Off Type | Cohort Exposed | Est. 90-Day Repeat Impact | Evidence Share |`);
  lines.push(`| :--- | :--- | :--- | :--- | :---: | :---: | :---: |`);
  for (const row of report.section1Matrix) {
    const q = row.quantification;
    const exposed = q ? `${q.affectedCohortSharePct}%` : '—';
    const lift = q ? `+${q.liftMinPct.toFixed(1)}% to +${q.liftMaxPct.toFixed(1)}%` : '—';
    const share = q ? `${q.signalSharePct}%` : '—';
    lines.push(
      `| ${row.rank} | ${row.frictionName} | ${row.targetSegment} | ${row.churnMechanism} | ${exposed} | ${lift} | ${share} |`
    );
  }
  lines.push('');

  lines.push(`---`);
  lines.push(`## SECTION 2: QUALITATIVE & QUANTITATIVE INSIGHT BREAKDOWN`);
  lines.push('');
  for (const item of report.section2Breakdowns) {
    lines.push(`### ${item.rank}. ${item.frictionName}`);
    lines.push(`*Segment:* ${item.targetSegment} · *Mechanism:* ${item.churnMechanism} · *Horizon:* ${item.horizonWindow} · *Vector:* ${item.researchVector}`);
    lines.push('');
    lines.push(`**The Latent Problem**`);
    lines.push(item.latentProblem);
    lines.push('');
    lines.push(`**Customer Voice (Verbatims)**`);
    for (const v of item.customerVoice) {
      lines.push(`- "${v.quote}" — *${v.channel}, ${v.city} (${v.category} · ${v.signalType} · ${v.context})*`);
    }
    lines.push('');
    lines.push(`**Cross-Category & Regional Variations**`);
    lines.push(`- **Metros vs. Tier-2:** ${item.crossCategoryAndRegionalVariations.metroVsTier2}`);
    lines.push(`- **Household Context:** ${item.crossCategoryAndRegionalVariations.householdContext}`);
    lines.push(`- **Category Dynamics:** ${item.crossCategoryAndRegionalVariations.categoryDynamics}`);
    lines.push('');
    lines.push(`**Offline Alternative Mapping**`);
    lines.push(`| Alternative Channel | Trigger Condition | Leakage Mechanism | Switch Window |`);
    lines.push(`| :--- | :--- | :--- | :--- |`);
    for (const alt of item.offlineAlternativeMapping) {
      lines.push(
        `| ${alt.alternativeChannel} | ${alt.triggerCondition} | ${alt.leakageMechanism} | ${alt.switchWindow} |`
      );
    }
    lines.push('');
  }

  lines.push(`---`);
  lines.push(`## SECTION 3: AI EVIDENCE & VALIDATION LOG`);
  lines.push('');
  lines.push(`### Source Traceability Matrix`);
  lines.push(`| Channel | Platforms Sampled | Contribution % | Signals Analyzed | Dominant Skew | Key Signal Types |`);
  lines.push(`| :--- | :--- | :---: | :---: | :--- | :--- |`);
  for (const src of report.section3EvidenceLog.sourceTraceabilityMatrix) {
    lines.push(
      `| ${src.channelName} | ${src.platformsSampled} | ${src.contributionPercent}% | ${src.signalsAnalyzed} | ${src.dominantSkew} | ${src.keySignalTypes} |`
    );
  }
  lines.push('');

  lines.push(`### Bias Mitigation Audit`);
  lines.push(`- **Vocal Minority Adjustment:** ${report.section3EvidenceLog.biasMitigationAudit.vocalMinorityAdjustment}`);
  lines.push(`- **Silent Churn Triangulation:** ${report.section3EvidenceLog.biasMitigationAudit.silentChurnTriangulation}`);
  lines.push(`- **Behavioral Proxy Findings:** ${report.section3EvidenceLog.biasMitigationAudit.behavioralProxyFindings}`);
  lines.push(`- **Segmentation Coverage:** ${report.section3EvidenceLog.biasMitigationAudit.segmentationCoverage}`);
  lines.push('');

  lines.push(`### Confidence Rating: ${report.section3EvidenceLog.confidenceRating.score}`);
  lines.push(report.section3EvidenceLog.confidenceRating.rationale);
  lines.push('');
  if (report.section3EvidenceLog.confidenceRating.dataGaps.length > 0) {
    lines.push(`**Known Public-Data Blind Spots**`);
    for (const gap of report.section3EvidenceLog.confidenceRating.dataGaps) {
      lines.push(`- ${gap}`);
    }
    lines.push('');
  }

  if (report.groundingSources.length > 0) {
    lines.push(`### Live Web Grounding Sources`);
    for (const g of report.groundingSources) {
      lines.push(`- [${g.title}](${g.uri})`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
