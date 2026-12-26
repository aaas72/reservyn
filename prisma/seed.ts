import { PrismaClient, AuctionStatus, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Reservyn demo database...");

  // Synthetic demo users (never use real personal data)
  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.reservyn.in" },
    update: {},
    create: {
      name: "Reservyn Moderator",
      email: "admin@demo.reservyn.in",
      city: "Bengaluru",
      role: UserRole.ADMIN,
      isVerified: true,
    },
  });

  const sellerAarav = await prisma.user.upsert({
    where: { email: "aarav.seller@demo.reservyn.in" },
    update: {},
    create: {
      name: "Aarav Studio Collectibles",
      email: "aarav.seller@demo.reservyn.in",
      city: "Mumbai",
      role: UserRole.SELLER,
      isVerified: true,
    },
  });

  const sellerMeera = await prisma.user.upsert({
    where: { email: "meera.crafts@demo.reservyn.in" },
    update: {},
    create: {
      name: "Meera Heritage Looms",
      email: "meera.crafts@demo.reservyn.in",
      city: "Varanasi",
      role: UserRole.SELLER,
      isVerified: true,
    },
  });

  const buyerRohan = await prisma.user.upsert({
    where: { email: "rohan.buyer@demo.reservyn.in" },
    update: {},
    create: {
      name: "Rohan K.",
      email: "rohan.buyer@demo.reservyn.in",
      city: "Delhi",
      role: UserRole.BUYER,
      isVerified: true,
    },
  });

  const buyerAnanya = await prisma.user.upsert({
    where: { email: "ananya.buyer@demo.reservyn.in" },
    update: {},
    create: {
      name: "Ananya S.",
      email: "ananya.buyer@demo.reservyn.in",
      city: "Pune",
      role: UserRole.BUYER,
      isVerified: true,
    },
  });

  const categoriesData = [
    {
      slug: "sneakers",
      name: "Sneakers",
      description: "Deadstock and authenticated pre-owned streetwear footwear.",
    },
    {
      slug: "watches",
      name: "Watches",
      description: "Mechanical, automatic, and vintage horology pieces.",
    },
    {
      slug: "cameras",
      name: "Cameras",
      description: "Mirrorless bodies, rangefinders, and prime lenses.",
    },
    {
      slug: "gaming-consoles",
      name: "Gaming Consoles",
      description: "Current-gen consoles, handhelds, and retro hardware.",
    },
    {
      slug: "ethnic-wear",
      name: "Ethnic Wear",
      description: "Handloom sarees, bridal couture, and artisan textiles.",
    },
    {
      slug: "furniture",
      name: "Furniture",
      description: "Restored teakwood pieces and mid-century home decor.",
    },
    {
      slug: "collectible-cards",
      name: "Collectible Cards",
      description: "Graded TCG slabs, sports cards, and memorabilia.",
    },
    {
      slug: "surplus-inventory",
      name: "Surplus Inventory",
      description: "Open-box electronics and verified business surplus lots.",
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categories[cat.slug] = record.id;
  }

  const now = Date.now();
  const hoursFromNow = (h: number) => new Date(now + h * 60 * 60 * 1000);

  const demoLots = [
    {
      slug: "air-jordan-1-lost-and-found-uk9",
      title: "Air Jordan 1 Retro High OG 'Lost & Found' - UK 9",
      description:
        "Deadstock pair with original distressed box, receipt sleeve, and extra laces. Stored in climate-controlled sneaker crate.",
      condition: "Deadstock (New with Box)",
      city: "Mumbai",
      categorySlug: "sneakers",
      sellerId: sellerAarav.id,
      startingPrice: 18000,
      reservePrice: 24000,
      currentPrice: 25500,
      currentMaxBid: 27000,
      bidCount: 7,
      endsAt: hoursFromNow(3),
      status: AuctionStatus.ACTIVE,
    },
    {
      slug: "seiko-prospex-alpinist-spb121j1",
      title: "Seiko Prospex Alpinist SPB121J1 Automatic",
      description:
        "Japanese domestic model with emerald sunburst dial, 6R35 movement, original leather strap, and complete box/papers.",
      condition: "Mint (9.5/10)",
      city: "Bengaluru",
      categorySlug: "watches",
      sellerId: sellerAarav.id,
      startingPrice: 32000,
      reservePrice: 40000,
      currentPrice: 41000,
      currentMaxBid: 43000,
      bidCount: 5,
      endsAt: hoursFromNow(6),
      status: AuctionStatus.ACTIVE,
    },
    {
      slug: "fujifilm-x100v-black-2400-shutter",
      title: "Fujifilm X100V Digital Camera - Black (2,400 Shutter)",
      description:
        "Clean sensor and viewfinder, includes Haoge square hood, 2 original NP-W126S batteries, and leather half-case.",
      condition: "Lightly Used",
      city: "Delhi",
      categorySlug: "cameras",
      sellerId: sellerAarav.id,
      startingPrice: 75000,
      reservePrice: 95000,
      currentPrice: 92000,
      currentMaxBid: 92000,
      bidCount: 6,
      endsAt: hoursFromNow(14),
      status: AuctionStatus.ACTIVE,
    },
    {
      slug: "ps5-disc-edition-dualsense-edge",
      title: "Sony PlayStation 5 Disc Edition + DualSense Edge",
      description:
        "Indian retail unit with original box, DualSense Edge pro controller, and vertical stand. Zero drift or thermal issues.",
      condition: "Excellent",
      city: "Hyderabad",
      categorySlug: "gaming-consoles",
      sellerId: sellerAarav.id,
      startingPrice: 28000,
      reservePrice: null,
      currentPrice: 36500,
      currentMaxBid: 38000,
      bidCount: 9,
      endsAt: hoursFromNow(2),
      status: AuctionStatus.ACTIVE,
    },
    {
      slug: "banarasi-katan-silk-saree-zari",
      title: "Handwoven Banarasi Katan Silk Saree - Pure Zari",
      description:
        "Single-weaver Katan silk saree with kadwa floral jaal motif and Silk Mark tag. Unworn heirloom piece.",
      condition: "New (Unworn)",
      city: "Varanasi",
      categorySlug: "ethnic-wear",
      sellerId: sellerMeera.id,
      startingPrice: 15000,
      reservePrice: 22000,
      currentPrice: 23500,
      currentMaxBid: 24000,
      bidCount: 4,
      endsAt: hoursFromNow(20),
      status: AuctionStatus.ACTIVE,
    },
    {
      slug: "mid-century-teakwood-writing-desk",
      title: "Restored Mid-Century Burma Teakwood Writing Desk",
      description:
        "1970s solid Burma teak writing desk with brass pulls and three dovetail drawers. Hand-rubbed matte beeswax finish.",
      condition: "Restored Vintage",
      city: "Pune",
      categorySlug: "furniture",
      sellerId: sellerMeera.id,
      startingPrice: 14000,
      reservePrice: 18000,
      currentPrice: 19000,
      currentMaxBid: 20000,
      bidCount: 3,
      endsAt: hoursFromNow(36),
      status: AuctionStatus.ACTIVE,
    },
    {
      slug: "pokemon-base-set-charizard-psa-7",
      title: "1999 Pokemon Base Set Charizard Holo #4 - PSA 7",
      description:
        "Authentic PSA 7 Near Mint slab. Clean holo surface with minimal edge silvering. Shipped in graded card sleeve.",
      condition: "PSA 7 Graded",
      city: "Chennai",
      categorySlug: "collectible-cards",
      sellerId: sellerAarav.id,
      startingPrice: 20000,
      reservePrice: 26000,
      currentPrice: 28000,
      currentMaxBid: 30000,
      bidCount: 8,
      endsAt: hoursFromNow(9),
      status: AuctionStatus.ACTIVE,
    },
    {
      slug: "surplus-logitech-mx-master-3s-lot-5",
      title: "Open-Box Logitech MX Master 3S Lot (5 Units)",
      description:
        "Corporate IT surplus lot of 5 open-box Logitech MX Master 3S mice (Graphite) with Logi Bolt receivers and cables.",
      condition: "Open-Box Surplus",
      city: "Gurugram",
      categorySlug: "surplus-inventory",
      sellerId: sellerAarav.id,
      startingPrice: 18000,
      reservePrice: 25000,
      currentPrice: 26000,
      currentMaxBid: 26500,
      bidCount: 5,
      endsAt: hoursFromNow(28),
      status: AuctionStatus.ACTIVE,
    },
  ];

  for (const lot of demoLots) {
    const categoryId = categories[lot.categorySlug];
    if (!categoryId) continue;

    const auction = await prisma.auction.upsert({
      where: { slug: lot.slug },
      update: {},
      create: {
        slug: lot.slug,
        title: lot.title,
        description: lot.description,
        condition: lot.condition,
        city: lot.city,
        status: lot.status,
        startingPrice: lot.startingPrice,
        reservePrice: lot.reservePrice,
        currentPrice: lot.currentPrice,
        currentMaxBid: lot.currentMaxBid,
        bidCount: lot.bidCount,
        endsAt: lot.endsAt,
        categoryId,
        sellerId: lot.sellerId,
      },
    });

    const existingBids = await prisma.bid.count({ where: { auctionId: auction.id } });
    if (existingBids === 0) {
      await prisma.bid.createMany({
        data: [
          {
            auctionId: auction.id,
            bidderId: buyerRohan.id,
            amount: lot.startingPrice,
            maxProxyAmount: lot.startingPrice + 1000,
            isProxyAutoBid: false,
          },
          {
            auctionId: auction.id,
            bidderId: buyerAnanya.id,
            amount: lot.currentPrice,
            maxProxyAmount: lot.currentMaxBid,
            isProxyAutoBid: false,
          },
        ],
      });
    }
  }

  await prisma.auditLog.create({
    data: {
      action: "SEED_COMPLETED",
      entityType: "System",
      entityId: "seed-v1",
      actorId: admin.id,
      metadata: { lotsSeeded: demoLots.length },
    },
  });

  console.log(`Seeded ${demoLots.length} demo auctions across 8 categories.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
