import Link from "next/link";
import { Heart } from "lucide-react";
import { AuctionCard } from "@/components/AuctionCard";
import { DEMO_AUCTIONS } from "@/lib/auction/demo-data";

export default function WatchlistPage() {
  const watchedDemo = DEMO_AUCTIONS.slice(0, 2);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-2.5">
        <Heart className="h-5 w-5 text-amber-700" aria-hidden="true" />
        <h1 className="text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">
          Watchlist (Placeholder)
        </h1>
      </div>
      <p className="mt-1.5 text-sm text-stone-600">
        Track ending-soon lots and receive outbid or closing alerts. Authentication and persistent
        watchlists arrive in Phase 2/3.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {watchedDemo.map((auction) => (
          <AuctionCard key={auction.id} auction={auction} />
        ))}
      </div>

      <div className="mt-8">
        <Link
          href="/auctions"
          className="text-sm font-medium text-amber-800 hover:text-amber-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Browse more auctions to watch
        </Link>
      </div>
    </div>
  );
}
