import { readLivePrices } from "../../lib/livePriceDb";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const headers = {"Cache-Control":"no-store, max-age=0"};
  try { return Response.json({prices:await readLivePrices()},{headers}); }
  catch { return Response.json({error:"Preise derzeit nicht verfügbar."},{status:503,headers}); }
}
