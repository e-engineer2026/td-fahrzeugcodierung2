import { auth } from "@clerk/nextjs/server";
import { isGuideAdmin } from "../../../lib/guideAdmin";
import { requestDatabase,requestBody,sameOrigin,privateHeaders } from "../../../lib/customerRequests";
import { parseAdminUpdate,uuidPattern,textField } from "../../../lib/customerRequestModel";

export const runtime="nodejs";
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}) {
  if(!sameOrigin(request))return Response.json({error:"Unzulässige Anfrage."},{status:403});
  const {userId}=await auth();
  if(!userId)return Response.json({error:"Bitte anmelden."},{status:401});
  const {id}=await params;
  if(!uuidPattern.test(id))return Response.json({error:"Ungültiger Vorgang."},{status:400});
  try {
    const body=await requestBody(request),sql=await requestDatabase();
    if(await isGuideAdmin()) {
      const v=parseAdminUpdate(body);
      const rows=await sql`UPDATE td_customer_requests SET status=${v.status},feasibility=${v.feasibility},payment_status=${v.paymentStatus},offer_cents=${v.offerCents},offer_lines=${v.offerLines},customer_note=${v.customerNote},internal_note=${v.internalNote},appointment_at=${v.appointmentAt}::timestamptz,version=version+1,updated_at=now()
        WHERE id=${id}::uuid AND version=${v.version} RETURNING id`;
      if(!rows.length)return Response.json({error:"Vorgang wurde zwischenzeitlich geändert. Bitte neu laden."},{status:409,headers:privateHeaders});
    }else{
      const reply=textField(body.customerReply,3000);
      if(!reply)throw new Error("Bitte eine Rückfrage eingeben.");
      const rows=await sql`UPDATE td_customer_requests SET customer_reply=${reply},status='rueckfrage',version=version+1,updated_at=now()
        WHERE id=${id}::uuid AND clerk_user_id=${userId} RETURNING id`;
      if(!rows.length)return Response.json({error:"Kein Zugriff."},{status:404,headers:privateHeaders});
    }
    return Response.json({saved:true},{headers:privateHeaders});
  }catch(error){return Response.json({error:error instanceof Error&&/Bitte|Ungültig|Angebotsbetrag/.test(error.message)?error.message:"Speichern fehlgeschlagen."},{status:400,headers:privateHeaders});}
}
