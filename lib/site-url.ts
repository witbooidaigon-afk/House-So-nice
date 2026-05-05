const DEFAULT_LOCAL_ORIGIN = "http://localhost:3000";
const CLIENT_AUTH_CALLBACK_PATH = "/client/auth/callback";

function normalizeOrigin(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  const withProtocol = /^[a-z][a-z\d+\-.]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    return new URL(withProtocol).origin;
  } catch {
    return null;
  }
}

function getForwardedOrigin(headers: Headers): string | null {
  const forwardedHost = headers.get("x-forwarded-host") ?? headers.get("host");
  const forwardedProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";

  if (!forwardedHost) {
    return null;
  }

  return normalizeOrigin(`${forwardedProto}://${forwardedHost}`);
}

export function getConfiguredSiteOrigin(): string | null {
  return (
    normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeOrigin(process.env.NEXT_PUBLIC_VERCEL_URL)
  );
}

export function getBrowserSiteOrigin(): string {
  if (typeof window !== "undefined") {
    return (
      normalizeOrigin(window.location.origin) ??
      getConfiguredSiteOrigin() ??
      DEFAULT_LOCAL_ORIGIN
    );
  }

  return getConfiguredSiteOrigin() ?? DEFAULT_LOCAL_ORIGIN;
}

export function resolveRequestOrigin(request: Pick<Request, "headers" | "url">): string {
  return (
    getForwardedOrigin(request.headers) ??
    getConfiguredSiteOrigin() ??
    normalizeOrigin(request.url) ??
    DEFAULT_LOCAL_ORIGIN
  );
}

export function getClientAuthCallbackUrl(origin: string): string {
  return `${origin}${CLIENT_AUTH_CALLBACK_PATH}`;
}

export function getClientPasswordRecoveryUrl(origin: string): string {
  return `${getClientAuthCallbackUrl(origin)}?type=recovery`;
}
