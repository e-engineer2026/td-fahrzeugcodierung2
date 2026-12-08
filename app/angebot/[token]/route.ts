import { requestDatabase,tokenHash,privateHeaders } from "../../lib/customerRequests";
import { canShareOffer,customerProjection,publicOfferHtml } from "../../lib/customerRequestModel";

export const runtime="nodejs";
export async function GET(_request:Request,{params}:{params:Promise<{token:string}>}) {
  const {token}=await params;
  const headers={...privateHeaders,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
  if(!/^[A-Za-z0-9_-]{43}$/.test(token))return new Response("Link nicht verfügbar.",{status:404,headers});
  try {
    const sql=await requestDatabase();
    const rows=await sql`SELECT r.*,l.expires_at FROM td_customer_offer_links l JOIN td_customer_requests r ON r.id=l.request_id
      WHERE l.token_hash=${tokenHash(token)} AND l.expires_at>now() AND l.version=r.version`;
    if(!rows[0]||!canShareOffer(customerProjection(rows[0])))return new Response("Dieses Angebot wurde geändert, zurückgezogen oder der Link ist abgelaufen. Bitte einen aktuellen Link anfragen.",{status:404,headers});
    return new Response(publicOfferHtml(rows[0]),{headers});
  }catch{return new Response("Angebot derzeit nicht abrufbar. Bitte später erneut versuchen.",{status:503,headers});}
}
