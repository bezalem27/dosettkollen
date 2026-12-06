import { describe, expect, it } from "vitest";

import {
  DEMO_PRODUCTS,
  isValidNplId,
  mapProductPayload,
  searchProducts,
} from "@/lib/product-data";

describe("NPL-ID-validering", () => {
  it("accepterar de två exempelprodukternas NPL-ID", () => {
    expect(isValidNplId("19910816000041")).toBe(true);
    expect(isValidNplId("19910816000058")).toBe(true);
  });

  it("avvisar för korta, för långa och icke-numeriska ID", () => {
    expect(isValidNplId("12345")).toBe(false);
    expect(isValidNplId("1991081600004a")).toBe(false);
    expect(isValidNplId("19910816000041 ")).toBe(false);
    expect(isValidNplId("19910816000041199108160000411")).toBe(false);
  });
});

describe("Sökning på läkemedelsmärke", () => {
  it("ger exakt de två Imovane-alternativen", () => {
    const hits = searchProducts("Imovane");
    expect(hits.map((p) => p.nplId)).toEqual(["19910816000041", "19910816000058"]);
    expect(hits.map((p) => p.name)).toEqual(["Imovane 5 mg Tablett", "Imovane 7,5 mg Tablett"]);
  });

  it("okar skiftläge och mellanslag", () => {
    expect(searchProducts("  imovane ")).toHaveLength(2);
  });

  it("ger inga träffar på tom fråga eller okänt namn", () => {
    expect(searchProducts("")).toEqual([]);
    expect(searchProducts("   ")).toEqual([]);
    expect(searchProducts("Paracet")).toEqual([]);
  });

  it("innehåller bara de två exempelprodukterna i demodata", () => {
    expect(DEMO_PRODUCTS.map((p) => p.nplId)).toEqual(["19910816000041", "19910816000058"]);
  });
});

describe("Fältmappning från API-svar", () => {
  it("läser svenska fältnamn", () => {
    const d = mapProductPayload({
      brytningstillstand: "Kan brytas",
      hallbarhet: "2 år",
      forvaring: "Förvaras i torrt utrymme",
      product_summary_urls: ["https://example.se/imovane.pdf"],
      veckodosett: "Ja",
      tidskontroll: "Kontrollera efter 7 dagar",
    });
    expect(d).toEqual({
      breakability: "Kan brytas",
      shelfLife: "2 år",
      storage: "Förvaras i torrt utrymme",
      smpcUrls: ["https://example.se/imovane.pdf"],
      weeklyDosett: "Ja",
      timeControl: "Kontrollera efter 7 dagar",
    });
  });

  it("läser engelska fältnamn", () => {
    const d = mapProductPayload({
      dose_dispensing: "Kan dosdispenseras",
      shelf_life: "3 år",
      storage_instructions: "Mörkt och svalt",
      smpc_url: "https://example.se/produkt.pdf",
      weekly_dosett: "Nej",
      time_control: "Kontrollera efter 14 dagar",
    });
    expect(d.breakability).toBe("Kan dosdispenseras");
    expect(d.shelfLife).toBe("3 år");
    expect(d.storage).toBe("Mörkt och svalt");
    expect(d.smpcUrls).toEqual(["https://example.se/produkt.pdf"]);
    expect(d.weeklyDosett).toBe("Nej");
    expect(d.timeControl).toBe("Kontrollera efter 14 dagar");
  });

  it("håller tidskontrollen separat från bedömningen för handfylld dosett", () => {
    const d = mapProductPayload({
      handfylld_dosett: "Lämplig",
      tidskontroll: "Hållbarhet i dosett: 1 vecka",
    });
    expect(d.weeklyDosett).toBe("Lämplig");
    expect(d.timeControl).toBe("Hållbarhet i dosett: 1 vecka");
  });

  it("läser flera produktresuméer och tar bort dubbletter", () => {
    const d = mapProductPayload({
      product_summary_urls: [
        "https://example.se/sv.pdf",
        { url: "https://example.se/en.pdf" },
        "https://example.se/sv.pdf",
      ],
    });
    expect(d.smpcUrls).toEqual(["https://example.se/sv.pdf", "https://example.se/en.pdf"]);
  });

  it("visar bara giltiga http- och https-länkar", () => {
    const d = mapProductPayload({
      product_summary_urls: ["javascript:alert(1)", "inte en länk", "https://example.se/smpc.pdf"],
    });
    expect(d.smpcUrls).toEqual(["https://example.se/smpc.pdf"]);
  });

  it("lämnar fält som saknas eller är tomma som obestämda", () => {
    const d = mapProductPayload({ hallbarhet: "  ", okant_falt: "x" });
    expect(d.breakability).toBeUndefined();
    expect(d.shelfLife).toBeUndefined();
    expect(d.storage).toBeUndefined();
    expect(d.smpcUrls).toEqual([]);
    expect(d.weeklyDosett).toBeUndefined();
    expect(d.timeControl).toBeUndefined();
  });
});
