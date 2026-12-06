import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayRunId } from "@/lib/ai/run-id";

type AskInput = {
  question: string;
  product: { name: string; nplId: string; weeklyDosett?: string; timeControl?: string; breakability?: string; shelfLife?: string; storage?: string; smpcUrls?: string[] };
};

const INSTRUCTIONS = `Du är en informationsassistent i Dosettkollen. Svara på svenska, kort och sakligt, ENBART utifrån produktuppgifterna nedan.
- Om svaret inte finns i uppgifterna, eller ett fält är "Uppgift saknas", skriv tydligt: "Uppgift saknas i hämtade uppgifter." Gissa aldrig och använd inte egen kunskap.
- Ge aldrig medicinska råd (dosering, om man bör ta läkemedlet, byte, biverkningar, interaktioner). Hänvisa i så fall till läkare eller farmaceut.
- Hänvisa gärna till produktresumén för fullständig information.`;

export const askProduct = createServerFn({ method: "POST" })
  .inputValidator((d: AskInput) => {
    const q = String(d?.question ?? "").trim();
    if (!q || q.length > 500) throw new Error("Ogiltig fråga");
    return { question: q, product: d.product };
  })
  .handler(async ({ data }): Promise<{ answer?: string; error?: string }> => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { error: "AI är inte konfigurerat" };
    const p = data.product;
    const m = (v?: string) => v?.trim() || "Uppgift saknas";
    const facts = `Produkt: ${p.name}\nNPL-ID: ${p.nplId}\nBedömning för handfylld dosett: ${p.weeklyDosett ?? "Ej bedömd"}\nTidskontroll: ${m(p.timeControl)}\nBrytningstillstånd för maskinell dosdispensering: ${m(p.breakability)}\nHållbarhet (6.3): ${m(p.shelfLife)}\nFörvaring (6.4): ${m(p.storage)}\nProduktresuméer (PDF): ${p.smpcUrls?.join(", ") || "Uppgift saknas"}`;
    const request = getRequest();
    const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: runIdFetch.fetch,
    });
    try {
      const result = streamText({
        model: provider.responses("openai/gpt-6-astra"),
        instructions: `${INSTRUCTIONS}\n\nProduktuppgifter:\n${facts}`,
        messages: [{ role: "user", content: data.question }],
        abortSignal: request.signal,
        maxRetries: 0,
        providerOptions: {
          openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] },
        },
      });
      const answer = (await result.text).trim();
      return answer ? { answer } : { error: "Inget svar kunde ges." };
    } catch (e) {
      console.error("AI error", e);
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 429) return { error: "För många frågor just nu, försök igen om en stund." };
      if (status === 402) return { error: "AI-krediterna är slut." };
      return { error: "Kunde inte besvara frågan." };
    }
  });
