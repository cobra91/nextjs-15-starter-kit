// /config/github-sponsors.ts
// GitHub Sponsors configuration for SaaS applications
// NOTE: Replace github_tier_id values with your actual GitHub Sponsor tier IDs
export const GITHUB_SPONSORS_CONFIG = {
  username: process.env.NEXT_PUBLIC_GITHUB_SPONSOR_USERNAME,
  baseUrl: 'https://github.com/sponsors',
  tiers: {
    basic: {
      monthly_price: 5,
      github_tier_id: 'YOUR_BASIC_TIER_ID', // Replace with actual tier ID
    },
    pro: {
      monthly_price: 10,
      github_tier_id: 'YOUR_PRO_TIER_ID', // Replace with actual tier ID
    },
  },
} as const;

export function getGitHubSponsorsUrl(planType?: keyof typeof GITHUB_SPONSORS_CONFIG.tiers, directCheckout: boolean = true): string {
  const { username, baseUrl, tiers } = GITHUB_SPONSORS_CONFIG;

  if (planType && tiers[planType]) {
    const tier = tiers[planType];

    if (directCheckout) {
      // Direct checkout for faster sponsorship
      return `${baseUrl}/${username}/sponsorships?sponsor=${username}&tier_id=${tier.github_tier_id}`;
    } else {
      // Sponsor page with more information
      return `${baseUrl}/${username}?tier_id=${tier.github_tier_id}`;
    }
  }

  return `${baseUrl}/${username}`; // General page
}
