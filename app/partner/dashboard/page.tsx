import {auth} from "@clerk/nextjs/server";
import {redirect} from "next/navigation";
import Portal from "../Portal";
export const metadata={robots:{index:false,follow:false}};
export default async function Dashboard(){
  const {userId}=await auth();
  if(!userId) redirect("/sign-in?redirect_url=%2Fpartner%2Fdashboard");
  return <Portal/>;
}
