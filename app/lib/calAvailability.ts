import "server-only";
const user="timo-drechsler-lej6jm";
export const calEvents={onsite:"vag-codierung-vor-ort",remote:"remote-codierung"} as const;
export type CalMode=keyof typeof calEvents;
export const calLink=(mode:CalMode)=>"https://cal.com/"+user+"/"+calEvents[mode];
export async function upcomingSlots(mode:CalMode):Promise<string[]|null>{
 try{
  const now=new Date(),end=new Date(now.getTime()+14*86400000);
  const params=new URLSearchParams({username:user,eventTypeSlug:calEvents[mode],start:now.toISOString(),end:end.toISOString(),timeZone:"Europe/Berlin",format:"range"});
  const headers:Record<string,string>={"cal-api-version":"2024-09-04"};
  if(process.env.CALCOM_API_KEY)headers.Authorization="Bearer "+process.env.CALCOM_API_KEY;
  const response=await fetch("https://api.cal.com/v2/slots?"+params,{headers,next:{revalidate:60},signal:AbortSignal.timeout(6000)});
  if(!response.ok)return null;
  const result=await response.json();
  if(result.status!=="success"||!result.data||typeof result.data!=="object")return null;
  const values=Object.values(result.data).flatMap(value=>Array.isArray(value)?value:[]);
  return [...new Set<string>(values.map(value=>typeof value==="string"?value:value?.start).filter((value):value is string=>typeof value==="string"&&Date.parse(value)>now.getTime()))].sort((a,b)=>Date.parse(a)-Date.parse(b)).slice(0,3);
 }catch{return null}
}
type CalendarRow={start:string;title:string;status:string};
type CalendarGroup={count:number;more:boolean;rows:CalendarRow[]};
export async function calendarOverview():Promise<{upcoming:CalendarGroup;pending:CalendarGroup}|null>{
 const key=process.env.CALCOM_API_KEY;
 if(!key)return null;
 try{
  const load=async(status:string):Promise<CalendarGroup>=>{
   const response=await fetch("https://api.cal.com/v2/bookings?"+new URLSearchParams({status,take:"25"}),{headers:{Authorization:"Bearer "+key,"cal-api-version":"2026-05-01"},cache:"no-store",signal:AbortSignal.timeout(6000)});
   if(!response.ok)throw Error("Calendar unavailable");
   const result=await response.json();
   if(result.status!=="success"||!Array.isArray(result.data))throw Error("Invalid response");
   const rows=(result.data as unknown[]).filter((b):b is {start:string;title?:string;status?:string}=>!!b&&typeof b==="object"&&"start" in b&&typeof b.start==="string"&&Number.isFinite(Date.parse(b.start)));
   return {count:rows.length,more:!!result.pagination?.hasMore,rows:rows.slice(0,5).map((b:{start:string;title?:string;status?:string})=>({start:b.start,title:String(b.title??"Termin").slice(0,100),status:String(b.status??"")}))};
  };
  const [upcoming,pending]=await Promise.all([load("upcoming"),load("unconfirmed")]);return {upcoming,pending};
 }catch{return null}
}

/** Real Cal.com booking records, not clicks. Cursor pagination includes all statuses. */
export async function recentBookingStats(): Promise<{total:number;accepted:number;pending:number;cancelled:number;other:number}|null> {
 const key=process.env.CALCOM_API_KEY;
 if(!key)return null;
 try{
  const params=new URLSearchParams({afterCreatedAt:new Date(Date.now()-30*86400000).toISOString(),take:"100"});
  const seen=new Set<string>();
  const stats={total:0,accepted:0,pending:0,cancelled:0,other:0};
  for(let page=0;page<20;page++){
   const response=await fetch("https://api.cal.com/v2/bookings?"+params,{headers:{Authorization:"Bearer "+key,"cal-api-version":"2026-05-01"},cache:"no-store",signal:AbortSignal.timeout(6000)});
   if(!response.ok)return null;
   const result=await response.json();
   if(result.status!=="success"||!Array.isArray(result.data))return null;
   for(const booking of result.data){
    if(typeof booking?.uid!=="string"||seen.has(booking.uid))continue;
    seen.add(booking.uid);
    const status=String(booking.status??"").toLowerCase();
    stats.total++;
    if(status==="accepted"||status==="confirmed")stats.accepted++;
    else if(status==="pending"||status==="unconfirmed")stats.pending++;
    else if(status==="cancelled"||status==="canceled"||status==="rejected")stats.cancelled++;
    else stats.other++;
   }
   if(!result.pagination?.hasMore)return stats;
   if(typeof result.pagination.nextCursor!=="string"||result.pagination.nextCursor===params.get("cursor"))return null;
   params.set("cursor",result.pagination.nextCursor);
  }
  return null; // Never report a partially paginated count as complete.
 }catch{return null;}
}
