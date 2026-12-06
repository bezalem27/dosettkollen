import { describe, expect, it, vi } from "vitest";

import {
  API_UNAVAILABLE,
  fetchApiProductDetails,
  searchApiProducts,
} from "@/lib/product-api.server";

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("API-sökning", () => {
  it("använder GET /products?brand=Imovane och läser npl_id", async () => {
    const fetcher = vi.fn(async () =>
      jsonResponse([
        { npl_id: "19910816000041", name: "Imovane 5 mg Tablett" },
        { npl_id: "19910816000058", name: "Imovane 7,5 mg Tablett" },
      ]),
    ) as unknown as typeof fetch;

    const result = await searchApiProducts("https://api.example.se/", "Imovane", undefined, fetcher);

    expect(fetcher).toHaveBeenCalledWith(
      "https://api.example.se/products?brand=Imovane",
      expect.objectContaining({ redirect: "manual" }),
    );
    expect(result).toEqual({
      products: [
        { nplId: "19910816000041", name: "Imovane 5 mg Tablett" },
        { nplId: "19910816000058", name: "Imovane 7,5 mg Tablett" },
      ],
    });
  });

  it("visar tydligt fel och inga demoprodukter när API:t inte svarar", async () => {
    const fetcher = vi.fn(async () => {
      throw new Error("nätverksfel");
    }) as unknown as typeof fetch;

    const result = await searchApiProducts("https://api.example.se", "Imovane", undefined, fetcher);

    expect(result).toEqual({ products: [], error: API_UNAVAILABLE });
  });
});

describe("API-produktkort", () => {
  it("hämtar Imovane 5 mg med GET /products/19910816000041", async () => {
    const fetcher = vi.fn(async () =>
      jsonResponse({
        dose_dispensing: "Får inte delas",
        shelf_life: "3 år",
        storage_instructions: "Förvaras vid högst 25 °C",
        handfylld_dosett: "Ej bedömd",
        tidskontroll: "Kontrollera efter 7 dagar",
        product_summary_urls: ["https://example.se/imovane-5-smpc.pdf"],
      }),
    ) as unknown as typeof fetch;

    const result = await fetchApiProductDetails(
      "https://api.example.se",
      "19910816000041",
      undefined,
      fetcher,
    );

    expect(fetcher).toHaveBeenCalledWith(
      "https://api.example.se/products/19910816000041",
      expect.objectContaining({ redirect: "manual" }),
    );
    expect(result.error).toBeUndefined();
    expect(result.details).toEqual({
      breakability: "Får inte delas",
      shelfLife: "3 år",
      storage: "Förvaras vid högst 25 °C",
      weeklyDosett: "Ej bedömd",
      timeControl: "Kontrollera efter 7 dagar",
      smpcUrls: ["https://example.se/imovane-5-smpc.pdf"],
    });
  });

  it("returnerar tydligt fel vid HTTP-fel", async () => {
    const fetcher = vi.fn(async () => jsonResponse({ detail: "not found" }, 404)) as unknown as typeof fetch;

    const result = await fetchApiProductDetails(
      "https://api.example.se",
      "19910816000041",
      undefined,
      fetcher,
    );

    expect(result).toEqual({ details: null, error: API_UNAVAILABLE });
  });
});
