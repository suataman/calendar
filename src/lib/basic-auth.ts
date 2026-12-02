export type BasicAuthConfig = {
  user: string | undefined;
  password: string | undefined;
  isProduction: boolean;
};

export type BasicAuthResult = "allow" | "challenge" | "misconfigured";

// Compares every character so response time does not leak how much matched.
function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function parseHeader(
  header: string | null,
): { user: string; password: string } | null {
  if (!header?.startsWith("Basic ")) return null;
  let decoded: string;
  try {
    decoded = atob(header.slice("Basic ".length).trim());
  } catch {
    return null;
  }
  const separator = decoded.indexOf(":");
  if (separator === -1) return null;
  return {
    user: decoded.slice(0, separator),
    password: decoded.slice(separator + 1),
  };
}

export function checkBasicAuth(
  authorizationHeader: string | null,
  config: BasicAuthConfig,
): BasicAuthResult {
  if (!config.user || !config.password) {
    // Fail closed in production so a missing env var never exposes the data.
    return config.isProduction ? "misconfigured" : "allow";
  }
  const credentials = parseHeader(authorizationHeader);
  if (!credentials) return "challenge";
  const userOk = safeEqual(credentials.user, config.user);
  const passwordOk = safeEqual(credentials.password, config.password);
  return userOk && passwordOk ? "allow" : "challenge";
}
