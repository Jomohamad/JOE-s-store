CREATE TABLE "StoreSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "storeName" TEXT NOT NULL DEFAULT 'JOE''s Store',
    "description" TEXT NOT NULL DEFAULT 'Instant game credits, currency, and digital top-ups built for gamers.',
    "supportEmail" TEXT NOT NULL DEFAULT 'support@example.com',
    "heroBadge" TEXT NOT NULL DEFAULT 'THE NEXT LEVEL STARTS HERE',
    "heroTitle" TEXT NOT NULL DEFAULT 'Power up',
    "heroHighlight" TEXT NOT NULL DEFAULT 'your game.',
    "heroDescription" TEXT NOT NULL DEFAULT 'Instant game credits, currency, and digital top-ups built for gamers who play to win.',
    "heroImage" TEXT NOT NULL DEFAULT 'photo-1542751371-adc38448a05e',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StoreSettings_pkey" PRIMARY KEY ("id")
);

-- Site content is edited only by the trusted server-side Prisma connection.
-- Keep the public Data API from reading or changing application tables.
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "VerificationToken" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Game" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WishlistItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Coupon" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Testimonial" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PaymentEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StoreSettings" ENABLE ROW LEVEL SECURITY;

