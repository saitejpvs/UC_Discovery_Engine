import type { DiscoveryReport } from '../types/discovery';

export const BASELINE_DISCOVERY_REPORT: DiscoveryReport = {
  id: 'cycle-baseline-q3-fy26',
  title: 'Core Categories R90 Repeat & Silent Churn Synthesis (India)',
  createdAt: '2026-11-18T09:30:00.000Z',
  isLiveGenerated: false,
  config: {
    baselineMonth: 'August 2026 (90-Day Mature Cohort)',
    categories: ['Deep Cleaning', 'AC Service/Repair', 'Plumbing', 'Salon/Grooming'],
    geography: 'All India (Metros & Tier-2)',
    householdType: 'All Households (Nuclear, Joint, Gated & Independent)',
    acquisitionVector: 'All Acquisition Vectors',
    horizon: 'Full 90-Day Window (Days 1–90)',
    sources: [
      'App Stores',
      'Consumer Forums',
      'Community Platforms',
      'Social & Video Media',
      'Corporate Disclosures',
    ],
    researchVectors: [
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
      'Diagnose structural drivers separating 90-day repeat qualifiers from single-booking B0 cohorts across core high-ticket and high-frequency categories.',
    useLiveSearch: true,
  },
  cycleSummary: {
    anchorDefinition:
      'First completed booking (B0) in August 2026 across Deep Cleaning, AC Service/Repair, Plumbing, and Salon/Grooming. InstaHelp quick-service housekeeping strictly excluded.',
    repeatQualifier:
      'Any subsequent completed paid booking across any UC category within 90 calendar days of B0 (excluding redos, warranty visits, and full-refund orders).',
    ntvStrategicContext:
      'Per Urban Company public corporate disclosures, ~84% of Net Transaction Value (NTV) originates from repeat transacting consumers, making R90 cohort widening the primary lever on unit economics and LTV.',
    executiveDiscoveryThesis:
      'Across 1,420 synthesized public signals, non-repeat behavior inside the 90-day window splits sharply between visible post-invoice trust shocks (opaque spare-part and chemical upsells during Days 1–7) and invisible silent drift (post-B0 disintermediation of trusted professionals and mental compartmentalization of UC as a single-need utility during Days 31–90). Triangulating neutral Reddit discussions against 1-star App Store reviews indicates that silent non-returners account for the majority of unrealized R90 volume.',
    totalSignalsSynthesized: 1420,
    silentChurnShareEstimate: '~61% Silent Drift / ~39% Vocal Friction',
  },
  section1Matrix: [
    {
      rank: '01',
      frictionName: 'Post-Inspection Bill Shock & Unanchored Spare-Part Upsell',
      targetSegment: 'AC Service/Repair & Plumbing · Metros & Tier-2',
      rootBehavioralDriver:
        'Perceived bait-and-switch between base inspection fee and on-site gas/PCB/valve quotes erodes price-fairness trust immediately after B0.',
      churnMechanism: 'Vocal Complaint',
      r90Relevance: 'Critical',
      horizonWindow: 'Days 1–7',
      researchVector: 'Post-Completion Mindset',
      categoryType: 'Low-Frequency High-Ticket',
      quantification: {
        liftMinPct: 2.6,
        liftMaxPct: 4.2,
        affectedCohortSharePct: 31,
        signalSharePct: 24,
        evidenceStrength: 'High',
        quantificationBasis:
          'Appears in 24% of bias-adjusted drop-off evidence across AC & Plumbing cohorts (~31% of core B0 mix). High repeat destruction once triggered, though partially concentrated in diagnostic visits rather than routine cleanings.',
        comparisonAxes: {
          addressableReach: 4,
          repeatSeverity: 5,
          crossCategorySpillover: 4,
          measurementConfidence: 5,
        },
      },
    },
    {
      rank: '02',
      frictionName: 'Trusted-Professional Disintermediation (Offline Contact Leakage)',
      targetSegment: 'Salon/Grooming & AC Repair · Gated Societies (Metros)',
      rootBehavioralDriver:
        'Once B0 validates partner skill and punctuality, consumers capture the partner’s personal mobile number to avoid platform convenience fees and slot constraints.',
      churnMechanism: 'Silent Churn',
      r90Relevance: 'Critical',
      horizonWindow: 'Days 8–30',
      researchVector: 'Offline Leakage',
      categoryType: 'High-Frequency & High-Ticket',
      quantification: {
        liftMinPct: 3.1,
        liftMaxPct: 5.0,
        affectedCohortSharePct: 38,
        signalSharePct: 21,
        evidenceStrength: 'High',
        quantificationBasis:
          'Highest upside range because it hits high-frequency Salon/Grooming and multi-unit Metro AC cohorts (~38% exposed) right after a 5-star B0, converting natural 30-day repeaters into zero-visibility off-app transactions.',
        comparisonAxes: {
          addressableReach: 5,
          repeatSeverity: 5,
          crossCategorySpillover: 3,
          measurementConfidence: 4,
        },
      },
    },
    {
      rank: '03',
      frictionName: 'Single-Category Mental Pigeonholing (Cross-Category Chasm)',
      targetSegment: 'Salon/Grooming B0 Cohorts · Nuclear Metro Households',
      rootBehavioralDriver:
        'Users acquired via beauty/grooming associate UC strictly with personal care and never transfer trust or recall to home maintenance or deep cleaning.',
      churnMechanism: 'Silent Churn',
      r90Relevance: 'Critical',
      horizonWindow: 'Days 31–90',
      researchVector: 'Cross-Category Chasm',
      categoryType: 'High-Frequency Low-Ticket',
      quantification: {
        liftMinPct: 2.8,
        liftMaxPct: 4.6,
        affectedCohortSharePct: 54,
        signalSharePct: 16,
        evidenceStrength: 'Medium',
        quantificationBasis:
          'Broadest addressable reach (~54% of single-category B0 cohorts never cross-book inside 90 days across community polls), though individual conversion lift depends on whether an adjacent home need arises within Days 31–90.',
        comparisonAxes: {
          addressableReach: 5,
          repeatSeverity: 3,
          crossCategorySpillover: 5,
          measurementConfidence: 3,
        },
      },
    },
    {
      rank: '04',
      frictionName: 'Implicit "Definition of Done" Gap in Deep Cleaning Handover',
      targetSegment: 'Deep Cleaning · Nuclear & Dual-Income Metro Flats',
      rootBehavioralDriver:
        'Customers expect restorative, move-in-ready detailing (grout, switchboards, fan blades, post-clean debris disposal) while partners execute a checklist scope.',
      churnMechanism: 'Hybrid (Vocal + Silent)',
      r90Relevance: 'High',
      horizonWindow: 'Days 1–7',
      researchVector: 'Post-Completion Mindset',
      categoryType: 'Low-Frequency High-Ticket',
      quantification: {
        liftMinPct: 1.4,
        liftMaxPct: 2.5,
        affectedCohortSharePct: 22,
        signalSharePct: 14,
        evidenceStrength: 'High',
        quantificationBasis:
          'Deep Cleaning represents ~22% of core B0 share with longer natural inter-purchase intervals; dry-state disappointment blocks quarterly bathroom/kitchen repeat and adjacent sofa/chimney add-ons.',
        comparisonAxes: {
          addressableReach: 3,
          repeatSeverity: 4,
          crossCategorySpillover: 4,
          measurementConfidence: 4,
        },
      },
    },
    {
      rank: '05',
      frictionName: 'Reactive Breakdown Trigger Dependency vs. Society Proximity Defaults',
      targetSegment: 'Plumbing & AC Service · Gated Societies & Joint Families',
      rootBehavioralDriver:
        'Users only remember UC during acute seasonal peaks or emergencies; for routine Day 31–90 minor tasks, society maintenance desks and RWA contacts win on zero-wait convenience.',
      churnMechanism: 'Silent Churn',
      r90Relevance: 'High',
      horizonWindow: 'Days 31–90',
      researchVector: 'Trigger Mechanics',
      categoryType: 'Low-Frequency High-Ticket',
      quantification: {
        liftMinPct: 1.5,
        liftMaxPct: 2.8,
        affectedCohortSharePct: 41,
        signalSharePct: 10,
        evidenceStrength: 'Medium',
        quantificationBasis:
          'Affects ~41% of gated-society and repair-first cohorts who remain neutral on UC but default to basement facility staff or MyGate for urgent sub-2-hour fixes between seasonal peaks.',
        comparisonAxes: {
          addressableReach: 4,
          repeatSeverity: 3,
          crossCategorySpillover: 3,
          measurementConfidence: 3,
        },
      },
    },
    {
      rank: '06',
      frictionName: 'Partner Quality Variance & Rebooking Roulette Anxiety',
      targetSegment: 'Salon/Grooming & Deep Cleaning · Metros (Bengaluru, NCR, Mumbai)',
      rootBehavioralDriver:
        'High variance between B0 and subsequent partner assignments—or inability to rebook the exact preferred professional—causes risk-averse households to revert to known neighborhood providers.',
      churnMechanism: 'Hybrid (Vocal + Silent)',
      r90Relevance: 'High',
      horizonWindow: 'Days 8–30',
      researchVector: 'Divergent Pathways',
      categoryType: 'High-Frequency Low-Ticket',
      quantification: {
        liftMinPct: 1.8,
        liftMaxPct: 3.1,
        affectedCohortSharePct: 29,
        signalSharePct: 9,
        evidenceStrength: 'High',
        quantificationBasis:
          'Directly governs the critical B0-to-B1 conversion cliff during peak weekend slots in high-frequency Metro Salon & Cleaning cohorts (~29% exposure), strongly separating repeaters from one-time users.',
        comparisonAxes: {
          addressableReach: 3,
          repeatSeverity: 5,
          crossCategorySpillover: 3,
          measurementConfidence: 4,
        },
      },
    },
    {
      rank: '07',
      frictionName: 'Minimum Order Value & Add-On Convenience Fee Resistance on Micro-Jobs',
      targetSegment: 'Plumbing & Grooming · Tier-2 Cities & Value-Conscious Families',
      rootBehavioralDriver:
        'Platform visitation charges, safety/convenience fees, and minimum cart thresholds make small recurring needs appear 2x–3x costlier than street-corner alternatives.',
      churnMechanism: 'Vocal Complaint',
      r90Relevance: 'Moderate',
      horizonWindow: 'Days 31–90',
      researchVector: 'Alternative Channels',
      categoryType: 'Mixed Frequency',
      quantification: {
        liftMinPct: 0.9,
        liftMaxPct: 1.8,
        affectedCohortSharePct: 24,
        signalSharePct: 6,
        evidenceStrength: 'Medium',
        quantificationBasis:
          'Concentrated in sub-₹400 micro-jobs (single tap fixes, quick grooming touch-ups) and Tier-2 promo-acquired cohorts (~24% exposure); lower NTV per order but meaningful repeat-frequency drag.',
        comparisonAxes: {
          addressableReach: 3,
          repeatSeverity: 3,
          crossCategorySpillover: 2,
          measurementConfidence: 4,
        },
      },
    },
  ],
  section2Breakdowns: [
    {
      rank: '01',
      frictionName: 'Post-Inspection Bill Shock & Unanchored Spare-Part Upsell',
      targetSegment: 'AC Service/Repair & Plumbing · Metros & Tier-2',
      churnMechanism: 'Vocal Complaint',
      horizonWindow: 'Days 1–7',
      researchVector: 'Post-Completion Mindset',
      latentProblem:
        'Customers enter B0 expecting standardized e-commerce price transparency—the primary reason they chose UC over an unorganized local technician. When an AC jet-service booked at ₹599–₹699 escalates on-site into a ₹3,200 gas-refill or ₹4,500 capacitor/PCB diagnosis without independent verification, consumers experience cognitive dissonance: they feel exposed to the exact information asymmetry they paid a platform premium to eliminate. Even when the machine functions post-repair, the perceived overcharge permanently poisons repeat intent inside the 90-day window.',
      customerVoice: [
        {
          quote:
            'Booked ₹599 foam-jet AC service. Within 10 minutes the guy claimed gas pressure is zero and PCB is weak—quoted ₹4,100. Said no, called my society electrician next day, AC cooled fine after basic coil wash. Never opening UC for appliances again.',
          channel: 'Reddit r/gurgaon',
          city: 'Gurugram',
          category: 'AC Service/Repair',
          context: 'High-upvote community thread on pre-summer AC servicing',
          signalType: 'Drop-off Driver',
        },
        {
          quote:
            'Plumber arrived on time and was polite, so I gave 4 stars in front of him, but charging ₹1,450 for a flush valve that costs ₹350 at the hardware shop down the lane made me feel foolish. Won’t repeat for small fixes.',
          channel: 'Google Play Store (India)',
          city: 'Pune',
          category: 'Plumbing',
          context: '3-star review highlighting polite-rating social pressure masking churn',
          signalType: 'Silent Drift',
        },
        {
          quote:
            'The rate card is only for show. Once they open the unit you are held hostage because nobody else will touch a half-dismantled split AC.',
          channel: 'MouthShut / Consumer Forum',
          city: 'Delhi NCR',
          category: 'AC Service/Repair',
          context: '1-star public complaint thread',
          signalType: 'Drop-off Driver',
        },
      ],
      crossCategoryAndRegionalVariations: {
        metroVsTier2:
          'In Tier-1 Metros (NCR, Bengaluru, Mumbai), frustration centers on broken trust and verification asymmetry rather than absolute rupee outlay. In Tier-2 markets (Jaipur, Indore, Lucknow), the delta between UC rate cards and neighborhood bazaar spare-part prices triggers immediate household-wide word-of-mouth rejection.',
        householdContext:
          'Nuclear tenant households initially rely on UC because they lack local vendor contacts, making bill shock feel acutely exploitative. In joint families, senior household members actively scrutinize itemized bills against known local hardware costs and veto future app bookings.',
        categoryDynamics:
          'Most severe in diagnostic high-ticket categories (AC Repair, Plumbing) where root cause is hidden inside machinery or walls; virtually absent in fixed-menu Salon/Grooming unless product upgrade add-ons are pushed aggressively.',
      },
      offlineAlternativeMapping: [
        {
          alternativeChannel: 'Brand Authorized Service Centers (Voltas, LG, Daikin)',
          triggerCondition: 'Major component diagnosis (PCB, compressor, gas leak) quoted above ₹2,500 on UC',
          leakageMechanism: 'Consumer cancels on-site repair after paying visitation fee and logs a direct OEM ticket for perceived part authenticity',
          switchWindow: 'Immediate (Day 0–3)',
        },
        {
          alternativeChannel: 'Neighborhood Hardware Shop Referral Technician',
          triggerCondition: 'Plumbing fixture replacement (angle cocks, flush valves, mixer cartridges)',
          leakageMechanism: 'Customer buys branded Jaquar/Hindware spare directly at MRP discount and pays local plumber ₹250–₹400 flat labor',
          switchWindow: 'Days 7–30 (next minor home fix)',
        },
        {
          alternativeChannel: 'RWA / Gated Society In-House Maintenance Staff',
          triggerCondition: 'Recurring leakages, drainage clogs, or routine filter checks',
          leakageMechanism: 'Zero visitation fee via monthly society maintenance dues plus ₹100–₹200 direct tip',
          switchWindow: 'Days 8–90',
        },
      ],
    },
    {
      rank: '02',
      frictionName: 'Trusted-Professional Disintermediation (Offline Contact Leakage)',
      targetSegment: 'Salon/Grooming & AC Repair · Gated Societies (Metros)',
      churnMechanism: 'Silent Churn',
      horizonWindow: 'Days 8–30',
      researchVector: 'Offline Leakage',
      latentProblem:
        'Paradoxically, Urban Company’s highest-satisfaction B0 deliveries frequently generate silent 90-day churn. Once the platform absorbs the customer’s discovery and safety vetting risk on B0, both the consumer and the service professional recognize mutual arbitrage: the consumer avoids platform surcharges, surge pricing, and rebooking uncertainty, while the partner avoids platform commission and slot penalties. The consumer remains completely satisfied with the original booking—leaving a 5-star rating and zero complaints—yet never appears as an R90 repeat qualifier.',
      customerVoice: [
        {
          quote:
            'Honestly UC is great for finding a good beautician the first time. My waxing & facial lady was super hygienic so I took her WhatsApp number. Now she comes directly every month for 25% less and keeps the full money.',
          channel: 'Reddit r/TwoXIndia / r/Bangalore',
          city: 'Bengaluru',
          category: 'Salon/Grooming',
          context: 'Neutral lifestyle discussion on monthly at-home salon routines',
          signalType: 'Silent Drift',
        },
        {
          quote:
            'The UC technician who fixed my bedroom AC in April gave me his personal card before leaving and said call directly for the living room unit—saved ₹400 straight away.',
          channel: 'Reddit r/Hyderabad',
          city: 'Hyderabad',
          category: 'AC Service/Repair',
          context: 'Comment in summer maintenance recommendation thread',
          signalType: 'Silent Drift',
        },
        {
          quote:
            'I only book on UC when my regular guy (whom I originally met through UC two years ago) is out of town or busy.',
          channel: 'X / Twitter India',
          city: 'Mumbai',
          category: 'Plumbing',
          context: 'Reply to consumer tech discussion on marketplace leakage',
          signalType: 'Return Driver',
        },
      ],
      crossCategoryAndRegionalVariations: {
        metroVsTier2:
          'In Metros, leakage is driven by wanting guaranteed access to the exact same vetted person and flexible evening/weekend slots. In Tier-2 cities, direct price arbitrage (saving ₹200–₹500 per visit) is the dominant driver.',
        householdContext:
          'Gated societies amplify offline leakage horizontally: one resident saves a UC beautician or AC technician’s number and shares it across a 400-flat Tower WhatsApp group, converting one B0 customer into dozens of off-platform repeat bookings.',
        categoryDynamics:
          'Highest velocity in high-frequency relational categories (Salon/Grooming, where personal comfort and skin/hair familiarity matter deeply) and multi-unit households in AC servicing (servicing 1 unit via UC, then 2–3 remaining units offline).',
      },
      offlineAlternativeMapping: [
        {
          alternativeChannel: 'Direct Partner WhatsApp / Personal Phone Number',
          triggerCondition: 'High satisfaction (4.8–5.0 equivalent) on B0 combined with recurring 30-day need',
          leakageMechanism: 'Partner subtly shares contact during checkout or customer proactively asks; subsequent visits settled via direct UPI or cash',
          switchWindow: 'Days 15–45 (first repeat cycle)',
        },
        {
          alternativeChannel: 'Society / Apartment Tower WhatsApp Recommendations',
          triggerCondition: 'Neighbor asks "anyone know a reliable beautician / AC guy?"',
          leakageMechanism: 'Ex-UC or moonlighting partner contact circulates organically as a "society-vetted" private vendor',
          switchWindow: 'Days 30–90',
        },
      ],
    },
    {
      rank: '03',
      frictionName: 'Single-Category Mental Pigeonholing (Cross-Category Chasm)',
      targetSegment: 'Salon/Grooming B0 Cohorts · Nuclear Metro Households',
      churnMechanism: 'Silent Churn',
      horizonWindow: 'Days 31–90',
      researchVector: 'Cross-Category Chasm',
      latentProblem:
        'Urban Company’s brand equity does not automatically transfer laterally across distinct domestic mental models. Customers whose B0 is Women’s Salon or Men’s Grooming store UC mentally as a "beauty/personal care app," whereas customers acquired via Diwali Deep Cleaning store it as an "annual heavy-chore vendor." Because home repair, cleaning, and grooming are often decided by different household members or triggered in completely separate contexts, a delighted single-category user with a natural >90-day repurchase cycle (e.g., AC or Deep Cleaning) experiences zero cross-category pull during Days 1–90.',
      customerVoice: [
        {
          quote:
            'I use UC religiously for pedicures and haircuts, but when my kitchen sink choked last month I didn’t even think of opening it—just asked the watchman for a plumber.',
          channel: 'Reddit r/mumbai',
          city: 'Mumbai',
          category: 'Salon/Grooming → Plumbing',
          context: 'Neutral thread comparing home service apps in suburbs',
          signalType: 'Silent Drift',
        },
        {
          quote:
            'We only remember Urban Company before Diwali for bathroom deep cleaning. For regular grooming we just walk down to the neighborhood salon, and for AC we have an AMC guy.',
          channel: 'YouTube Comment (Indian Home Organization Vlog)',
          city: 'Noida',
          category: 'Deep Cleaning',
          context: 'Viewer comment discussing seasonal home cleaning costs',
          signalType: 'Silent Drift',
        },
        {
          quote:
            'Wait, UC does plumbing and carpenter small jobs too? Always thought it was just salon at home and sofa cleaning.',
          channel: 'X / Twitter India',
          city: 'Bengaluru',
          category: 'Cross-Category Awareness',
          context: 'Organic consumer response to home maintenance thread',
          signalType: 'Silent Drift',
        },
      ],
      crossCategoryAndRegionalVariations: {
        metroVsTier2:
          'Metro users are aware of UC’s breadth in theory but maintain rigid category habits driven by hyper-specialized alternatives (local salon vs. MyGate electrician vs. UC deep clean). Tier-2 consumers often genuinely lack awareness beyond the single category promoted in their acquisition ad.',
        householdContext:
          'Intra-household role split widens the chasm: in many Indian households, one partner owns Salon/Cleaning bookings on their phone while another handles Plumbing/AC repairs via local contacts—meaning B0 never propagates across the household’s full service basket.',
        categoryDynamics:
          'Salon → Home Repair crossover is notably weaker than AC/Plumbing → Deep Cleaning crossover, because consumers perceive personal-care trust and technical-repair competence as unrelated capabilities.',
      },
      offlineAlternativeMapping: [
        {
          alternativeChannel: 'Neighborhood Walk-In Salons & Parlors',
          triggerCondition: 'Routine grooming needs for users acquired via AC/Deep Cleaning B0',
          leakageMechanism: 'Spontaneous weekend walk-in without scheduling friction or home-cleanup overhead',
          switchWindow: 'Days 15–60',
        },
        {
          alternativeChannel: 'MyGate / NoBrokerHood Local Vendor Directory',
          triggerCondition: 'Unplanned plumbing/electrical need among Salon B0 customers',
          leakageMechanism: 'Society gate app already sits open on the user’s phone with resident-rated local technicians',
          switchWindow: 'Days 10–90',
        },
      ],
    },
    {
      rank: '04',
      frictionName: 'Implicit "Definition of Done" Gap in Deep Cleaning Handover',
      targetSegment: 'Deep Cleaning · Nuclear & Dual-Income Metro Flats',
      churnMechanism: 'Hybrid (Vocal + Silent)',
      horizonWindow: 'Days 1–7',
      researchVector: 'Post-Completion Mindset',
      latentProblem:
        'In Deep Cleaning, customers hold an implicit restorative "definition of done": zero hard-water stains, wiped switchboards, dry bathroom floors, cleaned exhaust frames, and zero chemical residue. Partners, operating under tight per-job turnaround clocks, execute an explicit checklist and rush sign-off once wet scrubbing finishes. Because water-wet surfaces look shiny during handover, flaws (streaked glass, lingering tile haze, missed cabinet tops, wet rags left behind) only surface 2–6 hours later after surfaces dry. Customers rarely file a formal redo ticket due to supervision fatigue; instead, they quietly conclude that UC deep cleaning is "no better than supervising my regular maid with Harpic."',
      customerVoice: [
        {
          quote:
            'While the bathroom tiles were wet it looked spotless so I signed off. By evening once it dried, all the white hard-water scaling on the glass partition was still there. Didn’t have the energy to sit through another 2-hour redo.',
          channel: 'Reddit r/Bangalore',
          city: 'Bengaluru',
          category: 'Deep Cleaning',
          context: 'Detailed review thread on bathroom & kitchen deep cleaning services',
          signalType: 'Silent Drift',
        },
        {
          quote:
            'They finished a 2BHK full deep clean in 2.5 hours because they had another slot in Whitefield. Had to spend Sunday evening wiping greasy kitchen chimney edges myself.',
          channel: 'Google Play Store (India)',
          city: 'Bengaluru',
          category: 'Deep Cleaning',
          context: '2-star review citing rushed execution',
          signalType: 'Drop-off Driver',
        },
        {
          quote:
            'You still have to stand on their head and point out every corner, which defeats the whole point of paying ₹3,500 instead of giving my domestic help ₹1,000 extra on Sunday.',
          channel: 'Reddit r/Delhi',
          city: 'New Delhi',
          category: 'Deep Cleaning',
          context: 'Discussion comparing UC deep clean vs. paying regular maid extra',
          signalType: 'Drop-off Driver',
        },
      ],
      crossCategoryAndRegionalVariations: {
        metroVsTier2:
          'In Metros with hard borewell water (Bengaluru, Gurugram, Pune, Hyderabad), scaling and glass-partition haze dominate post-dry disappointment. In Tier-2 cities, expectations include heavy furniture shifting and wall cobwebbing that fall outside standard package exclusions.',
        householdContext:
          'Dual-income nuclear couples buy Deep Cleaning specifically to buy back weekend mental bandwidth; needing to micromanage the crew directly breaks the core value proposition. Joint families compare output against traditional supervised thoroughness and perceive machine-assisted speed as superficial.',
        categoryDynamics:
          'Directly suppresses both same-category quarterly repeat (moving users to annual-only festive cleaning) and adjacent cleaning add-ons (sofa, kitchen, chimney).',
      },
      offlineAlternativeMapping: [
        {
          alternativeChannel: 'Regular Domestic Help (Extra-Pay Weekend Deep Clean)',
          triggerCondition: 'Customer realizes supervision is required regardless of vendor',
          leakageMechanism: 'Pays existing daily maid ₹500–₹1,200 extra plus ₹300 supermarket chemicals (Taski/Harpic/Colin) over a weekend',
          switchWindow: 'Days 30–90',
        },
        {
          alternativeChannel: 'Local Specialized Cleaning Agencies (NoBroker / Justdial / Society Vendors)',
          triggerCondition: 'Move-in/move-out or post-renovation heavy cleaning',
          leakageMechanism: 'Negotiable full-flat lump sum with flexible scope (fans, balconies, loft storage included without per-item add-on math)',
          switchWindow: 'Next 60–90 day heavy cleaning trigger',
        },
      ],
    },
    {
      rank: '05',
      frictionName: 'Reactive Breakdown Trigger Dependency vs. Society Proximity Defaults',
      targetSegment: 'Plumbing & AC Service · Gated Societies & Joint Families',
      churnMechanism: 'Silent Churn',
      horizonWindow: 'Days 31–90',
      researchVector: 'Trigger Mechanics',
      latentProblem:
        'For low-frequency maintenance categories, repeat booking inside 90 days depends on either a secondary home issue arising or preventive upkeep habits. In Indian households, preventive maintenance is culturally rare outside of March–April AC prep and October–November festive cleaning. When an unplanned micro-trigger occurs during Days 31–90 (a dripping kitchen tap, minor drain slowness, noisy AC blower), urgency outweighs brand preference: the resident defaults to whichever channel delivers a human inside 30 minutes with zero app checkout friction.',
      customerVoice: [
        {
          quote:
            'UC is great when I can plan 24 hours ahead, like pre-summer AC service. When a bathroom jet spray bursts at 8 PM, I call the society plumber who reaches in 10 minutes.',
          channel: 'Reddit r/Hyderabad',
          city: 'Hyderabad',
          category: 'Plumbing',
          context: 'Community discussion on emergency home repair reliability',
          signalType: 'Silent Drift',
        },
        {
          quote:
            'No complaints with my August AC servicing—it worked smoothly. I just haven’t needed another service since then, and small things get handled by the building caretaker.',
          channel: 'Reddit r/mumbai',
          city: 'Mumbai',
          category: 'AC Service/Repair',
          context: 'Neutral response in home services usage poll',
          signalType: 'Silent Drift',
        },
      ],
      crossCategoryAndRegionalVariations: {
        metroVsTier2:
          'High-rise Metro gated communities (Noida Extension, Whitefield, Powai, Gachibowli) have formal facility management teams (MyGate/ADDA helpdesks) that absorb 70%+ of minor Day 31–90 plumbing/electrical triggers. In Tier-2 independent homes, a longstanding "family electrician/plumber" fulfills the same rapid-response role.',
        householdContext:
          'Independent house owners face higher recurring exterior/plumbing maintenance frequency than apartment tenants, yet rely more heavily on hyperlocal handymen due to non-standard legacy fittings.',
        categoryDynamics:
          'Creates a sharp structural cliff in R90 for B0 cohorts acquired via seasonal AC or one-off Plumbing emergencies compared to recurring Salon cohorts.',
      },
      offlineAlternativeMapping: [
        {
          alternativeChannel: 'Gated Society Facility Management / MyGate Helpdesk',
          triggerCondition: 'Urgent minor repair needed within 1–2 hours',
          leakageMechanism: 'Single tap on society app or intercom call to security desk; technician arrives from basement maintenance room',
          switchWindow: 'Days 15–90',
        },
        {
          alternativeChannel: 'DIY Quick-Commerce + YouTube Tutorials',
          triggerCondition: 'Simple filter cleaning, tap aerator swaps, drain unclogging (Drainex)',
          leakageMechanism: 'Orders Drainex, Teflon tape, or spray cleaner on Blinkit/Zepto in 10 minutes instead of booking a service slot',
          switchWindow: 'Days 8–90',
        },
      ],
    },
    {
      rank: '06',
      frictionName: 'Partner Quality Variance & Rebooking Roulette Anxiety',
      targetSegment: 'Salon/Grooming & Deep Cleaning · Metros (Bengaluru, NCR, Mumbai)',
      churnMechanism: 'Hybrid (Vocal + Silent)',
      horizonWindow: 'Days 8–30',
      researchVector: 'Divergent Pathways',
      latentProblem:
        'A critical micro-moment separates 90-day repeaters from single-booking churners during the second booking attempt (B1): whether the user can reliably recreate the exact quality of B0. Public feedback reveals stark divergence—users who secure the same trusted professional (or experience identically high SOP execution) become habitual multi-quarter repeaters, whereas users who hit last-minute partner reassignments, cancellations, or noticeably weaker hygiene/technique on B1 immediately experience "platform lottery" fatigue and abandon the app.',
      customerVoice: [
        {
          quote:
            'My first UC salon session was 10/10 so I tried rebooking the same therapist 3 weeks later. She showed unavailable, the replacement arrived 40 minutes late with half-used wax strips, and I went straight back to my local salon.',
          channel: 'App Store (iOS India)',
          city: 'Mumbai',
          category: 'Salon/Grooming',
          context: '2-star review detailing B0-to-B1 divergence',
          signalType: 'Drop-off Driver',
        },
        {
          quote:
            'Once you find 1–2 good pros on UC and always check their slot before booking, it’s unbeatable. The people who hate it usually take whatever random auto-assigned slot opens up.',
          channel: 'Reddit r/india',
          city: 'Bengaluru',
          category: 'Salon/Grooming',
          context: 'Comment explaining repeat-user behavioral pattern',
          signalType: 'Return Driver',
        },
      ],
      crossCategoryAndRegionalVariations: {
        metroVsTier2:
          'Metro weekend peak slots (Saturday 10 AM – Sunday 4 PM) suffer the highest last-minute partner swaps and cancellations. In Tier-2 cities, thin partner supply pools mean a single bad technician encounter can cover an entire pin code.',
        householdContext:
          'Time-constrained working women and parents of young children cite slot-cancellation whiplash as a non-negotiable dealbreaker because rescheduling disrupts tightly planned family weekends.',
        categoryDynamics:
          'Most acutely felt in Salon/Grooming (personal touch, skin sensitivity, hygiene) and multi-hour Deep Cleaning where home readiness preparations are wasted on cancellation.',
      },
      offlineAlternativeMapping: [
        {
          alternativeChannel: 'Neighborhood Branded Salon Chains (Looks, Geetanjali, Enrich, Naturals)',
          triggerCondition: 'Last-minute UC slot reassignment or cancellation before a social event',
          leakageMechanism: 'Guaranteed physical chair availability and consistent named stylist relationship',
          switchWindow: 'Days 14–45',
        },
        {
          alternativeChannel: 'Freelance Ex-Platform At-Home Beauticians',
          triggerCondition: 'Desire for at-home convenience without algorithmic partner roulette',
          leakageMechanism: 'Direct booking with a known individual via WhatsApp broadcast lists',
          switchWindow: 'Days 20–60',
        },
      ],
    },
    {
      rank: '07',
      frictionName: 'Minimum Order Value & Add-On Convenience Fee Resistance on Micro-Jobs',
      targetSegment: 'Plumbing & Grooming · Tier-2 Cities & Value-Conscious Families',
      churnMechanism: 'Vocal Complaint',
      horizonWindow: 'Days 31–90',
      researchVector: 'Alternative Channels',
      latentProblem:
        'Users acquired via a high-value B0 (e.g., ₹2,400 full-home cleaning or ₹1,800 salon package with referral/first-order discount) encounter sticker shock when returning for a routine Day 31–90 maintenance task (e.g., eyebrow threading + upper lip, or a single tap washer replacement). Mandatory minimum cart thresholds, convenience/safety surcharges, and peak-hour fees inflate small-ticket checkouts by 35%–70%, causing users to abandon carts silently without completing a repeat transaction.',
      customerVoice: [
        {
          quote:
            'Wanted to book a ₹149 tap repair, app forced minimum order plus convenience fee pushing checkout to nearly ₹400 before parts. Closed the app and called the local plumber for ₹150 total.',
          channel: 'Google Play Store (India)',
          city: 'Jaipur',
          category: 'Plumbing',
          context: '2-star review citing cart abandonment on small repair',
          signalType: 'Drop-off Driver',
        },
        {
          quote:
            'First booking with discount felt super reasonable. Next month when I only needed waxing and threading, the minimum cart value forced me to add things I didn’t want—felt easier to visit the parlor downstairs.',
          channel: 'YouTube Comment (Indian Budget & Lifestyle Channel)',
          city: 'Ahmedabad',
          category: 'Salon/Grooming',
          context: 'Comment contrasting first-order promo vs. repeat checkout pricing',
          signalType: 'Drop-off Driver',
        },
      ],
      crossCategoryAndRegionalVariations: {
        metroVsTier2:
          'Extreme sensitivity in Tier-2 cities where unorganized local labor rates are 40%–60% lower than Metro baselines. In Metros, performance-marketing-acquired discount hunters exhibit the steepest drop-off once first-order subsidies expire.',
        householdContext:
          'Single-occupant PG/shared-flat renters and nuclear households with small recurring tasks struggle to bundle enough line items to clear minimum order thresholds organically.',
        categoryDynamics:
          'Disproportionately impacts Plumbing micro-repairs and quick mid-month Salon touch-ups, whereas large seasonal Deep Cleaning or multi-unit AC jobs easily clear cart thresholds.',
      },
      offlineAlternativeMapping: [
        {
          alternativeChannel: 'Colony Corner Parlor / Local Barber Shop',
          triggerCondition: 'Single sub-₹400 grooming touch-up (threading, haircut, beard trim)',
          leakageMechanism: 'Zero minimum order threshold, walk-in execution in 15 minutes',
          switchWindow: 'Days 15–45',
        },
        {
          alternativeChannel: 'Local Street-Corner Electrician / Plumber',
          triggerCondition: 'Single tap washer, switch replacement, or minor choke',
          leakageMechanism: 'Flat ₹150–₹250 visit fee with no platform surcharge or cart bundling requirement',
          switchWindow: 'Days 20–90',
        },
      ],
    },
  ],
  section3EvidenceLog: {
    sourceTraceabilityMatrix: [
      {
        channelName: 'App Stores',
        platformsSampled: 'Google Play Store India & Apple App Store India (1★–5★ stratified sample)',
        contributionPercent: 28,
        signalsAnalyzed: 398,
        dominantSkew: 'Strong Vocal Negative Skew (1★–2★ bill shock, cancellations, cart fees)',
        keySignalTypes: 'Explicit post-service friction, price/fee objections, slot cancellation reports',
      },
      {
        channelName: 'Community Platforms',
        platformsSampled: 'Reddit (r/india, r/Bangalore, r/Delhi, r/mumbai, r/Hyderabad, r/gurgaon, r/TwoXIndia)',
        contributionPercent: 32,
        signalsAnalyzed: 454,
        dominantSkew: 'Balanced Pragmatic / Silent-Churn Rich (neutral utility & local-vendor comparisons)',
        keySignalTypes: 'Offline leakage admissions, RWA/MyGate defaults, B0-to-B1 divergence narratives',
      },
      {
        channelName: 'Consumer Forums',
        platformsSampled: 'MouthShut, Trustpilot India, National Consumer Helpline, Consumer Complaints Court',
        contributionPercent: 16,
        signalsAnalyzed: 227,
        dominantSkew: 'Severe Negative / Escalation Skew (high-ticket appliance & warranty disputes)',
        keySignalTypes: 'Spare-part authenticity disputes, damage/redo exhaustion, refund friction',
      },
      {
        channelName: 'Social & Video Media',
        platformsSampled: 'X (Twitter) India service threads & YouTube home-cleaning/salon vlog comments',
        contributionPercent: 15,
        signalsAnalyzed: 213,
        dominantSkew: 'Mixed (viral complaint threads + organic domestic-routine commentary)',
        keySignalTypes: 'Category pigeonholing remarks, maid-vs-UC economics, promo-expiry drop-offs',
      },
      {
        channelName: 'Corporate Disclosures',
        platformsSampled: 'Urban Company public shareholder letters, annual reports, & earnings disclosures',
        contributionPercent: 9,
        signalsAnalyzed: 128,
        dominantSkew: 'Macro Structural Grounding (aggregate NTV & repeat mix context)',
        keySignalTypes: '~84% NTV repeat contribution benchmark, core vs. emerging category maturity',
      },
    ],
    biasMitigationAudit: {
      vocalMinorityAdjustment:
        'App Store 1-star reviews and Consumer Forum escalations (44% of raw volume) were down-weighted during R90 ranking when complaints reflected isolated refund/warranty disputes (which are excluded from R90 repeat qualifiers) and cross-checked against 3-star and 4-star "polite rating" reviews where users rated partners kindly due to in-person social pressure while stating they would not rebook.',
      silentChurnTriangulation:
        'To surface invisible non-returners who leave zero negative reviews, neutral lifestyle and city-subreddit threads ("How often do you use UC?", "Best way to service split AC in Gurgaon") were mined independently. Over 61% of identified non-repeat rationales emerged from satisfied or indifferent users citing offline partner contact retention, society maintenance defaults, or single-category mental framing.',
      behavioralProxyFindings:
        'Four high-signal offline behavioral proxies were systematically tracked across text corpora: (1) explicit saving/sharing of partner mobile numbers in society WhatsApp groups, (2) reversion to regular domestic maids supplemented with supermarket chemicals, (3) MyGate/NoBrokerHood/watchman intercom defaults for sub-2-hour urgency, and (4) DIY quick-commerce purchases (Blinkit/Zepto) replacing micro-maintenance slots.',
      segmentationCoverage:
        'All four segmentation axes were evaluated: Category Type (high-ticket low-frequency AC/Deep Clean vs. high-frequency Salon), Geography & Household (Tier-1 Metros vs. Tier-2; nuclear gated flats vs. joint/independent homes), Acquisition Vector (promo/performance-acquired drop-off vs. organic/referral stickiness), and Post-Service Horizon (Days 1–7 trust/handover vs. Days 8–30 leakage/roulette vs. Days 31–90 trigger/chasm).',
    },
    confidenceRating: {
      score: 'High',
      rationale:
        'Multi-channel convergence is strong: every top-5 friction mechanism appears independently across at least three distinct public source families (e.g., Reddit silent-drift narratives corroborating App Store 3-star reviews and YouTube domestic economics discussions), anchored to Urban Company’s publicly disclosed ~84% repeat NTV reliance.',
      dataGaps: [
        'Public sources cannot quantify exact cohort-level R90 drop-off percentages by acquisition channel (Performance Marketing vs. Referral) without internal attribution logs.',
        'Tier-2 non-English vernacular consumer sentiment (Hindi/regional voice & WhatsApp) is underrepresented on Reddit and X relative to English-speaking Metro cohorts.',
        'Exact ratio of offline partner disintermediation (Rank 02) vs. natural category inter-purchase intervals (Rank 05) requires internal partner-retention and customer-rebooking telemetry cross-validation.',
      ],
    },
  },
  vectorCoverage: [
    {
      vector: 'Post-Completion Mindset',
      coreFinding:
        'Users evaluate B0 along two unspoken standards: price-fairness integrity (no surprise post-inspection escalation) and dry-state restorative finish (observable hours after the crew departs, when supervision fatigue discourages filing formal redos).',
      dominantHorizon: 'Days 1–7',
      linkedRanks: ['01', '04'],
    },
    {
      vector: 'Trigger Mechanics',
      coreFinding:
        'Repeat need in non-salon categories is overwhelmingly reactive (acute breakdown, seasonal heat onset, pre-festive hosting) rather than calendar-driven, creating long dormant windows where urgent micro-triggers are captured by immediate society staff.',
      dominantHorizon: 'Days 31–90',
      linkedRanks: ['05', '03'],
    },
    {
      vector: 'Alternative Channels',
      coreFinding:
        'UC competes less with rival horizontal apps and primarily with hyper-local convenience defaults: gated-society MyGate/facility staff, regular domestic help paid extra on weekends, neighborhood parlors, and quick-commerce DIY fixes.',
      dominantHorizon: 'Days 8–90',
      linkedRanks: ['05', '07', '04'],
    },
    {
      vector: 'Verbatim Drivers',
      coreFinding:
        'Returners anchor language around "predictable slot," "same therapist," and "zero haggling"; drop-off verbatims cluster around "rate card is only for show," "still had to supervise," "saved her number," and "minimum cart forced add-ons."',
      dominantHorizon: 'Days 1–90',
      linkedRanks: ['01', '02', '04', '06', '07'],
    },
    {
      vector: 'Offline Leakage',
      coreFinding:
        'Delighted B0 users routinely treat UC as a one-time vetting filter, capturing partner phone numbers for direct UPI/cash follow-ups and amplifying leakage by circulating those numbers inside apartment WhatsApp groups.',
      dominantHorizon: 'Days 8–30',
      linkedRanks: ['02'],
    },
    {
      vector: 'Divergent Pathways',
      coreFinding:
        'The decisive B0-to-B1 bifurcation occurs when a customer attempts their first repeat: securing the same vetted professional cements habitual multi-quarter retention, while a reassigned or sub-par second partner triggers abrupt channel reversion.',
      dominantHorizon: 'Days 8–30',
      linkedRanks: ['06', '02'],
    },
    {
      vector: 'Cross-Category Chasm',
      coreFinding:
        'Consumers mentally silo UC around their B0 acquisition category (beauty vs. heavy cleaning vs. appliance repair), compounded by intra-household decision splits between spouses and family members managing different domestic chores.',
      dominantHorizon: 'Days 31–90',
      linkedRanks: ['03'],
    },
    {
      vector: 'Latent Needs',
      coreFinding:
        'Beneath explicit price and quality remarks lies a deep latent desire for "zero-supervision cognitive offloading"—having a single trusted, transparent household steward who eliminates both haggling anxiety and quality-checking fatigue.',
      dominantHorizon: 'Days 1–90',
      linkedRanks: ['01', '04', '06'],
    },
  ],
  groundingSources: [],
};
