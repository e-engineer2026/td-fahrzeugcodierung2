import { NextResponse } from "next/server";
import { isGuideAdmin } from "../../../../lib/guideAdmin";
import { SEO_ORIGIN } from "../../../../lib/indexNowConfig";
import { disconnectGsc } from "../../../../lib/searchConsoleOAuth";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== SEO_ORIGIN || !(await isGuideAdmin())) return new Response("Forbidden",{status:403});
  await disconnectGsc();
  return NextResponse.redirect(SEO_ORIGIN+"/konto/seo?google=disconnected",303);
}
