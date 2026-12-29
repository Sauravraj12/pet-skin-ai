export type ProductClickEvent = {
  memberId?: string | null;
  screeningSessionId?: string | null;
  productId: string;
  timestamp: string;
  source: string;
  userAgent?: string | null;
  referrer?: string | null;
};

declare global {
  var fallbackProductClicks: ProductClickEvent[] | undefined;
}

export function recordFallbackProductClick(event: Omit<ProductClickEvent, "timestamp">): ProductClickEvent {
  if (!globalThis.fallbackProductClicks) {
    globalThis.fallbackProductClicks = [];
  }

  const recorded = {
    ...event,
    timestamp: new Date().toISOString(),
  };
  globalThis.fallbackProductClicks.push(recorded);
  globalThis.fallbackProductClicks = globalThis.fallbackProductClicks.slice(-5000);
  return recorded;
}

export function getFallbackProductClickCount(): number {
  return globalThis.fallbackProductClicks?.length || 0;
}
