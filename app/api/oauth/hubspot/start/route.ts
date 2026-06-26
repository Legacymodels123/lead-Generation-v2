import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { buildHubspotAuthorizeUrl } from "@/lib/hubspot/oauth";

export async function GET(request: NextRequest) {
  const workspaceId = request.nextUrl.searchParams.get("workspaceId");
  if (!workspaceId) {
    return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
  }

  const nonce = randomUUID();
  const state = Buffer.from(JSON.stringify({ workspaceId, nonce })).toString("base64url");

  const response = NextResponse.redirect(buildHubspotAuthorizeUrl(state));
  response.cookies.set("hubspot_oauth_nonce", nonce, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
  });
  return response;
}
