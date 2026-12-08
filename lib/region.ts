export type RegionCode = "US" | "UK";

export interface BranchInfo {
  id: string;
  name: string;
  city: string;
  address: string;
  postalCode: string;
  phone: string;
  hours: string;
  emergencyMins: string;
  mapBbox: string;
}

export interface RegionConfig {
  code: RegionCode;
  label: string;
  flagLabel: string;
  currency: "USD" | "GBP";
  locale: "en-US" | "en-GB";
  emergencyNumber: "911" | "999";
  phone: string;
  phonePlaceholder: string;
  email: string;
  dateFormatLabel: string;
  postalLabel: string;
  postalPlaceholder: string;
  postalRegex: RegExp;
  authTerm: string;
  referralTerm: string;
  regulatorBadge: string;
  privacyTitle: string;
  privacyNotice: string;
  branches: BranchInfo[];
}

export const REGIONS: Record<RegionCode, RegionConfig> = {
  US: {
    code: "US",
    label: "United States (USD)",
    flagLabel: "US",
    currency: "USD",
    locale: "en-US",
    emergencyNumber: "911",
    phone: "+1 (800) 555-0199",
    phonePlaceholder: "+1 (555) 234-5678",
    email: "care@auracare.health",
    dateFormatLabel: "MM/DD/YYYY",
    postalLabel: "ZIP Code",
    postalPlaceholder: "10065",
    postalRegex: /^\d{5}(-\d{4})?$/,
    authTerm: "Prior authorization",
    referralTerm: "PCP referral letter",
    regulatorBadge: "The Joint Commission Accredited",
    privacyTitle: "HIPAA Notice of Privacy Practices",
    privacyNotice:
      "I acknowledge the HIPAA Notice of Privacy Practices and consent to AuraCare Hospital processing my protected health information (PHI) for treatment and billing.",
    branches: [
      {
        id: "us-ny",
        name: "AuraCare Manhattan — New York",
        city: "New York, NY",
        address: "420 East 68th Street, Upper East Side, New York, NY 10065",
        postalCode: "10065",
        phone: "+1 (212) 555-0140",
        hours: "ER 24/7 | OPD Mon–Sat, 8:00 AM – 8:00 PM",
        emergencyMins: "4 min avg triage",
        mapBbox: "-73.962,40.761,-73.950,40.768",
      },
      {
        id: "us-tx",
        name: "AuraCare Medical Center — Houston",
        city: "Houston, TX",
        address: "6550 Fannin Street, Texas Medical Center, Houston, TX 77030",
        postalCode: "77030",
        phone: "+1 (713) 555-0182",
        hours: "ER 24/7 | OPD Mon–Sat, 8:00 AM – 8:00 PM",
        emergencyMins: "5 min avg triage",
        mapBbox: "-95.404,29.706,-95.394,29.713",
      },
    ],
  },
  UK: {
    code: "UK",
    label: "United Kingdom (GBP)",
    flagLabel: "UK",
    currency: "GBP",
    locale: "en-GB",
    emergencyNumber: "999",
    phone: "+44 20 7946 0921",
    phonePlaceholder: "+44 7700 900123",
    email: "ukcare@auracare.health",
    dateFormatLabel: "DD/MM/YYYY",
    postalLabel: "Postcode",
    postalPlaceholder: "SW3 6NP",
    postalRegex: /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i,
    authTerm: "Pre-authorisation",
    referralTerm: "GP referral letter",
    regulatorBadge: "CQC Regulated (Care Quality Commission)",
    privacyTitle: "UK GDPR Health Data Notice",
    privacyNotice:
      "I consent to AuraCare Hospital UK processing my special-category health data in accordance with UK GDPR and the Data Protection Act 2018.",
    branches: [
      {
        id: "uk-lon",
        name: "AuraCare Chelsea — London",
        city: "London",
        address: "108 Sydney Street, Chelsea, London SW3 6NP",
        postalCode: "SW3 6NP",
        phone: "+44 20 7946 0921",
        hours: "Urgent Care 24/7 | OPD Mon–Sat, 08:00 – 20:00",
        emergencyMins: "4 min avg triage",
        mapBbox: "-0.175,51.486,-0.165,51.492",
      },
      {
        id: "uk-man",
        name: "AuraCare Spinningfields — Manchester",
        city: "Manchester",
        address: "14 Hardman Square, Spinningfields, Manchester M3 3EB",
        postalCode: "M3 3EB",
        phone: "+44 161 496 0412",
        hours: "Urgent Care 24/7 | OPD Mon–Sat, 08:00 – 20:00",
        emergencyMins: "5 min avg triage",
        mapBbox: "-2.256,53.476,-2.246,53.482",
      },
    ],
  },
};

export function detectBrowserRegion(): RegionCode {
  if (typeof window === "undefined") return "US";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = navigator.language || "";
    if (tz.startsWith("Europe/London") || tz === "Europe/Belfast" || lang === "en-GB") {
      return "UK";
    }
  } catch {
    // default US
  }
  return "US";
}

export function formatRegionalCurrency(
  amountUSD: number,
  region: RegionCode = "US"
): string {
  const cfg = REGIONS[region];
  const converted = region === "UK" ? Math.round(amountUSD * 0.79) : amountUSD;
  return new Intl.NumberFormat(cfg.locale, {
    style: "currency",
    currency: cfg.currency,
    maximumFractionDigits: 0,
  }).format(converted);
}

export function formatRegionalDate(
  isoDate: string,
  region: RegionCode = "US"
): string {
  const parts = isoDate.slice(0, 10).split("-");
  if (parts.length !== 3) return isoDate;
  const [yyyy, mm, dd] = parts;
  return region === "UK" ? `${dd}/${mm}/${yyyy}` : `${mm}/${dd}/${yyyy}`;
}

export function validatePostalCode(code: string, region: RegionCode): boolean {
  return REGIONS[region].postalRegex.test(code.trim());
}
