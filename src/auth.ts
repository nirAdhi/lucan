import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { authConfig } from "@/auth.config";
import { clientIp, createLimiter } from "@/lib/requestGuard";

/**
 * Single practice-admin login (PRD Phase 2 admin CMS). One username/password pair from
 * environment variables - no user table, no OAuth, no multi-user roles, because this is a
 * one-practice site with one operator.
 *
 * This file (unlike auth.config.ts) uses node:crypto, so it must only be imported from
 * Node-runtime code - the API route, Server Actions and Server Components. Never import it
 * from src/middleware.ts, which runs on the Edge runtime and doesn't have node:crypto.
 *
 * What protects the login:
 *  - Guessing is throttled: 5 wrong attempts from one address locks that address out for
 *    15 minutes, and 30 wrong attempts from anywhere locks the login for everyone for 15
 *    minutes (so spreading guesses across many addresses does not help). Both limits sit
 *    in authorize(), so they cover the login form AND the raw Auth.js endpoint.
 *  - Every failure is logged with the address it came from.
 *  - The password can be stored as a scrypt hash (ADMIN_PASSWORD_HASH) instead of in the
 *    clear - see hashAdminPassword below for how to make one.
 *  - Comparisons are constant-time, so the check leaks nothing about how close a guess was.
 *  - Sessions carry a fingerprint of the password. Change the password and every existing
 *    session stops working (lib/admin.ts checks it), not just new logins.
 */

const perAddress = createLimiter({ windowMs: 15 * 60_000, max: 5 });
const everyone = createLimiter({ windowMs: 15 * 60_000, max: 30, maxKeys: 4 });
const GLOBAL_KEY = "all";

function safeEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

/**
 * ADMIN_PASSWORD_HASH format: "scrypt:<salt hex>:<hash hex>". Make one with:
 *
 *   node -e "const c=require('crypto');const s=c.randomBytes(16);console.log('scrypt:'+s.toString('hex')+':'+c.scryptSync(process.argv[1],s,64).toString('hex'))" "your password"
 *
 * scrypt is deliberately slow and memory-hungry, so a stolen hash cannot be brute-forced
 * the way a plain SHA-256 can.
 */
function passwordMatches(password: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (stored) {
    const [scheme, saltHex, hashHex] = stored.split(":");
    if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }
  const plain = process.env.ADMIN_PASSWORD;
  return Boolean(plain) && safeEqual(password, plain as string);
}

/**
 * Changes whenever the admin password (or AUTH_SECRET) changes. Stored in the session
 * token at login and compared on every admin request, so old sessions die with the old
 * password.
 */
export function passwordFingerprint(): string {
  const secret = process.env.AUTH_SECRET ?? "";
  const password = process.env.ADMIN_PASSWORD_HASH ?? process.env.ADMIN_PASSWORD ?? "";
  return createHash("sha256").update(`${secret}|${password}`).digest("hex").slice(0, 20);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    jwt({ token, user }) {
      // `user` is only present at sign-in: stamp the token once, then leave it alone.
      if (user) token.pv = passwordFingerprint();
      return token;
    },
    session({ session, token }) {
      (session as { pv?: unknown }).pv = token.pv;
      return session;
    },
  },
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      authorize(credentials, request) {
        const expectedUser = process.env.ADMIN_USERNAME;
        if (!expectedUser || (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH)) return null;

        const address = clientIp(request.headers);
        if (perAddress.blocked(address) || everyone.blocked(GLOBAL_KEY)) {
          console.warn(`[auth] login refused: too many failed attempts (from ${address})`);
          return null;
        }

        const username = typeof credentials?.username === "string" ? credentials.username.slice(0, 200) : "";
        const password = typeof credentials?.password === "string" ? credentials.password.slice(0, 500) : "";

        // Both checks always run, so the time taken does not reveal whether the username
        // was right.
        const userOk = safeEqual(username, expectedUser);
        const passOk = password.length > 0 && passwordMatches(password);

        if (userOk && passOk) {
          perAddress.reset(address);
          return { id: "admin", name: "Practice admin" };
        }

        perAddress.hit(address);
        everyone.hit(GLOBAL_KEY);
        console.warn(`[auth] failed admin login (from ${address})`);
        return null;
      },
    }),
  ],
});
