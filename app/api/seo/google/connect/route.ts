import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { isGuideAdmin } from "../../../../lib/guideAdmin";
import { SEO_ORIGIN } from "../../../../lib/indexNowConfig";
import { encryptGsc } from "../../../../lib/gscOAuthCrypto";
import { GSC_CALLBACK, GSC_COOKIE, GSC_SCOPE, gscOAuthReady } from "../../../../lib/searchConsoleOAuth";

export const runtime = "nodejs";
export async function POST(request: Request) {
  if (request.headers.get("origin") !== SEO_ORIGIN || !(await isGuideAdmin())) return new Response("Forbidden", {status:403});
  if (!gscOAuthReady()) return NextResponse.redirect(SEO_ORIGIN + "/konto/seo?google=setup", 303);
  const {userId} = await auth();
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  (await cookies()).set(GSC_COOKIE, encryptGsc(JSON.stringify({state, verifier, userId, expires: Date.now()+600000}), "gsc-state"), {
    httpOnly:true, secure:true, sameSite:"lax", path:"/", maxAge:600,
  });
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({client_id:process.env.GSC_OAUTH_CLIENT_ID!,redirect_uri:GSC_CALLBACK,
    response_type:"code",scope:GSC_SCOPE,access_type:"offline",prompt:"consent select_account",state,
    code_challenge:createHash("sha256").update(verifier).digest("base64url"),code_challenge_method:"S256"}).toString();
  const response = NextResponse.redirect(url,303);
  response.headers.set("Cache-Control","no-store");
  return response;
}
