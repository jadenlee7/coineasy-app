-- Off-chain Knowledge Farm progress and optional Ink gasless intent log.
-- Knowledge XP and Seeds remain non-purchasable, non-transferable, and
-- non-redeemable. Ink rows never store private keys or signed payloads.

CREATE TABLE "KnowledgeFarmState" (
  "userId" TEXT NOT NULL,
  "state" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "KnowledgeFarmState_pkey" PRIMARY KEY ("userId")
);

CREATE TYPE "InkGaslessIntentKind" AS ENUM ('CHECK_IN', 'SOULBOUND_BADGE');

CREATE TABLE "InkGaslessIntent" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "kind" "InkGaslessIntentKind" NOT NULL,
  "status" VARCHAR(64) NOT NULL,
  "payload" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "InkGaslessIntent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "InkGaslessIntent_userId_createdAt_idx"
  ON "InkGaslessIntent"("userId", "createdAt");

ALTER TABLE "KnowledgeFarmState"
  ADD CONSTRAINT "KnowledgeFarmState_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "InkGaslessIntent"
  ADD CONSTRAINT "InkGaslessIntent_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
