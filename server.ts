import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { DiscoveryConfig, DiscoveryReport, GroundingSource } from './src/types/discovery.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIdx = process.argv.indexOf('--port');
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const parsed = Number(process.argv[portFlagIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const eqFlag = process.argv.find((arg) => arg.startsWith('--port='));
  if (eqFlag) {
    const parsed = Number(eqFlag.split('=')[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  // Inside AI Studio preview/shared containers (ais-dev / ais-pre), the outer proxy owns PORT=8080
  // and forwards requests to port 3000. Standalone Cloud Run deployments bind directly to PORT.
  const isAiStudioProxyContainer =
    Boolean(process.env.K_SERVICE?.startsWith('ais-')) ||
    Boolean(process.env.APP_URL?.includes('ais-dev-')) ||
    Boolean(process.env.APP_URL?.includes('ais-pre-'));
  if (isAiStudioProxyContainer) {
    return 3000;
  }
  return process.env.NODE_ENV === 'production' ? Number(process.env.PORT) || 3000 : 3000;
}

const PORT = resolvePort();
// Strictly free-tier models (no paid API key required for published users)
const FREE_TIER_CHAT_MODEL = 'gemini-3.5-flash-lite';
const FREE_TIER_SYNTHESIS_MODEL = 'gemini-4-hydrogen';

const ALLOWED_CATEGORIES = new Set([
  'Deep Cleaning',
  'AC Service/Repair',
  'Plumbing',
  'Salon/Grooming',
]);

const ALLOWED_SOURCES = new Set([
  'App Stores',
  'Consumer Forums',
  'Community Platforms',
  'Social & Video Media',
  'Corporate Disclosures',
]);

const ALLOWED_VECTORS = new Set([
  'Post-Completion Mindset',
  'Trigger Mechanics',
  'Alternative Channels',
  'Verbatim Drivers',
  'Offline Leakage',
  'Divergent Pathways',
  'Cross-Category Chasm',
  'Latent Needs',
]);

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to run live queries.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractReadableError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string; status?: string; code?: number } };
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // Not raw JSON
  }
  return raw;
}

function isRetryableFreeTierError(err: unknown): boolean {
  const msg = extractReadableError(err).toLowerCase();
  const raw = (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
  return (
    raw.includes('503') ||
    raw.includes('429') ||
    raw.includes('resource_exhausted') ||
    raw.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('temporarily unavailable') ||
    msg.includes('rate limit') ||
    msg.includes('quota') ||
    msg.includes('timed out') ||
    raw.includes('overloaded') ||
    raw.includes('econnreset') ||
    raw.includes('etimedout')
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${label} timed out after ${Math.round(timeoutMs / 1000)}s.`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateWithResilience(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>,
  options?: { preferFastModel?: boolean; timeoutMs?: number }
) {
  const timeoutMs = options?.timeoutMs ?? 25000;
  // Strictly free-tier models; alternate across both models with jittered backoff on 429/503 spikes
  const attempts: Array<{ model: string; delayMs: number }> = options?.preferFastModel
    ? [
        { model: FREE_TIER_CHAT_MODEL, delayMs: 0 },
        { model: FREE_TIER_SYNTHESIS_MODEL, delayMs: 400 },
        { model: FREE_TIER_CHAT_MODEL, delayMs: 1600 },
        { model: FREE_TIER_SYNTHESIS_MODEL, delayMs: 2800 },
      ]
    : [
        { model: FREE_TIER_SYNTHESIS_MODEL, delayMs: 0 },
        { model: FREE_TIER_CHAT_MODEL, delayMs: 500 },
        { model: FREE_TIER_SYNTHESIS_MODEL, delayMs: 1800 },
        { model: FREE_TIER_CHAT_MODEL, delayMs: 2600 },
      ];

  let lastError: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    if (attempt.delayMs > 0) {
      const jitter = Math.floor(Math.random() * 350);
      await sleep(attempt.delayMs + jitter);
    }
    try {
      const config =
        attempt.model === FREE_TIER_SYNTHESIS_MODEL
          ? {
              ...params.config,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            }
          : params.config;

      return await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          ...params,
          config,
        }),
        timeoutMs,
        `Gemini (${attempt.model})`
      );
    } catch (err: unknown) {
      lastError = err;
      if (!isRetryableFreeTierError(err)) {
        throw err;
      }
      if (i < attempts.length - 1) {
        console.info(
          `[gemini] switching model after retryable issue on ${attempt.model}: ${extractReadableError(err)}`
        );
      }
    }
  }

  throw lastError;
}

function validateConfig(raw: unknown): DiscoveryConfig {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const baselineMonth =
    typeof body.baselineMonth === 'string' && body.baselineMonth.trim().length > 0
      ? body.baselineMonth.trim().slice(0, 60)
      : 'October 2026';

  const categories = Array.isArray(body.categories)
    ? body.categories.filter((c): c is DiscoveryConfig['categories'][number] =>
        typeof c === 'string' && ALLOWED_CATEGORIES.has(c)
      )
    : [];

  const sources = Array.isArray(body.sources)
    ? body.sources.filter((s): s is DiscoveryConfig['sources'][number] =>
        typeof s === 'string' && ALLOWED_SOURCES.has(s)
      )
    : [];

  const researchVectors = Array.isArray(body.researchVectors)
    ? body.researchVectors.filter((v): v is DiscoveryConfig['researchVectors'][number] =>
        typeof v === 'string' && ALLOWED_VECTORS.has(v)
      )
    : [];

  return {
    baselineMonth,
    categories:
      categories.length > 0
        ? categories
        : ['Deep Cleaning', 'AC Service/Repair', 'Plumbing', 'Salon/Grooming'],
    geography:
      typeof body.geography === 'string' && body.geography.trim()
        ? body.geography.trim().slice(0, 100)
        : 'All India (Metros & Tier-2)',
    householdType:
      typeof body.householdType === 'string' && body.householdType.trim()
        ? body.householdType.trim().slice(0, 100)
        : 'All Households (Nuclear, Joint, Gated & Independent)',
    acquisitionVector:
      typeof body.acquisitionVector === 'string' && body.acquisitionVector.trim()
        ? body.acquisitionVector.trim().slice(0, 80)
        : 'All Acquisition Vectors',
    horizon:
      typeof body.horizon === 'string' && body.horizon.trim()
        ? body.horizon.trim().slice(0, 80)
        : 'Full 90-Day Window (Days 1–90)',
    sources:
      sources.length > 0
        ? sources
        : [
            'App Stores',
            'Consumer Forums',
            'Community Platforms',
            'Social & Video Media',
            'Corporate Disclosures',
          ],
    researchVectors:
      researchVectors.length > 0
        ? researchVectors
        : [
            'Post-Completion Mindset',
            'Trigger Mechanics',
            'Alternative Channels',
            'Verbatim Drivers',
            'Offline Leakage',
            'Divergent Pathways',
            'Cross-Category Chasm',
            'Latent Needs',
          ],
    customHypothesis:
      typeof body.customHypothesis === 'string'
        ? body.customHypothesis.trim().slice(0, 500)
        : '',
    useLiveSearch: body.useLiveSearch !== false,
  };
}

const DISCOVERY_SYSTEM_INSTRUCTION = `You are a Lead Product Manager on the Consumer Growth Team at Urban Company (UC), operating as an elite growth strategist, user researcher, and data storyteller focused strictly on the Indian home services ecosystem.

METRIC & COHORT DISCIPLINE:
- Primary metric: 90-Day Repeat Booking Rate (R90).
- Anchor Booking (B0): Customer's first completed booking within the selected baseline month across core categories (Deep Cleaning, AC Service/Repair, Plumbing, Salon/Grooming). Strictly exclude InstaHelp quick-service housekeeping.
- Repeat Qualifier: Any subsequent completed booking in any category within 90 calendar days of B0. Excludes redos, warranty claims, and full refund bookings.
- Strategic Significance: ~84% of Urban Company's Net Transaction Value (NTV) originates from repeat customers.

BIAS CORRECTION PROTOCOL:
1. Vocal Minority Bias (Negative Skew): Public reviews over-represent angry outliers. Always separate extreme operational blowups from structural repeat friction.
2. Invisible Non-Returner Bias (Silent Churn): Satisfied or indifferent B0 customers who never return leave few app store reviews. Actively triangulate silent churn using neutral community discussions (Reddit r/india, r/Bangalore, r/Delhi, r/mumbai, r/Hyderabad, r/gurgaon), offline proxy behaviors (saving technician phone numbers, MyGate/NoBroker/RWA noticeboards, local maids, DIY), and category frequency physics.
3. Evaluate across all 4 Segmentation Matrix dimensions: Category Type (low-frequency high-ticket vs high-frequency low-ticket), Geography & Household (Metros vs Tier-2; Nuclear vs Joint; Gated societies vs Independent homes), Acquisition Vector (Performance marketing vs Word-of-Mouth vs Referrals), and Post-Service Horizon (Days 1–7, Days 8–30, Days 31–90).

STRICT NON-NEGOTIABLE OUTPUT CONSTRAINT:
- Produce PURELY discovery findings, behavioral data synthesis, verbatim evidence, offline alternative mapping, and validation logs.
- DO NOT include product recommendations, feature ideas, solution proposals, roadmap suggestions, pricing experiments, or "UC should..." statements anywhere in your output. Every sentence must remain strictly descriptive, diagnostic, and evidence-grounded.`;

const DISCOVERY_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Concise analytical title for this discovery cycle (max 70 chars).',
    },
    cycleSummary: {
      type: Type.OBJECT,
      properties: {
        anchorDefinition: { type: Type.STRING },
        repeatQualifier: { type: Type.STRING },
        ntvStrategicContext: { type: Type.STRING },
        executiveDiscoveryThesis: {
          type: Type.STRING,
          description: '2-3 sentence discovery thesis summarizing the core R90 repeat dynamics found. Zero recommendations.',
        },
        totalSignalsSynthesized: { type: Type.INTEGER },
        silentChurnShareEstimate: {
          type: Type.STRING,
          description: 'Estimated share or qualitative range of silent vs vocal churn evidenced in the dataset, e.g. "~62% Silent / ~38% Vocal".',
        },
      },
      required: [
        'anchorDefinition',
        'repeatQualifier',
        'ntvStrategicContext',
        'executiveDiscoveryThesis',
        'totalSignalsSynthesized',
        'silentChurnShareEstimate',
      ],
    },
    section1Matrix: {
      type: Type.ARRAY,
      description: '6 to 7 friction or opportunity areas ranked from 01 to 07 by estimated relevance to R90.',
      items: {
        type: Type.OBJECT,
        properties: {
          rank: { type: Type.STRING, description: 'Two-digit rank like "01", "02".' },
          frictionName: { type: Type.STRING },
          targetSegment: { type: Type.STRING, description: 'Category, geography, and household segment.' },
          rootBehavioralDriver: { type: Type.STRING },
          churnMechanism: {
            type: Type.STRING,
            enum: ['Vocal Complaint', 'Silent Churn', 'Hybrid (Vocal + Silent)'],
          },
          r90Relevance: {
            type: Type.STRING,
            enum: ['Critical', 'High', 'Moderate'],
          },
          horizonWindow: { type: Type.STRING, description: 'e.g. Days 1–7, Days 8–30, Days 31–90' },
          researchVector: {
            type: Type.STRING,
            enum: [
              'Post-Completion Mindset',
              'Trigger Mechanics',
              'Alternative Channels',
              'Verbatim Drivers',
              'Offline Leakage',
              'Divergent Pathways',
              'Cross-Category Chasm',
              'Latent Needs',
            ],
          },
          categoryType: { type: Type.STRING },
          quantification: {
            type: Type.OBJECT,
            description:
              'Transparent, assumption-backed directional sizing of this opportunity area relative to the 90-day repeat rate (R90).',
            properties: {
              liftMinPct: {
                type: Type.NUMBER,
                description: 'Conservative estimated R90 percentage-point upside (e.g. 1.5).',
              },
              liftMaxPct: {
                type: Type.NUMBER,
                description: 'Upper-bound estimated R90 percentage-point upside (e.g. 3.2).',
              },
              affectedCohortSharePct: {
                type: Type.INTEGER,
                description: 'Estimated percentage (5-80) of first-time B0 users exposed to this friction.',
              },
              signalSharePct: {
                type: Type.INTEGER,
                description: 'Share (1-40) of bias-adjusted discovery evidence tied to this area (sum near 100 across rows).',
              },
              evidenceStrength: {
                type: Type.STRING,
                enum: ['High', 'Medium', 'Low'],
              },
              quantificationBasis: {
                type: Type.STRING,
                description: 'Plain-English 1-2 sentence explanation of how the range and exposure were estimated from public proxies and category repeat physics.',
              },
              comparisonAxes: {
                type: Type.OBJECT,
                properties: {
                  addressableReach: { type: Type.INTEGER, description: '1 to 5 rating for cohort breadth' },
                  repeatSeverity: { type: Type.INTEGER, description: '1 to 5 rating for drop-off severity when encountered' },
                  crossCategorySpillover: { type: Type.INTEGER, description: '1 to 5 rating for cross-category expansion impact' },
                  measurementConfidence: { type: Type.INTEGER, description: '1 to 5 rating for public-evidence verifiability' },
                },
                required: [
                  'addressableReach',
                  'repeatSeverity',
                  'crossCategorySpillover',
                  'measurementConfidence',
                ],
              },
            },
            required: [
              'liftMinPct',
              'liftMaxPct',
              'affectedCohortSharePct',
              'signalSharePct',
              'evidenceStrength',
              'quantificationBasis',
              'comparisonAxes',
            ],
          },
        },
        required: [
          'rank',
          'frictionName',
          'targetSegment',
          'rootBehavioralDriver',
          'churnMechanism',
          'r90Relevance',
          'horizonWindow',
          'researchVector',
          'categoryType',
          'quantification',
        ],
      },
    },
    section2Breakdowns: {
      type: Type.ARRAY,
      description: 'Deep qualitative & quantitative insight breakdown matching every rank in section1Matrix.',
      items: {
        type: Type.OBJECT,
        properties: {
          rank: { type: Type.STRING },
          frictionName: { type: Type.STRING },
          targetSegment: { type: Type.STRING },
          churnMechanism: {
            type: Type.STRING,
            enum: ['Vocal Complaint', 'Silent Churn', 'Hybrid (Vocal + Silent)'],
          },
          horizonWindow: { type: Type.STRING },
          researchVector: {
            type: Type.STRING,
            enum: [
              'Post-Completion Mindset',
              'Trigger Mechanics',
              'Alternative Channels',
              'Verbatim Drivers',
              'Offline Leakage',
              'Divergent Pathways',
              'Cross-Category Chasm',
              'Latent Needs',
            ],
          },
          latentProblem: {
            type: Type.STRING,
            description: 'Deep behavioral root cause behind drop-off or non-repeat behavior. Strictly diagnostic, no solutions.',
          },
          customerVoice: {
            type: Type.ARRAY,
            description: '2 to 3 authentic representative customer verbatims synthesized from public Indian home-service feedback.',
            items: {
              type: Type.OBJECT,
              properties: {
                quote: { type: Type.STRING },
                channel: { type: Type.STRING, description: 'e.g. Reddit r/Bangalore, Google Play India, MouthShut, X / Twitter' },
                city: { type: Type.STRING },
                category: { type: Type.STRING },
                context: { type: Type.STRING, description: 'e.g. 2-star review post AC gas refill, or neutral r/Delhi thread' },
                signalType: {
                  type: Type.STRING,
                  enum: ['Drop-off Driver', 'Silent Drift', 'Return Driver'],
                },
              },
              required: ['quote', 'channel', 'city', 'category', 'context', 'signalType'],
            },
          },
          crossCategoryAndRegionalVariations: {
            type: Type.OBJECT,
            properties: {
              metroVsTier2: { type: Type.STRING },
              householdContext: { type: Type.STRING },
              categoryDynamics: { type: Type.STRING },
            },
            required: ['metroVsTier2', 'householdContext', 'categoryDynamics'],
          },
          offlineAlternativeMapping: {
            type: Type.ARRAY,
            description: '2 to 3 concrete offline actions/substitutes that replace the Urban Company app.',
            items: {
              type: Type.OBJECT,
              properties: {
                alternativeChannel: { type: Type.STRING },
                triggerCondition: { type: Type.STRING },
                leakageMechanism: { type: Type.STRING },
                switchWindow: { type: Type.STRING },
              },
              required: ['alternativeChannel', 'triggerCondition', 'leakageMechanism', 'switchWindow'],
            },
          },
        },
        required: [
          'rank',
          'frictionName',
          'targetSegment',
          'churnMechanism',
          'horizonWindow',
          'researchVector',
          'latentProblem',
          'customerVoice',
          'crossCategoryAndRegionalVariations',
          'offlineAlternativeMapping',
        ],
      },
    },
    section3EvidenceLog: {
      type: Type.OBJECT,
      properties: {
        sourceTraceabilityMatrix: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              channelName: {
                type: Type.STRING,
                enum: [
                  'App Stores',
                  'Consumer Forums',
                  'Community Platforms',
                  'Social & Video Media',
                  'Corporate Disclosures',
                ],
              },
              platformsSampled: { type: Type.STRING },
              contributionPercent: { type: Type.INTEGER },
              signalsAnalyzed: { type: Type.INTEGER },
              dominantSkew: { type: Type.STRING },
              keySignalTypes: { type: Type.STRING },
            },
            required: [
              'channelName',
              'platformsSampled',
              'contributionPercent',
              'signalsAnalyzed',
              'dominantSkew',
              'keySignalTypes',
            ],
          },
        },
        biasMitigationAudit: {
          type: Type.OBJECT,
          properties: {
            vocalMinorityAdjustment: { type: Type.STRING },
            silentChurnTriangulation: { type: Type.STRING },
            behavioralProxyFindings: { type: Type.STRING },
            segmentationCoverage: { type: Type.STRING },
          },
          required: [
            'vocalMinorityAdjustment',
            'silentChurnTriangulation',
            'behavioralProxyFindings',
            'segmentationCoverage',
          ],
        },
        confidenceRating: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
            rationale: { type: Type.STRING },
            dataGaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['score', 'rationale', 'dataGaps'],
        },
      },
      required: ['sourceTraceabilityMatrix', 'biasMitigationAudit', 'confidenceRating'],
    },
    vectorCoverage: {
      type: Type.ARRAY,
      description: 'Synthesized finding for each active core research executable vector.',
      items: {
        type: Type.OBJECT,
        properties: {
          vector: {
            type: Type.STRING,
            enum: [
              'Post-Completion Mindset',
              'Trigger Mechanics',
              'Alternative Channels',
              'Verbatim Drivers',
              'Offline Leakage',
              'Divergent Pathways',
              'Cross-Category Chasm',
              'Latent Needs',
            ],
          },
          coreFinding: { type: Type.STRING },
          dominantHorizon: { type: Type.STRING },
          linkedRanks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['vector', 'coreFinding', 'dominantHorizon', 'linkedRanks'],
      },
    },
  },
  required: [
    'title',
    'cycleSummary',
    'section1Matrix',
    'section2Breakdowns',
    'section3EvidenceLog',
    'vectorCoverage',
  ],
};

async function runLiveDiscoveryCycle(config: DiscoveryConfig): Promise<DiscoveryReport> {
  const ai = createGeminiClient();
  let groundedDossier = '';
  const groundingSources: GroundingSource[] = [];

  if (config.useLiveSearch) {
    const searchPrompt = `Gather real, current public user feedback and market disclosures about Urban Company (India) home services focusing on 90-day repeat booking behavior (R90).
Scope:
- Core anchor categories (excluding InstaHelp): ${config.categories.join(', ')}
- Geography: ${config.geography}
- Household context: ${config.householdType}
- Acquisition vector: ${config.acquisitionVector}
- Post-service horizon: ${config.horizon}
- Channels to probe: ${config.sources.join(', ')} (specifically Reddit r/india, r/Bangalore, r/Delhi, r/mumbai, r/Hyderabad, r/gurgaon; Google Play / App Store India reviews; MouthShut / Trustpilot / National Consumer Helpline; X/Twitter; YouTube comments; Urban Company investor/earnings disclosures).
${config.customHypothesis ? `- Specific research inquiry: ${config.customHypothesis}` : ''}

Compile an objective research dossier of real customer complaints, neutral repeat-vs-local-technician discussions, offline technician number-saving / cash bypass mentions, cross-category hesitation, post-service experience gaps, and publicly disclosed UC repeat-customer NTV metrics. Do NOT write solutions or recommendations.`;

    try {
      const searchResponse = await generateWithResilience(
        ai,
        {
          contents: searchPrompt,
          config: {
            tools: [{ googleSearch: {} }],
          },
        },
        { preferFastModel: true, timeoutMs: 30000 }
      );

      groundedDossier = searchResponse.text ?? '';
      const chunks = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (Array.isArray(chunks)) {
        const seen = new Set<string>();
        for (const chunk of chunks) {
          const uri = chunk?.web?.uri;
          const title = chunk?.web?.title;
          if (uri && !seen.has(uri)) {
            seen.add(uri);
            groundingSources.push({
              title: title || uri,
              uri,
            });
          }
        }
      }
    } catch (searchErr: unknown) {
      if (!isRetryableFreeTierError(searchErr)) {
        throw searchErr;
      }
      console.info(
        `[api/discover] live search skipped due to free-tier limit: ${extractReadableError(searchErr)}`
      );
    }
  }

  const synthesisPrompt = `Execute a complete Urban Company Consumer Growth Discovery Cycle strictly following the 3-section deliverable format.

CYCLE CONFIGURATION:
- Baseline Month (B0 Cohort): ${config.baselineMonth}
- Anchor Categories (InstaHelp excluded): ${config.categories.join(', ')}
- Geography Slice: ${config.geography}
- Household Slice: ${config.householdType}
- Acquisition Vector: ${config.acquisitionVector}
- Post-Service Horizon Focus: ${config.horizon}
- Permitted Public Sources Enabled: ${config.sources.join(', ')}
- Core Research Vectors Active: ${config.researchVectors.join(', ')}
${config.customHypothesis ? `- Custom Research Inquiry: ${config.customHypothesis}` : ''}

${
  groundedDossier
    ? `LIVE PUBLIC SIGNAL DOSSIER (FROM GOOGLE SEARCH GROUNDING):\n${groundedDossier}\n`
    : 'Synthesize strictly from documented public Indian consumer feedback patterns across the permitted public sources above.'
}

REQUIREMENTS:
1. Produce 6 ranked opportunity/friction areas ("01" through "06") in section1Matrix and matching deep breakdowns in section2Breakdowns.
2. Go beyond review summarization: for EVERY opportunity in section1Matrix, provide transparent, assumption-backed quantification (liftMinPct, liftMaxPct, affectedCohortSharePct, signalSharePct, evidenceStrength, quantificationBasis, and 1-5 comparisonAxes) so PMs can directly compare reach vs. R90 impact magnitude.
3. Ensure contributionPercent across section3EvidenceLog.sourceTraceabilityMatrix sums to 100 and includes every enabled source channel.
4. Explicitly triangulate Silent Churn (invisible non-returners) alongside Vocal Complaints.
5. Map concrete Indian offline alternatives (RWA WhatsApp groups, MyGate/NoBroker directories, saved technician phone numbers for direct UPI/cash calls, local salon parlors, colony plumbers/electricians, domestic help).
6. Include vectorCoverage entries for every active research vector listed above.
7. ZERO product recommendations, feature proposals, or solution ideas anywhere in the JSON.`;

  const structuredResponse = await generateWithResilience(
    ai,
    {
      contents: synthesisPrompt,
      config: {
        systemInstruction: DISCOVERY_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: DISCOVERY_RESPONSE_SCHEMA,
      },
    },
    { preferFastModel: false, timeoutMs: 40000 }
  );

  const rawText = (structuredResponse.text ?? '').trim();
  if (!rawText) {
    throw new Error('Discovery synthesis returned an empty payload from Gemini.');
  }

  const parsed = JSON.parse(rawText) as Omit<
    DiscoveryReport,
    'id' | 'createdAt' | 'isLiveGenerated' | 'config' | 'groundingSources'
  >;

  return {
    id: `cycle-${Date.now()}`,
    createdAt: new Date().toISOString(),
    isLiveGenerated: true,
    config,
    groundingSources,
    ...parsed,
  };
}

interface IncomingChatMessage {
  role: 'user' | 'model';
  text: string;
}

function buildReportContextDigest(report: DiscoveryReport | null): string {
  if (!report) {
    return 'No specific discovery cycle report was provided.';
  }

  const breakdownByRank = new Map(
    (report.section2Breakdowns ?? []).map((item) => [item.rank, item])
  );

  const opportunityLines = (report.section1Matrix ?? []).map((row) => {
    const bd = breakdownByRank.get(row.rank);
    const q = row.quantification;
    const quantStr = q
      ? `Est. R90 lift +${q.liftMinPct}–${q.liftMaxPct}pp | Exposed B0 share ~${q.affectedCohortSharePct}% | Signal share ${q.signalSharePct}% | Evidence: ${q.evidenceStrength} | Axes(1-5): Reach ${q.comparisonAxes.addressableReach}, Severity ${q.comparisonAxes.repeatSeverity}, Spillover ${q.comparisonAxes.crossCategorySpillover}, Confidence ${q.comparisonAxes.measurementConfidence}`
      : '';
    const sampleQuotes = (bd?.customerVoice ?? [])
      .slice(0, 2)
      .map((v) => `"${v.quote}" (${v.channel}, ${v.city}, ${v.signalType})`)
      .join(' ; ');
    const variations = bd?.crossCategoryAndRegionalVariations
      ? `Metro/Tier-2: ${bd.crossCategoryAndRegionalVariations.metroVsTier2.slice(0, 140)} | Household: ${bd.crossCategoryAndRegionalVariations.householdContext.slice(0, 110)}`
      : '';
    const offline = (bd?.offlineAlternativeMapping ?? [])
      .slice(0, 2)
      .map((o) => `${o.alternativeChannel} (${o.switchWindow}): ${o.leakageMechanism.slice(0, 100)}`)
      .join(' ; ');

    return [
      `#${row.rank} ${row.frictionName} [${row.r90Relevance} | ${row.churnMechanism} | ${row.horizonWindow} | ${row.researchVector}]`,
      `Segment: ${row.targetSegment}`,
      `Driver: ${row.rootBehavioralDriver}`,
      quantStr ? `Quantification: ${quantStr}` : '',
      bd?.latentProblem ? `Latent problem: ${bd.latentProblem}` : '',
      sampleQuotes ? `Verbatims: ${sampleQuotes}` : '',
      variations ? `Variations: ${variations}` : '',
      offline ? `Offline alternatives: ${offline}` : '',
    ]
      .filter(Boolean)
      .join('\n  ');
  });

  const sourceMix = (report.section3EvidenceLog?.sourceTraceabilityMatrix ?? [])
    .map((s) => `${s.channelName}: ${s.contributionPercent}%`)
    .join(', ');

  const dataGaps = (report.section3EvidenceLog?.confidenceRating?.dataGaps ?? [])
    .slice(0, 4)
    .join(' | ');

  return [
    `Report: ${report.title} (${report.config.baselineMonth}, ${report.config.geography})`,
    `Signals: ${report.cycleSummary.totalSignalsSynthesized} | Silent/Vocal split: ${report.cycleSummary.silentChurnShareEstimate} | Confidence: ${report.section3EvidenceLog?.confidenceRating?.score ?? 'N/A'}`,
    `Thesis: ${report.cycleSummary.executiveDiscoveryThesis}`,
    `Source Mix: ${sourceMix}`,
    dataGaps ? `Data Gaps: ${dataGaps}` : '',
    `Opportunities:\n${opportunityLines.join('\n\n')}`,
  ]
    .filter(Boolean)
    .join('\n');
}

async function runDiscoveryChat(
  messages: IncomingChatMessage[],
  activeReport: DiscoveryReport | null,
  useWebSearch: boolean
): Promise<{ reply: string; groundingSources: GroundingSource[] }> {
  const ai = createGeminiClient();
  const reportDigest = buildReportContextDigest(activeReport);

  const systemInstruction = `You are an Urban Company Consumer Growth Discovery Analyst answering internal Product Management queries about the 90-Day Repeat Booking Rate (R90).

STRICT SCOPE & DISCIPLINE:
- Anchor Booking (B0): First completed booking in core categories (Deep Cleaning, AC Service/Repair, Plumbing, Salon/Grooming). Strictly exclude InstaHelp.
- Repeat Qualifier: Paid subsequent booking in any category within 90 calendar days (excludes redos, warranty visits, and full refunds).
- Strategic Context: ~84% of Urban Company NTV originates from repeat customers.
- Discovery-Only Mandate: Keep responses strictly diagnostic, behavioral, quantified, and evidence-grounded (compare opportunity areas using their estimated R90 lift ranges, affected B0 cohort share %, comparison axes, customer verbatims, silent vs. vocal churn mechanics, offline alternatives, and bias/data-gap caveats from the active discovery report). Always label quantified figures transparently as directional estimates grounded in public proxies. Do NOT propose product solutions, roadmap features, or recommendations unless the user explicitly asks for ideation despite the discovery-only rule.
- Formatting: Use concise, scannable prose with clean bullet points and bold lead-ins where helpful. Never fabricate internal UC telemetry metrics not present in public disclosures or the active report.

ACTIVE DISCOVERY CYCLE CONTEXT:
${reportDigest}`;

  const contents = messages.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));

  let response;
  let webSearchFallbackNote = '';

  try {
    response = await generateWithResilience(
      ai,
      {
        contents,
        config: {
          systemInstruction,
          maxOutputTokens: 1400,
          ...(useWebSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      },
      { preferFastModel: true, timeoutMs: useWebSearch ? 35000 : 25000 }
    );
  } catch (err: unknown) {
    if (useWebSearch && isRetryableFreeTierError(err)) {
      console.info(
        `[api/chat] live web search hit free-tier limit; retrying against active report context.`
      );
      response = await generateWithResilience(
        ai,
        {
          contents,
          config: {
            systemInstruction,
            maxOutputTokens: 1400,
          },
        },
        { preferFastModel: true, timeoutMs: 25000 }
      );
      webSearchFallbackNote =
        '\n\n*Note: Live web search is temporarily at its free-tier limit, so this answer is grounded in the active discovery report.*';
    } else {
      throw err;
    }
  }

  const reply = `${(response.text ?? '').trim()}${webSearchFallbackNote}`;
  if (!reply) {
    throw new Error('The discovery assistant returned an empty response.');
  }

  const groundingSources: GroundingSource[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (Array.isArray(chunks)) {
    const seen = new Set<string>();
    for (const chunk of chunks) {
      const uri = chunk?.web?.uri;
      const title = chunk?.web?.title;
      if (uri && !seen.has(uri)) {
        seen.add(uri);
        groundingSources.push({ title: title || uri, uri });
      }
    }
  }

  return { reply, groundingSources };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      freeTierOnly: true,
      chatModel: FREE_TIER_CHAT_MODEL,
      synthesisModel: FREE_TIER_SYNTHESIS_MODEL,
    });
  });

  app.post('/api/discover', async (req, res) => {
    try {
      const config = validateConfig(req.body);
      const report = await runLiveDiscoveryCycle(config);
      res.json({ report });
    } catch (err: unknown) {
      const message = extractReadableError(err);
      const status =
        message.includes('API_KEY') || message.includes('GEMINI_API_KEY')
          ? 500
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : isRetryableFreeTierError(err)
              ? 503
              : 502;
      console.error('[api/discover] error:', message);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const rawMessages = Array.isArray(body.messages) ? body.messages : [];
      const sanitizedMessages: IncomingChatMessage[] = rawMessages
        .filter(
          (item): item is { role: unknown; text: unknown } =>
            Boolean(item) && typeof item === 'object'
        )
        .map((item) => ({
          role: item.role === 'model' ? ('model' as const) : ('user' as const),
          text: typeof item.text === 'string' ? item.text.trim().slice(0, 4000) : '',
        }))
        .filter((item) => item.text.length > 0)
        .slice(-12);

      if (sanitizedMessages.length === 0) {
        res.status(400).json({ error: 'Please enter a query before sending.' });
        return;
      }

      const activeReport =
        body.activeReport && typeof body.activeReport === 'object'
          ? (body.activeReport as DiscoveryReport)
          : null;
      const useWebSearch = body.useWebSearch === true;

      const result = await runDiscoveryChat(sanitizedMessages, activeReport, useWebSearch);
      res.json(result);
    } catch (err: unknown) {
      const message = extractReadableError(err);
      const status =
        message.includes('API_KEY') || message.includes('GEMINI_API_KEY')
          ? 500
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : isRetryableFreeTierError(err)
              ? 503
              : 502;
      console.error('[api/chat] error:', message);
      res.status(status).json({ error: message });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api')) {
        const message = extractReadableError(err);
        res.status(400).json({ error: message || 'Invalid API request.' });
        return;
      }
      next(err);
    }
  );

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`UC Discovery Engine listening on http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && PORT !== 3000) {
      console.warn(`Port ${PORT} is in use; falling back to port 3000.`);
      app.listen(3000, '0.0.0.0', () => {
        console.log('UC Discovery Engine listening on http://0.0.0.0:3000');
      });
      return;
    }
    throw err;
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
