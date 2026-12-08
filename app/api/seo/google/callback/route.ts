import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isGuideAdmin } from "../../../../lib/guideAdmin";
import { SEO_ORIGIN } from "../../../../lib/indexNowConfig";
import { decryptGsc } from "../../../../lib/gscOAuthCrypto";
import { GSC_CALLBACK, GSC_COOKIE, GSC_SCOPE, gscOAuthReady, gscProperty, gscTokenRequest, saveGscConnection } from "../../../../lib/searchConsoleOAuth";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const jar = await cookies();
  const stored = jar.get(GSC_COOKIE)?.value;
  jar.delete(GSC_COOKIE);
  function finish(status: string) {
    const response = NextResponse.redirect(SEO_ORIGIN + "/konto/seo?google=" + status,303);
    response.headers.set("Cache-Control","no-store");
    response.headers.set("Referrer-Policy","no-referrer");
    return response;
  }
  if (!(await isGuideAdmin()) || !gscOAuthReady()) return finish("denied");
  try {
    const params = new URL(request.url).searchParams;
    if (!stored) return finish("expired");
    const pending = JSON.parse(decryptGsc(stored,"gsc-state"));
    const {userId} = await auth();
    if (pending.userId !== userId || pending.expires < Date.now() || !params.get("state") || params.get("state") !== pending.state) return finish("expired");
    if (params.has("error")) return finish("denied");
    const code = params.get("code");
    if (!code) return finish("failed");
    const data = await gscTokenRequest({grant_type:"authorization_code",code,redirect_uri:GSC_CALLBACK,code_verifier:pending.verifier});
    if (!data.access_token || !data.refresh_token || !data.scope?.split(" ").includes(GSC_SCOPE)) return finish("failed");
    // Verify access to this exact property before replacing an existing connection.
    const site = await fetch("https://www.googleapis.com/webmasters/v3/sites/"+encodeURIComponent(gscProperty()), {
      headers:{Authorization:"Bearer "+data.access_token},cache:"no-store",signal:AbortSignal.timeout(10000),
    });
    if (!site.ok) return finish("property");
    const detail = await site.json() as {permissionLevel?:string};
    if (!detail.permissionLevel || detail.permissionLevel === "siteUnverifiedUser") return finish("property");
    await saveGscConnection(data.refresh_token);
    return finish("connected");
  } catch { return finish("failed"); }
}
