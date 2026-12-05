import { NextResponse } from "next/server";
import { upcomingSlots } from "../../lib/calAvailability";
export const dynamic="force-dynamic";
export async function GET(){
 const [onsite,remote]=await Promise.all([upcomingSlots("onsite"),upcomingSlots("remote")]);
 return NextResponse.json({onsite,remote},{headers:{"Cache-Control":"public, max-age=30, stale-while-revalidate=30"}});
}
