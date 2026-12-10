-- CreateTable
CREATE TABLE "enquiries" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "reason" TEXT NOT NULL,
    "treatment" TEXT,
    "dentist" TEXT,
    "preferredDate" TEXT,
    "preferredTime" TEXT,
    "isNewPatient" BOOLEAN NOT NULL DEFAULT false,
    "message" TEXT,
    "answers" JSONB,
    "source" TEXT NOT NULL DEFAULT 'booking-form',
    "page" TEXT,
    "marketingConsent" BOOLEAN NOT NULL DEFAULT false,
    "attribution" JSONB,
    "status" TEXT NOT NULL DEFAULT 'new',

    CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "enquiries_createdAt_idx" ON "enquiries"("createdAt");

-- CreateIndex
CREATE INDEX "enquiries_status_createdAt_idx" ON "enquiries"("status", "createdAt");
