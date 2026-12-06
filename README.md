# Dosettkollen Läkemedel

Bygg en enkel svensk webbapp som heter Dosettkollen.

1. Visa ett sökfält med texten ”Sök på läkemedelsmärke” och en knapp ”Sök”.

2. När jag söker på Imovane, visa två val:

   - Imovane 5 mg Tablett, NPL-ID 19910816000041

   - Imovane 7,5 mg Tablett, NPL-ID 19910816000058

3. När jag väljer en träff, visa produktnamnet, NPL-ID och

   ”Veckodosett: Ej bedömd” på ett produktkort.

4. Lägg till plats på kortet för brytningstillstånd för maskinell

   dosdispensering, hållbarhet, förvaringsanvisningar och länken

   ”Läs hela produktresumén (PDF)”. Visa ”Uppgift saknas” tills

   uppgifterna hämtas från mitt API.

5. Märk sidan ”Demoversion”. Använd de två exempelprodukterna nu.

   Jag kopplar in mitt befintliga Python-API senare.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/737178ff-c381-4c90-a0cd-3494deec08bf).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
