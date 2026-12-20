/** Outreach / attribution query parsing for PostHog. */

export type AttributionParams = {
  ref?: string;
  utm_source?: string;
  utm_campaign?: string;
};

/** Person slug: lowercase letters, digits, dashes; 2–60 chars. */
export function isPersonSlug(value: string): boolean {
  return /^[a-z0-9-]{2,60}$/.test(value);
}

export function parseAttributionParams(search: string): AttributionParams {
  const raw = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  const out: AttributionParams = {};
  const ref = params.get('ref')?.trim();
  const utmSource = params.get('utm_source')?.trim();
  const utmCampaign = params.get('utm_campaign')?.trim();
  if (ref) out.ref = ref;
  if (utmSource) out.utm_source = utmSource;
  if (utmCampaign) out.utm_campaign = utmCampaign;
  return out;
}

/** Minimal PostHog surface used for attribution (easy to mock in tests). */
export type AttributionClient = {
  register: (props: Record<string, string>) => void;
  identify: (id: string) => void;
  people: {
    set_once: (props: Record<string, string>) => void;
    set: (props: Record<string, string>) => void;
  };
};

/**
 * Apply ?ref= / utm_* to the session and person profile.
 * Does not mutate the URL.
 */
export function applyAttribution(
  client: AttributionClient,
  search: string
): AttributionParams {
  const attribution = parseAttributionParams(search);
  const superProps: Record<string, string> = {};
  if (attribution.ref) superProps.ref = attribution.ref;
  if (attribution.utm_source) superProps.utm_source = attribution.utm_source;
  if (attribution.utm_campaign) superProps.utm_campaign = attribution.utm_campaign;

  if (Object.keys(superProps).length > 0) {
    client.register(superProps);
  }

  if (attribution.ref) {
    client.people.set_once({ initial_ref: attribution.ref });
    client.people.set({ last_ref: attribution.ref });
    if (isPersonSlug(attribution.ref)) {
      client.identify(attribution.ref);
    }
  }

  return attribution;
}
