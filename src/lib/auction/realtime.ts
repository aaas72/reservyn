/**
 * WebSocket & Redis-ready realtime bidding bus abstraction.
 * In Phase 1 local demos, InMemoryAuctionBus runs with zero Redis dependency.
 * In Phase 2, a Redis Pub/Sub + WebSocket adapter implements AuctionRealtimeBus.
 */

export interface BidUpdateEvent {
  auctionId: string;
  currentPrice: number;
  bidCount: number;
  endsAt: string;
  bidderLabel: string;
  timestamp: string;
}

export type BidUpdateListener = (event: BidUpdateEvent) => void;

export interface AuctionRealtimeBus {
  publishBidUpdate(event: BidUpdateEvent): Promise<void>;
  subscribeAuction(auctionId: string, listener: BidUpdateListener): () => void;
}

class InMemoryAuctionBus implements AuctionRealtimeBus {
  private listeners = new Map<string, Set<BidUpdateListener>>();

  async publishBidUpdate(event: BidUpdateEvent): Promise<void> {
    const subs = this.listeners.get(event.auctionId);
    if (!subs) return;
    for (const listener of subs) {
      listener(event);
    }
  }

  subscribeAuction(auctionId: string, listener: BidUpdateListener): () => void {
    const existing = this.listeners.get(auctionId) ?? new Set<BidUpdateListener>();
    existing.add(listener);
    this.listeners.set(auctionId, existing);

    return () => {
      const current = this.listeners.get(auctionId);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) {
        this.listeners.delete(auctionId);
      }
    };
  }
}

export const auctionRealtimeBus: AuctionRealtimeBus = new InMemoryAuctionBus();
