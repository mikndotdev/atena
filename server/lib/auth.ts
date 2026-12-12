import { createRemoteJWKSet, jwtVerify } from "jose";
import { HTTPError, type H3Event } from "nitro";
import { useRuntimeConfig } from "nitro/runtime-config";

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

/** Verifies the Logto access token on the request and returns the user's ID. */
export async function requireUserId(event: H3Event) {
  const { logtoEndpoint, logtoApiResource } = useRuntimeConfig();
  const token = event.req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new HTTPError("Missing access token", { status: 401 });

  jwks ??= createRemoteJWKSet(new URL(`${logtoEndpoint}/oidc/jwks`));
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: `${logtoEndpoint}/oidc`,
      audience: logtoApiResource,
    });
    if (!payload.sub) throw new Error("Token has no subject");
    return payload.sub;
  } catch {
    throw new HTTPError("Invalid access token", { status: 401 });
  }
}
