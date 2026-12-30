import { clerkMiddleware } from "@clerk/nextjs/server";

// Only account-related routes need server-side authentication. Public pages,
// sitemaps, assets and webhooks must not enter Clerk's session handshake.
// Account API handlers still verify auth() before accessing any user data.
export default clerkMiddleware({
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
});

export const config = {
  matcher: [
    "/konto/:path*",
    "/sign-in/:path*",
    "/sign-up/:path*",
    "/api/partner/:path*",
    "/partner/:path*",
    "/api/account/:path*",
    "/api/saved-vehicles/:path*",
    "/api/customer-requests/:path*",
    "/api/guide-shop/:path*",
    "/codieranleitungen/golf7-vze/:path*",
    "/codieranleitungen/vze-modelle/:path*",
    "/codieranleitungen/mqb-assistenten/:path*",
    "/codieranleitungen/dokument",
  ],
};
