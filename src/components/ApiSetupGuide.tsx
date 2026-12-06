import { useState } from "react";

const SECRET_NAME = "DOSETT_API_URL";

export function ApiSetupGuide() {
  const [copied, setCopied] = useState(false);

  const copyName = async () => {
    try {
      await navigator.clipboard.writeText(SECRET_NAME);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-labelledby="api-setup-title" className="mt-6 rounded-lg border bg-card p-4 text-sm">
      <h2 id="api-setup-title" className="text-base font-semibold text-primary">
        Demodata – tills du skriver in din API-adress
      </h2>
      <p className="mt-1 text-muted-foreground">
        Sök på Imovane för att visa de två exempelprodukterna. Uppgifter som saknas visas som
        ”Uppgift saknas” och veckodosett som ”Ej bedömd”.
      </p>

      <h3 className="mt-4 font-semibold">
        Platsen är: Project settings → Secrets → hemlig nyckel med namnet{" "}
        <span className="font-mono">DOSETT_API_URL</span>
      </h3>

      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li>
          Öppna <strong>Project settings</strong>. På dator: klicka på projektets namn uppe till
          vänster och välj <strong>Settings</strong>. På mobil: i chat-läget, tryck{" "}
          <strong>…</strong> nere till höger och välj <strong>Settings</strong>.
        </li>
        <li>
          Öppna <strong>Secrets</strong> i inställningsmenyn.
        </li>
        <li>
          Klicka på knappen för att lägga till en ny hemlig nyckel (<strong>Add new secret</strong>).
        </li>
        <li>
          Fyll i de två fälten exakt som i exemplet nedan och klicka <strong>Save</strong>.
        </li>
        <li>
          Publicera appen på nytt och sök sedan på Imovane för att kontrollera att uppgifterna
          hämtas från ditt API.
        </li>
      </ol>

      <div className="mt-4 rounded-md border border-input bg-secondary p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Så ska de två fälten se ut
        </p>
        <div className="mt-2 space-y-3">
          <div>
            <label className="text-xs text-muted-foreground" htmlFor="secret-name-example">
              Fälten Name (nyckelns namn)
            </label>
            <div className="mt-1 flex items-center gap-2 rounded-md border border-input bg-card px-3 py-2">
              <span className="flex-1 break-all font-mono">{SECRET_NAME}</span>
              <button
                type="button"
                onClick={copyName}
                className="shrink-0 rounded border border-input px-2 py-1 text-xs font-medium text-primary hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {copied ? "Kopierat" : "Kopiera namnet"}
              </button>
            </div>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Fälten Value (din adress)</span>
            <div className="mt-1 break-all rounded-md border border-input bg-card px-3 py-2 font-mono">
              https://ditt-namn.trycloudflare.com
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-muted-foreground">
        Namnet måste vara exakt <strong>DOSETT_API_URL</strong> – stora bokstäver och ett
        understreck. Värdet är bara basadressen, alltså inte <code>/products</code> i slutet.
      </p>

      <details className="mt-3">
        <summary className="cursor-pointer font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Mer om API-adressen
        </summary>
        <div className="mt-3 space-y-2 text-muted-foreground">
          <p>
            Starta ditt Python-API och gör det tillgängligt på en publik HTTPS-adress, till exempel
            via en Cloudflare-tunnel. En GitHub-länk är en länk till koden, inte till ett körande
            API, och <code>127.0.0.1</code> fungerar bara på din egen dator. Adressen kan ändras när
            tunneln startas om.
          </p>
          <p>
            Sökningen använder <code className="break-all">GET /products?brand=Imovane</code> och
            produktkortet <code className="break-all">GET /products/&#123;npl_id&#125;</code>.
            Klickbara PDF-länkar hämtas från <code>product_summary_urls</code>. Även fälten{" "}
            <code>smpc_url</code>, <code>smpcUrl</code> och <code>pdf_url</code> stöds.
          </p>
          <p>
            Utan API-adress fortsätter appen använda demodata. När en adress är sparad visas ett
            tydligt felmeddelande om API:t inte svarar; demodata används inte som dold reserv.
          </p>
        </div>
      </details>
    </section>
  );
}
