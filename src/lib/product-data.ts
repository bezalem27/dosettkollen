// Browser-safe produktdata och fältmappning – ingen miljöinformation här.

export type ProductDetails = {
  breakability?: string | undefined;
  shelfLife?: string | undefined;
  storage?: string | undefined;
  smpcUrls?: string[] | undefined;
  weeklyDosett?: string | undefined;
  timeControl?: string | undefined;
};

export type Product = {
  name: string;
  nplId: string;
} & ProductDetails;

// NPL-ID är ett numrerat läkemedels-ID: 6–20 siffror.
export const NPL_ID_PATTERN = /^\d{6,20}$/;

export const isValidNplId = (value: string): boolean => NPL_ID_PATTERN.test(value);

// Demodata – de två exempelprodukterna som visas i demoversionen.
export const DEMO_PRODUCTS: Product[] = [
  { name: "Imovane 5 mg Tablett", nplId: "19910816000041" },
  { name: "Imovane 7,5 mg Tablett", nplId: "19910816000058" },
];

export const searchProducts = (query: string, products: Product[] = DEMO_PRODUCTS): Product[] => {
  const t = query.trim().toLowerCase();
  if (!t) return [];
  return products.filter((p) => p.name.toLowerCase().includes(t));
};

const pick = (o: Record<string, unknown>, ...keys: string[]) => {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return undefined;
};

const collectUrls = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectUrls);
  if (value && typeof value === "object") return Object.values(value).flatMap(collectUrls);
  return [];
};

const validHttpUrl = (value: string): string | undefined => {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
};

// Plockar ut fälten från API:s svar och klarar flera möjliga fältnamn.
export const mapProductPayload = (j: Record<string, unknown>): ProductDetails => {
  const smpcUrls = [
    j["product_summary_urls"],
    j["smpc_url"],
    j["smpcUrl"],
    j["pdf_url"],
  ]
    .flatMap(collectUrls)
    .map(validHttpUrl)
    .filter((url): url is string => Boolean(url))
    .filter((url, index, urls) => urls.indexOf(url) === index);

  return {
    breakability: pick(j, "breakability", "dose_dispensing", "brytningstillstand"),
    shelfLife: pick(j, "shelf_life", "shelfLife", "hallbarhet", "section_6_3", "section6_3"),
    storage: pick(j, "storage", "storage_instructions", "forvaring", "section_6_4", "section6_4"),
    smpcUrls,
    weeklyDosett: pick(
      j,
      "weekly_dosett",
      "weeklyDosett",
      "veckodosett",
      "manual_dosett",
      "manualDosett",
      "handfylld_dosett",
      "handfylldDosett",
      "dosett_assessment",
      "dosettAssessment",
    ),
    timeControl: pick(j, "time_control", "timeControl", "tidskontroll", "time_check", "timeCheck"),
  };
};
