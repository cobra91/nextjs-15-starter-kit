// Centralized SEO configuration for URL normalization and canonicalization
// This file defines which tracking query parameters should be stripped by middleware
// All comments and user-facing text must be in English.

export const TRACKING_QUERY_PARAMS: readonly string[] = [
  // Google / UTM
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'gclid',
  'gbraid',
  'wbraid',
  // Facebook / Microsoft / Others
  'fbclid',
  'msclkid',
  // Generic referrals
  'ref',
] as const;

export function isTrackingParam(paramName: string): boolean {
  return TRACKING_QUERY_PARAMS.includes(paramName);
}
