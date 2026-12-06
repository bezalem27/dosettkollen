import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { askProduct } from "@/lib/ask.functions";
import { getProductDetails, searchProductsRemote } from "@/lib/product.functions";
import { type Product } from "@/lib/product-data";
import { ApiSetupGuide } from "@/components/ApiSetupGuide";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dosettkollen – Demoversion" },
      { name: "description", content: "Sök läkemedel och se om de passar i veckodosett." },
      { property: "og:title", content: "Dosettkollen – Demoversion" },
      { property: "og:description", content: "Sök läkemedel och se om de passar i veckodosett." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const MISSING = "Uppgift saknas";

function Index() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Product[] | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const fetchDetails = useServerFn(getProductDetails);

  const choose = async (p: Product) => {
    setSelected(p);
    setApiError(null);
    setLoading(true);
    try {
      const r = await fetchDetails({ data: { nplId: p.nplId } });
      if (r.details) setSelected({ ...p, ...r.details });
      if (r.error) setApiError(r.error);
    } catch {
      setApiError("Kunde inte hämta uppgifter från API:t. Kontrollera att tunneln och API:t är igång.");
    } finally {
      setLoading(false);
    }
  };

  const remoteSearch = useServerFn(searchProductsRemote);
  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setSelected(null);
    setSearchError(null);
    setSearching(true);
    try {
      const r = await remoteSearch({ data: { brand: q } });
      setResults(r.products);
      if (r.error) setSearchError(r.error);
    } catch {
      setResults([]);
      setSearchError("API:t svarar inte. Kontrollera att Cloudflare-tunneln och Python-API:t är igång och försök igen.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-10">
      <div className="mb-6 rounded-md bg-accent px-3 py-2 text-center text-sm font-semibold text-accent-foreground">
        Demoversion
      </div>
      <h1 className="mb-6 text-4xl font-bold text-primary">Dosettkollen</h1>

      <form onSubmit={search} className="flex gap-2">
        <label htmlFor="q" className="sr-only">Sök på läkemedelsmärke</label>
        <input
          id="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Sök på läkemedelsmärke"
          className="flex-1 rounded-md border border-input bg-card px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button disabled={searching} className="rounded-md bg-primary px-5 py-2 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
          {searching ? "Söker…" : "Sök"}
        </button>
      </form>

      <ApiSetupGuide />

      {searchError && (
        <p role="alert" className="mt-6 rounded-md border border-destructive bg-card p-4 text-sm font-medium text-destructive">
          {searchError}
        </p>
      )}

      {results && !searchError && (
        <div className="mt-6">
          {results.length === 0 ? (
            <p className="text-muted-foreground">Inga träffar.</p>
          ) : (
            <ul className="space-y-2">
              {results.map((p) => (
                <li key={p.nplId}>
                  <button
                    onClick={() => choose(p)}
                    className={`w-full rounded-md border px-4 py-3 text-left hover:bg-secondary ${selected?.nplId === p.nplId ? "border-primary bg-secondary" : "bg-card"}`}
                  >
                    <div className="font-medium">{p.name}</div>
                    <div className="text-sm text-muted-foreground">NPL-ID {p.nplId}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {selected && (
        <article className="mt-8 rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="text-2xl font-semibold">{selected.name}</h2>
          <p className="text-sm text-muted-foreground">NPL-ID {selected.nplId}</p>
          {loading && <p className="mt-3 text-sm text-muted-foreground">Hämtar uppgifter…</p>}
          {apiError && (
            <p role="alert" className="mt-3 rounded-md border border-destructive p-3 text-sm font-medium text-destructive">
              {apiError}
            </p>
          )}
          <dl className="mt-4 space-y-3">
            <Row label="Bedömning för handfylld dosett" value={selected.weeklyDosett ?? "Ej bedömd"} />
            <Row label="Tidskontroll" value={selected.timeControl} />
            <Row label="Brytningstillstånd för maskinell dosdispensering" value={selected.breakability} />
            <Row label="Hållbarhet (6.3)" value={selected.shelfLife} />
            <Row label="Förvaring (6.4)" value={selected.storage} />
          </dl>
          <div className="mt-5 space-y-2">
            {selected.smpcUrls?.length ? (
              selected.smpcUrls.map((url, index) => (
                <div key={url}>
                  <a href={url} target="_blank" rel="noreferrer" className="font-medium text-primary underline">
                    Läs hela produktresumén (PDF{selected.smpcUrls!.length > 1 ? ` ${index + 1}` : ""})
                  </a>
                </div>
              ))
            ) : (
              <span className="text-muted-foreground">Läs hela produktresumén (PDF) – {MISSING}</span>
            )}
          </div>
          <AskBox key={selected.nplId} product={selected} />
        </article>
      )}
    </main>
  );
}

function Row({ label, value }: { label: string; value?: string | undefined }) {
  return (
    <div className="border-b pb-2 last:border-0">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd>{value ?? MISSING}</dd>
    </div>
  );
}

function AskBox({ product }: { product: Product }) {
  const ask = useServerFn(askProduct);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true); setAnswer(null); setError(null);
    try {
      const { name, nplId, weeklyDosett, timeControl, breakability, shelfLife, storage, smpcUrls } = product;
      const r = await ask({ data: { question, product: {
        name,
        nplId,
        ...(weeklyDosett && { weeklyDosett }),
        ...(timeControl && { timeControl }),
        ...(breakability && { breakability }),
        ...(shelfLife && { shelfLife }),
        ...(storage && { storage }),
        ...(smpcUrls?.length && { smpcUrls }),
      } } });
      if (r.answer) setAnswer(r.answer); else setError(r.error ?? "Kunde inte besvara frågan.");
    } catch {
      setError("Kunde inte besvara frågan.");
    } finally { setBusy(false); }
  };
  return (
    <section className="mt-6 border-t pt-5">
      <h3 className="font-semibold">Fråga om produktuppgifterna</h3>
      <p className="mb-3 text-xs text-muted-foreground">Svaren bygger bara på uppgifterna ovan och är inga medicinska råd. Fråga läkare eller farmaceut vid osäkerhet.</p>
      <form onSubmit={submit} className="flex gap-2">
        <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} placeholder="T.ex. Får tabletten delas i dosmaskin?" className="flex-1 rounded-md border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring" />
        <button disabled={busy} className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60">{busy ? "Svarar…" : "Fråga"}</button>
      </form>
      {answer && <p className="mt-3 whitespace-pre-wrap rounded-md bg-secondary p-3 text-sm">{answer}</p>}
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
    </section>
  );
}
