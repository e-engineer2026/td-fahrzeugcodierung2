import { permanentRedirect } from "next/navigation";

type Params = {brand?:string;model?:string;year?:string;q?:string;mode?:string};
export default async function RetrofitCompatibilityPage({searchParams}:{searchParams:Promise<Params>}) {
  const values=await searchParams;
  const query=new URLSearchParams();
  for(const key of ["brand","model","year","mode","q"] as const){
    const value=values[key];
    if(typeof value==="string"&&value.trim())query.set(key,value.trim().slice(0,100));
  }
  permanentRedirect("/"+(query.size?"?"+query.toString():"")+"#nachruestungen");
}
