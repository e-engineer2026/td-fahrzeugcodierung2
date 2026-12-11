import "server-only";
import {shopDatabase} from "./guideShopDb";
export type BusinessRating={rating:number;count:number;checkedAt:string};
export const lastKnownRating:BusinessRating={rating:5,count:10,checkedAt:"2026-12-05"};
export async function ratingDatabase(){
 const sql=shopDatabase();
 await sql`CREATE TABLE IF NOT EXISTS td_business_rating(id text PRIMARY KEY,rating numeric(2,1) NOT NULL CHECK(rating>=1 AND rating<=5),review_count integer NOT NULL CHECK(review_count>0),checked_at date NOT NULL)`;
 return sql;
}
export async function businessRating():Promise<BusinessRating>{
 if(process.env.VERCEL_ENV!=="production")return lastKnownRating;
 try{
  const sql=await ratingDatabase();
  const [row]=await sql`SELECT rating,review_count,checked_at::text AS checked_at FROM td_business_rating WHERE id='google'`;
  if(row)return {rating:Number(row.rating),count:Number(row.review_count),checkedAt:String(row.checked_at)};
 }catch{}
 return lastKnownRating;
}
