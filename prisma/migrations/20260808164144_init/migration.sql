-- CreateEnum
CREATE TYPE "Capability" AS ENUM ('PAYIN', 'PAYOUT', 'BOTH');

-- CreateEnum
CREATE TYPE "ProviderKind" AS ENUM ('BANK', 'PSP', 'MOBILE_MONEY', 'CARD', 'CRYPTO', 'OTHER');

-- CreateTable
CREATE TABLE "countries" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "countries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "currencies" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "currencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "providers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "ProviderKind" NOT NULL DEFAULT 'BANK',

    CONSTRAINT "providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rails" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "rails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account_types" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "account_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_accounts" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "accountName" TEXT,
    "providerId" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "currencyId" TEXT NOT NULL,
    "railId" TEXT NOT NULL,
    "accountTypeId" TEXT NOT NULL,
    "capability" "Capability" NOT NULL DEFAULT 'BOTH',
    "funded" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "disabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "countries_code_key" ON "countries"("code");

-- CreateIndex
CREATE UNIQUE INDEX "countries_name_key" ON "countries"("name");

-- CreateIndex
CREATE UNIQUE INDEX "currencies_code_key" ON "currencies"("code");

-- CreateIndex
CREATE UNIQUE INDEX "providers_name_key" ON "providers"("name");

-- CreateIndex
CREATE UNIQUE INDEX "rails_name_key" ON "rails"("name");

-- CreateIndex
CREATE UNIQUE INDEX "account_types_name_key" ON "account_types"("name");

-- CreateIndex
CREATE INDEX "test_accounts_countryId_idx" ON "test_accounts"("countryId");

-- CreateIndex
CREATE INDEX "test_accounts_currencyId_idx" ON "test_accounts"("currencyId");

-- CreateIndex
CREATE INDEX "test_accounts_providerId_idx" ON "test_accounts"("providerId");

-- CreateIndex
CREATE INDEX "test_accounts_railId_idx" ON "test_accounts"("railId");

-- CreateIndex
CREATE INDEX "test_accounts_accountTypeId_idx" ON "test_accounts"("accountTypeId");

-- CreateIndex
CREATE INDEX "test_accounts_disabled_idx" ON "test_accounts"("disabled");

-- AddForeignKey
ALTER TABLE "test_accounts" ADD CONSTRAINT "test_accounts_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_accounts" ADD CONSTRAINT "test_accounts_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "countries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_accounts" ADD CONSTRAINT "test_accounts_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "currencies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_accounts" ADD CONSTRAINT "test_accounts_railId_fkey" FOREIGN KEY ("railId") REFERENCES "rails"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_accounts" ADD CONSTRAINT "test_accounts_accountTypeId_fkey" FOREIGN KEY ("accountTypeId") REFERENCES "account_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
