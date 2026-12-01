import type { ClaimItem } from './types';

/** Claims / proof checklist seeded from each creative pack §6 */
export const claims: ClaimItem[] = [
  // GSD
  {
    id: 'gsd-c1',
    brandId: 'grand-strand-digital',
    claim: 'Quantified case-study results (traffic %, “287% organic,” “200%+”)',
    why: 'Confirm which names and numbers are real and cleared for paid use.',
    cleared: false,
  },
  {
    id: 'gsd-c2',
    brandId: 'grand-strand-digital',
    claim: 'Client names (Coastal Realty, Ocean Eats, etc.)',
    why: 'May be exemplars vs live references — verify testimonial rights.',
    cleared: false,
  },
  {
    id: 'gsd-c3',
    brandId: 'grand-strand-digital',
    claim: 'Packages from $3,500 / $9,500 / $19,500',
    why: 'Confirm still accurate; contact form bands start at Under $5K.',
    cleared: false,
  },
  {
    id: 'gsd-c4',
    brandId: 'grand-strand-digital',
    claim: 'HIPAA-aware healthcare language',
    why: 'Keep ad claims conservative; no clinical or compliance guarantees.',
    cleared: false,
  },
  {
    id: 'gsd-c5',
    brandId: 'grand-strand-digital',
    claim: 'Delivery timelines (chatbots 2–3 weeks; automation 6–10 weeks)',
    why: 'Confirm delivery still matches before promising in copy.',
    cleared: false,
  },
  {
    id: 'gsd-c6',
    brandId: 'grand-strand-digital',
    claim: 'Tracking stack (GA4 / Meta Pixel / conversions)',
    why: 'Not on-site yet — launch paid creatives only after measurement is ready.',
    cleared: false,
  },

  // Capitol
  {
    id: 'cc-c1',
    brandId: 'capitol-codesign',
    claim: '“30+ years” experience',
    why: 'Sibling brand copy has used “20+.” Pick one number before ads amplify it.',
    cleared: false,
  },
  {
    id: 'cc-c2',
    brandId: 'capitol-codesign',
    claim: 'Case studies / testimonials',
    why: 'Site currently lacks real proof; do not invent results or client names.',
    cleared: false,
  },
  {
    id: 'cc-c3',
    brandId: 'capitol-codesign',
    claim: '“Transparent pricing tiers”',
    why: 'Older campaign drafts reference tiers not shown on the live homepage.',
    cleared: false,
  },
  {
    id: 'cc-c4',
    brandId: 'capitol-codesign',
    claim: 'Same-day local response',
    why: 'Keep only if ops can honor it; otherwise soften to local principal access.',
    cleared: false,
  },
  {
    id: 'cc-c5',
    brandId: 'capitol-codesign',
    claim: 'Privilege / on-prem / “no public APIs” (legal vertical)',
    why: 'Stronger language lives on product repo; only use if live LP matches. Prefer “practical / secure workflows.”',
    cleared: false,
  },
  {
    id: 'cc-c6',
    brandId: 'capitol-codesign',
    claim: 'Canonical email & phone',
    why: 'Live agency: agency@capitolcodesign.com · 916-616-8102. Ads must match live surface.',
    cleared: false,
  },
  {
    id: 'cc-c7',
    brandId: 'capitol-codesign',
    claim: 'Analytics & conversion tags',
    why: 'Not installed; UTMs alone won’t prove performance.',
    cleared: false,
  },

  // WPB
  {
    id: 'wpb-c1',
    brandId: 'web-palm-beaches',
    claim: '“20+ years” / “100+ projects”',
    why: 'Brand proof — confirm for paid use.',
    cleared: false,
  },
  {
    id: 'wpb-c2',
    brandId: 'web-palm-beaches',
    claim: '“38% conversion lift” (real estate case)',
    why: 'Quantified case study — clearance + creative rights.',
    cleared: false,
  },
  {
    id: 'wpb-c3',
    brandId: 'web-palm-beaches',
    claim: '“15+ hours/week” recovered',
    why: 'Outcome claim — verify methodology before paid.',
    cleared: false,
  },
  {
    id: 'wpb-c4',
    brandId: 'web-palm-beaches',
    claim: 'Anonymous / “Satisfied Client” testimonials',
    why: 'Too generic for ads; prefer named, approved quotes.',
    cleared: false,
  },
  {
    id: 'wpb-c5',
    brandId: 'web-palm-beaches',
    claim: 'HIPAA / Florida Bar Rule 2.515 framing',
    why: 'Keep healthcare & legal ad copy conservative.',
    cleared: false,
  },
  {
    id: 'wpb-c6',
    brandId: 'web-palm-beaches',
    claim: 'Training prices $1,500 / $3,500 / $8,500 & site packages from $3K',
    why: 'Confirm still current on training/pricing pages before offer ads.',
    cleared: false,
  },
  {
    id: 'wpb-c7',
    brandId: 'web-palm-beaches',
    claim: 'Tracking stack + phone call tracking',
    why: 'No GA4/Meta on live site; confirm 561-291-9001 forwarding before click-to-call spend.',
    cleared: false,
  },

  // TPB
  {
    id: 'tpb-c1',
    brandId: 'tech-palm-beaches',
    claim: 'Marketplace starting prices ($499–$3,500 band)',
    why: 'Brief flags placeholders; use “from $X” only after re-review or drop numbers.',
    cleared: false,
  },
  {
    id: 'tpb-c2',
    brandId: 'tech-palm-beaches',
    claim: 'Audit “credited toward a build”',
    why: 'Confirm current commercial policy.',
    cleared: false,
  },
  {
    id: 'tpb-c3',
    brandId: 'tech-palm-beaches',
    claim: 'Terminal demo metrics / time saved',
    why: 'Examples only per AGENTS.md — not guaranteed ROI.',
    cleared: false,
  },
  {
    id: 'tpb-c4',
    brandId: 'tech-palm-beaches',
    claim: '“30 years in technology and the legal field”',
    why: 'Keep; never imply Gregg is an attorney or that TPB gives legal advice.',
    cleared: false,
  },
  {
    id: 'tpb-c5',
    brandId: 'tech-palm-beaches',
    claim: 'Law-firm / regulated outcomes',
    why: 'Process and guardrails only; no compliance guarantees.',
    cleared: false,
  },
  {
    id: 'tpb-c6',
    brandId: 'tech-palm-beaches',
    claim: 'Client-owned code in GitHub',
    why: 'Confirm wording matches current MSA/SOW.',
    cleared: false,
  },
  {
    id: 'tpb-c7',
    brandId: 'tech-palm-beaches',
    claim: 'No phone / no booking URL / no Stripe Buy now',
    why: 'Ads must drive to contact form or email until those exist; no Purchase CTAs.',
    cleared: false,
  },
  {
    id: 'tpb-c8',
    brandId: 'tech-palm-beaches',
    claim: 'Analytics / pixels',
    why: 'None on live HTML — paid spend should wait on tracking.',
    cleared: false,
  },
];

export function claimsForBrand(brandId: string): ClaimItem[] {
  return claims.filter((c) => c.brandId === brandId);
}
