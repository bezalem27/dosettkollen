import { createServerFn } from "@tanstack/react-start";

import { fetchApiProductDetails, searchApiProducts } from "@/lib/product-api.server";
import {
  DEMO_PRODUCTS,
  isValidNplId,
  searchProducts,
  type Product,
  type ProductDetails,
} from "@/lib/product-data";

export type { ProductDetails } from "@/lib/product-data";

export const getProductDetails = createServerFn({ method: "GET" })
  .validator((d: { nplId: string }) => {
    if (!isValidNplId(d.nplId)) throw new Error("Ogiltigt NPL-ID");
    return d;
  })
  .handler(async ({ data }): Promise<{ details: ProductDetails | null; error?: string }> => {
    const base = process.env["DOSETT_API_URL"];
    if (!base) return { details: null };
    return fetchApiProductDetails(base, data.nplId, process.env["DOSETT_API_KEY"]);
  });

// Demodata används bara när API-adressen saknas, aldrig som dold reserv vid API-fel.
export const searchProductsRemote = createServerFn({ method: "GET" })
  .validator((d: { brand: string }) => ({ brand: String(d.brand ?? "").trim().slice(0, 100) }))
  .handler(async ({ data }): Promise<{ products: Product[]; demo: boolean; error?: string }> => {
    const base = process.env["DOSETT_API_URL"];
    if (!base) return { products: searchProducts(data.brand, DEMO_PRODUCTS), demo: true };
    const result = await searchApiProducts(base, data.brand, process.env["DOSETT_API_KEY"]);
    return { ...result, demo: false };
  });
