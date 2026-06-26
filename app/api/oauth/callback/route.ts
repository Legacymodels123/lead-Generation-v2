import { NextRequest, NextResponse } from "next/server";
import { exchangeHubspotCode, HUBSPOT_SCOPES } from "@/lib/hubspot/oauth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const error = request.nextUrl.searchParams.get("error");

  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }
  if (!code || !state) {
    return NextResponse.json({ error: "Missing code or state" }, { status: 400 });
  }

  let workspaceId: string;
  let nonce: string;
  try {
    const decoded = JSON.parse(Buffer.from(state, "base64url").toString("utf8"));
    workspaceId = decoded.workspaceId;
    nonce = decoded.nonce;
  } catch {
    return NextResponse.json({ error: "Invalid state" }, { status: 400 });
  }

  const expectedNonce = request.cookies.get("hubspot_oauth_nonce")?.value;
  if (!expectedNonce || expectedNonce !== nonce) {
    return NextResponse.json({ error: "State mismatch" }, { status: 400 });
  }

  const tokens = await exchangeHubspotCode(code);

  const supabase = createAdminClient();
  const { error: dbError } = await supabase
    .from("provider_connections")
    .upsert(
      {
        workspace_id: workspaceId,
        provider: "hubspot",
        status: "connected",
        encrypted_access_token: tokens.access_token,
        encrypted_refresh_token: tokens.refresh_token,
        scopes: HUBSPOT_SCOPES.join(" "),
        metadata: { expires_in: tokens.expires_in, token_type: tokens.token_type, connected_at: new Date().toISOString() },
        last_checked_at: new Date().toISOString(),
      },
      { onConflict: "workspace_id,provider" }
    );

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  const response = NextResponse.redirect(new URL("/settings?hubspot=connected", request.url));
  response.cookies.delete("hubspot_oauth_nonce");
  return response;
}
