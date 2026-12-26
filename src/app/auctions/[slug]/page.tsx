import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MapPin, ShieldCheck, Tag } from "lucide-react";
import { BidPanel } from "@/components/BidPanel";
import { DEMO_AUCTIONS, getAuctionBySlug } from "@/lib/auction/demo-data";
import { formatINR } from "@/lib/auction/engine";

interface AuctionDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return DEMO_AUCTIONS.map((lot) => ({ slug: lot.slug }));
}

export default async function AuctionDetailPage({ params }: AuctionDetailPageProps) {
  const { slug } = await params;
  const auction = getAuctionBySlug(slug);

  if (!auction) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/auctions"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to all auctions
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left: Lot Summary & Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 font-medium text-stone-700">
                <Tag className="h-3 w-3" aria-hidden="true" />
                {auction.category}
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-800"
                aria-label={`Countdown placeholder: ${auction.endsInHours} hours remaining`}
              >
                <Clock className="h-3 w-3" aria-hidden="true" />
                Ends in {auction.endsInHours}h 00m (Countdown Placeholder)
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl">
              {auction.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Ships from {auction.city}
              </span>
              <span>Condition: {auction.condition}</span>
              <span>Starting price: {formatINR(auction.startingPrice)}</span>
            </div>

            {/* Visual placeholder for lot photography */}
            <div className="mt-6 flex h-56 items-center justify-center rounded-lg border border-dashed border-stone-300 bg-stone-50 text-xs text-stone-500">
              Lot Media Gallery Placeholder ({auction.category})
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-semibold text-stone-900">Item Description</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{auction.description}</p>
            </div>

            <div className="mt-6 border-t border-stone-100 pt-4 text-xs text-stone-600">
              <div className="flex items-center justify-between">
                <span>
                  Seller: <strong className="text-stone-900">{auction.sellerName}</strong>
                </span>
                {auction.sellerVerified && (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified Seller
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Interactive Bidding Panel & History */}
        <div className="lg:col-span-5">
          <BidPanel
            initialCurrentPrice={auction.currentPrice}
            initialMaxBid={auction.currentMaxBid}
            reservePrice={auction.reservePrice}
            initialBidCount={auction.bidCount}
            initialBids={auction.bids}
          />
        </div>
      </div>
    </div>
  );
}
