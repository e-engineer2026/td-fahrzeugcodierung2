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
