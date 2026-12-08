import { auth } from "@clerk/nextjs/server";
import { randomBytes } from "node:crypto";
import { isGuideAdmin } from "../../../../lib/guideAdmin";
import { requestDatabase,sameOrigin,privateHeaders,tokenHash } from "../../../../lib/customerRequests";
import { canShareOffer,customerProjection,uuidPattern } from "../../../../lib/customerRequestModel";
import { SEO_ORIGIN } from "../../../../lib/indexNowConfig";

export async function POST(request:Request,{params}:{params:Promise<{id:string}>}) {
  if(!sameOrigin(request))return Response.json({error:"Unzulässige Anfrage."},{status:403});
  const {userId}=await auth();
  if(!userId)return Response.json({error:"Bitte anmelden."},{status:401});
  const {id}=await params;
  if(!uuidPattern.test(id))return Response.json({error:"Ungültiger Vorgang."},{status:400});
  try {
    const sql=await requestDatabase(),admin=await isGuideAdmin();
    const rows=admin?await sql`SELECT * FROM td_customer_requests WHERE id=${id}::uuid`:await sql`SELECT * FROM td_customer_requests WHERE id=${id}::uuid AND clerk_user_id=${userId}`;
    if(!rows[0])return Response.json({error:"Kein Zugriff."},{status:404});
    const row=customerProjection(rows[0]);
    if(!canShareOffer(row))return Response.json({error:"Erst ein persönlich geprüftes Angebot kann geteilt werden."},{status:409});
    const token=randomBytes(32).toString("base64url");
    const [link]=await sql`INSERT INTO td_customer_offer_links(token_hash,request_id,version) VALUES(${tokenHash(token)},${id}::uuid,${row.version}) RETURNING expires_at`;
    return Response.json({url:SEO_ORIGIN+"/angebot/"+token,expiresAt:link.expires_at},{headers:privateHeaders});
  }catch{return Response.json({error:"Link konnte nicht erstellt werden."},{status:503,headers:privateHeaders});}
}
