import {
  isValidNplId,
  mapProductPayload,
  type Product,
  type ProductDetails,
} from "@/lib/product-data";

export const API_UNAVAILABLE =
  "API:t svarar inte. Kontrollera att Cloudflare-tunneln och Python-API:t är igång och försök igen.";

type Fetcher = typeof fetch;
type ApiFailure = { error: string };

const apiHeaders = (apiKey?: string): Record<string, string> => {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;
  return headers;
};

const fetchJson = async (
  url: string,
  apiKey: string | undefined,
  fetcher: Fetcher,
): Promise<{ payload: unknown } | ApiFailure> => {
  try {
    const response = await fetcher(url, {
      headers: apiHeaders(apiKey),
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      const body = await response.text();
      console.error(`Dosett API misslyckades [${response.status}]: ${body}`);
      return { error: API_UNAVAILABLE };
    }
    return { payload: await response.json() };
  } catch (error) {
    console.error("Dosett API kunde inte nås", error);
    return { error: API_UNAVAILABLE };
  }
};

export const fetchApiProductDetails = async (
  base: string,
  nplId: string,
  apiKey?: string,
  fetcher: Fetcher = fetch,
): Promise<{ details: ProductDetails | null; error?: string }> => {
  const result = await fetchJson(
    `${base.replace(/\/+$/, "")}/products/${nplId}`,
    apiKey,
    fetcher,
  );
  if ("error" in result) return { details: null, error: result.error };
  return { details: mapProductPayload(result.payload as Record<string, unknown>) };
};

export const searchApiProducts = async (
  base: string,
  brand: string,
  apiKey?: string,
  fetcher: Fetcher = fetch,
): Promise<{ products: Product[]; error?: string }> => {
  const result = await fetchJson(
    `${base.replace(/\/+$/, "")}/products?brand=${encodeURIComponent(brand)}`,
    apiKey,
    fetcher,
  );
  if ("error" in result) return { products: [], error: result.error };

  const payload = result.payload;
  const list = Array.isArray(payload)
    ? payload
    : ((payload as Record<string, unknown>)["products"] ??
      (payload as Record<string, unknown>)["results"] ??
      []);
  if (!Array.isArray(list)) return { products: [], error: API_UNAVAILABLE };

  const products = (list as Record<string, unknown>[])
    .map((product) => ({
      nplId: String(product["npl_id"] ?? ""),
      name: String(product["name"] ?? product["product_name"] ?? product["npl_id"] ?? ""),
    }))
    .filter((product) => isValidNplId(product.nplId));
  return { products };
};
