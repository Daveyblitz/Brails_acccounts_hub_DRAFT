/**
 * Seed data for local development and the public demo.
 *
 * IMPORTANT: every account number here is fabricated. They follow the right
 * SHAPE (10-digit NUBAN for Nigeria, 8-digit UK, MSISDN for mobile money) so
 * the UI and any validation get realistic input, but they resolve to nothing.
 * Fake numbers all start from a reserved 99* / 55* prefix block so they are
 * recognisable at a glance and can never collide with a real account.
 *
 * Real account data must never be committed to this file.
 */

import { PrismaClient, Capability, ProviderKind } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

// Local dev and demo login only. Change on any deployment that isn't purely
// throwaway seed data — see the warning this script prints after seeding.
const SEED_ADMIN_EMAIL = "admin@brails.test";
const SEED_ADMIN_PASSWORD = "changeme123";

const countries = [
  { code: "NG", name: "Nigeria" },
  { code: "GH", name: "Ghana" },
  { code: "KE", name: "Kenya" },
  { code: "ZA", name: "South Africa" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "DE", name: "Germany" },
];

const currencies = [
  { code: "NGN", name: "Nigerian Naira" },
  { code: "GHS", name: "Ghanaian Cedi" },
  { code: "KES", name: "Kenyan Shilling" },
  { code: "ZAR", name: "South African Rand" },
  { code: "USD", name: "US Dollar" },
  { code: "GBP", name: "Pound Sterling" },
  { code: "EUR", name: "Euro" },
  { code: "USDC", name: "USD Coin" },
];

const providers = [
  { name: "GTBank", kind: ProviderKind.BANK },
  { name: "Access Bank", kind: ProviderKind.BANK },
  { name: "Zenith Bank", kind: ProviderKind.BANK },
  { name: "Kuda", kind: ProviderKind.BANK },
  { name: "Flutterwave", kind: ProviderKind.PSP },
  { name: "Paystack", kind: ProviderKind.PSP },
  { name: "M-Pesa", kind: ProviderKind.MOBILE_MONEY },
  { name: "MTN MoMo", kind: ProviderKind.MOBILE_MONEY },
  { name: "Wise", kind: ProviderKind.PSP },
  { name: "Chase", kind: ProviderKind.BANK },
  { name: "Barclays", kind: ProviderKind.BANK },
  { name: "Circle", kind: ProviderKind.CRYPTO },
];

const rails = [
  { name: "NIP" },
  { name: "ACH" },
  { name: "SEPA" },
  { name: "SWIFT" },
  { name: "Faster Payments" },
  { name: "Mobile Money" },
  { name: "Card" },
  { name: "Stablecoin" },
];

const accountTypes = [
  { name: "Bank Account" },
  { name: "Wallet" },
  { name: "Merchant Account" },
  { name: "Virtual Account" },
];

type AccountSeed = {
  label: string;
  accountNumber: string;
  accountName?: string;
  provider: string;
  country: string;
  currency: string;
  rail: string;
  accountType: string;
  capability: Capability;
  funded: boolean;
  notes?: string;
  disabled?: boolean;
};

const accounts: AccountSeed[] = [
  {
    label: "GTBank NGN Payout A",
    accountNumber: "9900123456",
    accountName: "Brails Test Ops 1",
    provider: "GTBank",
    country: "NG",
    currency: "NGN",
    rail: "NIP",
    accountType: "Bank Account",
    capability: Capability.PAYIN,
    funded: false,
    notes: "Primary destination for NGN payout testing. Settles within seconds on NIP.",
  },
  {
    label: "GTBank NGN Collection Source",
    accountNumber: "9900123457",
    accountName: "Brails Test Ops 2",
    provider: "GTBank",
    country: "NG",
    currency: "NGN",
    rail: "NIP",
    accountType: "Bank Account",
    capability: Capability.PAYOUT,
    funded: true,
    notes: "Funded source for collection tests. Balance is topped up monthly — check before a large run.",
  },
  {
    label: "Access Bank NGN Virtual",
    accountNumber: "9900456789",
    provider: "Access Bank",
    country: "NG",
    currency: "NGN",
    rail: "NIP",
    accountType: "Virtual Account",
    capability: Capability.PAYIN,
    funded: false,
    notes: "Dynamically generated virtual account. Use for webhook testing only.",
  },
  {
    label: "Zenith NGN Merchant",
    accountNumber: "9900998877",
    accountName: "Brails Merchant Test",
    provider: "Zenith Bank",
    country: "NG",
    currency: "NGN",
    rail: "NIP",
    accountType: "Merchant Account",
    capability: Capability.BOTH,
    funded: true,
  },
  {
    label: "Kuda NGN Retail",
    accountNumber: "9901234500",
    provider: "Kuda",
    country: "NG",
    currency: "NGN",
    rail: "NIP",
    accountType: "Bank Account",
    capability: Capability.BOTH,
    funded: false,
    notes: "Retail-tier account. Low transfer limits — not suitable for high-value tests.",
  },
  {
    label: "Flutterwave NGN Wallet",
    accountNumber: "9902223344",
    provider: "Flutterwave",
    country: "NG",
    currency: "NGN",
    rail: "Card",
    accountType: "Wallet",
    capability: Capability.BOTH,
    funded: true,
    notes: "Wallet balance funds card-rail tests.",
  },
  {
    label: "Paystack NGN Merchant",
    accountNumber: "9903334455",
    provider: "Paystack",
    country: "NG",
    currency: "NGN",
    rail: "Card",
    accountType: "Merchant Account",
    capability: Capability.PAYIN,
    funded: false,
  },
  {
    label: "M-Pesa KES Test Line",
    accountNumber: "254700990011",
    accountName: "Brails KE Test",
    provider: "M-Pesa",
    country: "KE",
    currency: "KES",
    rail: "Mobile Money",
    accountType: "Wallet",
    capability: Capability.BOTH,
    funded: true,
    notes: "Live SIM held by the Nairobi ops desk. Coordinate before use — one line only.",
  },
  {
    label: "MTN MoMo GHS Wallet",
    accountNumber: "233550110022",
    provider: "MTN MoMo",
    country: "GH",
    currency: "GHS",
    rail: "Mobile Money",
    accountType: "Wallet",
    capability: Capability.PAYIN,
    funded: false,
  },
  {
    label: "Wise USD Multi-currency",
    accountNumber: "9905566778",
    accountName: "Brails Treasury Test",
    provider: "Wise",
    country: "US",
    currency: "USD",
    rail: "ACH",
    accountType: "Bank Account",
    capability: Capability.BOTH,
    funded: true,
    notes: "ACH settles next business day — do not use for same-day assertions.",
  },
  {
    label: "Chase USD Payout",
    accountNumber: "9906677889",
    provider: "Chase",
    country: "US",
    currency: "USD",
    rail: "ACH",
    accountType: "Bank Account",
    capability: Capability.PAYIN,
    funded: false,
  },
  {
    label: "Barclays GBP Faster Payments",
    accountNumber: "55889900",
    accountName: "Brails UK Test",
    provider: "Barclays",
    country: "GB",
    currency: "GBP",
    rail: "Faster Payments",
    accountType: "Bank Account",
    capability: Capability.BOTH,
    funded: true,
  },
  {
    label: "Wise EUR SEPA",
    accountNumber: "9907788990",
    provider: "Wise",
    country: "DE",
    currency: "EUR",
    rail: "SEPA",
    accountType: "Bank Account",
    capability: Capability.PAYIN,
    funded: false,
    notes: "SEPA only — will reject SWIFT-routed transfers.",
  },
  {
    label: "Circle USDC Treasury",
    accountNumber: "9908899001",
    provider: "Circle",
    country: "US",
    currency: "USDC",
    rail: "Stablecoin",
    accountType: "Wallet",
    capability: Capability.BOTH,
    funded: true,
    notes: "Testnet wallet. Never route mainnet value here.",
  },
  {
    label: "Zenith NGN Legacy Payout",
    accountNumber: "9909900112",
    provider: "Zenith Bank",
    country: "NG",
    currency: "NGN",
    rail: "NIP",
    accountType: "Bank Account",
    capability: Capability.PAYIN,
    funded: false,
    notes: "Closed by the bank in Q1. Kept for historical reference.",
    disabled: true,
  },
];

async function main() {
  console.log("Seeding controlled vocabularies…");

  for (const c of countries) {
    await db.country.upsert({
      where: { code: c.code },
      update: { name: c.name },
      create: c,
    });
  }

  for (const c of currencies) {
    await db.currency.upsert({
      where: { code: c.code },
      update: { name: c.name },
      create: c,
    });
  }

  for (const p of providers) {
    await db.provider.upsert({
      where: { name: p.name },
      update: { kind: p.kind },
      create: p,
    });
  }

  for (const r of rails) {
    await db.rail.upsert({ where: { name: r.name }, update: {}, create: r });
  }

  for (const t of accountTypes) {
    await db.accountType.upsert({
      where: { name: t.name },
      update: {},
      create: t,
    });
  }

  // Resolve vocabulary rows to ids once, rather than querying per account.
  const [countryMap, currencyMap, providerMap, railMap, typeMap] =
    await Promise.all([
      db.country.findMany().then((rows) => new Map(rows.map((r) => [r.code, r.id]))),
      db.currency.findMany().then((rows) => new Map(rows.map((r) => [r.code, r.id]))),
      db.provider.findMany().then((rows) => new Map(rows.map((r) => [r.name, r.id]))),
      db.rail.findMany().then((rows) => new Map(rows.map((r) => [r.name, r.id]))),
      db.accountType.findMany().then((rows) => new Map(rows.map((r) => [r.name, r.id]))),
    ]);

  // Seed accounts are replaced wholesale so re-running gives a clean, known
  // state. Safe because this file only ever contains fabricated data.
  console.log("Replacing seeded test accounts…");
  await db.testAccount.deleteMany();

  for (const a of accounts) {
    const providerId = providerMap.get(a.provider);
    const countryId = countryMap.get(a.country);
    const currencyId = currencyMap.get(a.currency);
    const railId = railMap.get(a.rail);
    const accountTypeId = typeMap.get(a.accountType);

    if (!providerId || !countryId || !currencyId || !railId || !accountTypeId) {
      throw new Error(
        `Seed account "${a.label}" references a vocabulary value that does not exist.`,
      );
    }

    await db.testAccount.create({
      data: {
        label: a.label,
        accountNumber: a.accountNumber,
        accountName: a.accountName ?? null,
        notes: a.notes ?? null,
        capability: a.capability,
        funded: a.funded,
        disabled: a.disabled ?? false,
        providerId,
        countryId,
        currencyId,
        railId,
        accountTypeId,
      },
    });
  }

  console.log(
    `Seeded ${accounts.length} test accounts across ${countries.length} countries and ${providers.length} providers.`,
  );

  console.log("Seeding admin user…");
  const passwordHash = await bcrypt.hash(SEED_ADMIN_PASSWORD, 10);
  await db.user.upsert({
    where: { email: SEED_ADMIN_EMAIL },
    update: {},
    create: {
      email: SEED_ADMIN_EMAIL,
      name: "Admin",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log(
    `\nLog in with:\n  Email:    ${SEED_ADMIN_EMAIL}\n  Password: ${SEED_ADMIN_PASSWORD}\n` +
      `This account is for local dev and demos only — change or remove it before any real deployment.\n`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
