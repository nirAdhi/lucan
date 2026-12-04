-- CreateTable
CREATE TABLE "analytics_hits" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "kind" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "referrer" TEXT,
    "source" TEXT,
    "medium" TEXT,
    "campaign" TEXT,
    "device" TEXT NOT NULL,
    "visitor" TEXT NOT NULL,
    "detail" TEXT,

    CONSTRAINT "analytics_hits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "analytics_hits_createdAt_idx" ON "analytics_hits"("createdAt");

-- CreateIndex
CREATE INDEX "analytics_hits_kind_createdAt_idx" ON "analytics_hits"("kind", "createdAt");
