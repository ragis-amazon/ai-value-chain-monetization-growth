/**
 * Named product analytics events. No-ops until PostHog is initialized.
 */

export type CaptureFn = (event: string, properties?: Record<string, unknown>) => void;

let captureImpl: CaptureFn | null = null;

/** Used by the provider after init, and by tests. */
export function setAnalyticsCapture(fn: CaptureFn | null) {
  captureImpl = fn;
}

function capture(event: string, properties?: Record<string, unknown>) {
  captureImpl?.(event, properties);
}

export type LinkEventProps = {
  row: string;
  company: string;
  href: string;
};

export function trackPrdOpened(props: LinkEventProps) {
  capture('prd_opened', props);
}

export function trackDemoOpened(props: LinkEventProps) {
  capture('demo_opened', props);
}

export function trackValueChainOpened(props?: { href?: string }) {
  capture('value_chain_opened', props ?? { href: '/value-chain' });
}

export function trackMonetiMessageSent(company: string) {
  capture('moneti_message_sent', { company });
}
