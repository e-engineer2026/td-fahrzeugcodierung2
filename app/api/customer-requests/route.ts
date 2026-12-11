import { auth } from "@clerk/nextjs/server";
import { randomUUID } from "node:crypto";
import { notifyNewRequest } from "../../lib/requestNotification";
import { isGuideAdmin } from "../../lib/guideAdmin";
import { requestDatabase,requestBody,allowRequest,sameOrigin,privateHeaders } from "../../lib/customerRequests";
import { parseRequest,customerProjection,statusLabels } from "../../lib/customerRequestModel";

export const runtime="nodejs";
export async function GET(request:Request) {
  const {userId}=await auth();
  if(!userId)return Response.json({error:"Bitte anmelden."},{status:401,headers:privateHeaders});
  try {
    const sql=await requestDatabase();
    if(new URL(request.url).searchParams.get("admin")==="1") {
      if(!(await isGuideAdmin()))return Response.json({error:"Kein Zugriff."},{status:403,headers:privateHeaders});
      const rows=await sql`SELECT * FROM td_customer_requests ORDER BY updated_at DESC LIMIT 100`;
      return Response.json({requests:rows.map(row=>({...customerProjection(row),internal_note:row.internal_note})),limit:100},{headers:privateHeaders});
    }
    const rows=await sql`SELECT * FROM td_customer_requests WHERE clerk_user_id=${userId} ORDER BY created_at DESC LIMIT 100`;
    return Response.json({requests:rows.map(row=>{
      const visible=customerProjection(row);
      if(!["angebot","termin","abgeschlossen"].includes(visible.status)||visible.feasibility!=="machbar") {visible.offer_cents=null;visible.offer_lines="";}
      return visible;
    })},{headers:privateHeaders});
  } catch {return Response.json({error:"Vorgänge derzeit nicht abrufbar."},{status:503,headers:privateHeaders});}
}
export async function POST(request:Request) {
  if(!sameOrigin(request))return Response.json({error:"Unzulässige Anfrage."},{status:403,headers:privateHeaders});
  let draft;
  try {const body=await requestBody(request);if(body.website)return Response.json({error:"Anfrage abgelehnt."},{status:400});draft=parseRequest(body);}
  catch(error){return Response.json({error:error instanceof Error?error.message:"Eingaben prüfen."},{status:400,headers:privateHeaders});}
  try {
    const {userId}=await auth();
    const admin=Boolean(userId)&&await isGuideAdmin();
    if(!admin&&!(await allowRequest(request)))return Response.json({error:"Zu viele Anfragen. Bitte später erneut versuchen."},{status:429,headers:privateHeaders});
    const sql=await requestDatabase();
    const id=randomUUID(),reference="TD-"+id.replaceAll("-","").slice(0,12).toUpperCase();
    // Administrator-entered records are not attached to the administrator's personal customer account.
    const owner=admin?null:userId;
    const rows=await sql`INSERT INTO td_customer_requests(id,reference,clerk_user_id,idempotency_key,name,email,phone,vehicle,year,mode,services,message,estimate_cents,notification_status)
      VALUES(${id},${reference},${owner},${draft.idempotencyKey},${draft.name},${draft.email},${draft.phone},${draft.vehicle},${draft.year},${draft.mode},${JSON.stringify(draft.services)}::jsonb,${draft.message},${draft.estimateCents},${admin?"not_requested":"pending"})
      ON CONFLICT(idempotency_key) DO NOTHING RETURNING reference,notification_status`;
    // Idempotent retries return no stored personal information.
    const receipt=rows[0]??(await sql`SELECT reference,notification_status FROM td_customer_requests WHERE idempotency_key=${draft.idempotencyKey}::uuid`)[0];
    let notificationStatus=String(receipt?.notification_status??"not_requested");
    // Only the first successful insertion triggers an email. Failed or ambiguous
    // sends remain visible in the admin dashboard and are not blindly repeated.
    if(rows.length&&!admin){
      notificationStatus=await notifyNewRequest(reference)?"accepted":"failed";
      try{await sql`UPDATE td_customer_requests SET notification_status=${notificationStatus} WHERE id=${id}::uuid`;}catch{notificationStatus="pending";}
    }
    return Response.json({saved:true,reference:receipt?.reference??"Bereits gespeichert",status:statusLabels.neu,accountLinked:Boolean(owner),notificationStatus}, {status:201,headers:privateHeaders});
  }catch{return Response.json({error:"Anfrage konnte nicht gespeichert werden. Bitte telefonisch oder per E-Mail anfragen."},{status:503,headers:privateHeaders});}
}
