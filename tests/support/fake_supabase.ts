// A stand-in for the whole project a game with accounts talks to: its sign-in service and its database functions
// (tests/support/fake_server.ts), answered inside the browser checks. One object is the server two browsers share.
import type { BrowserContext, Route } from '@playwright/test';
import { FakeServer } from './fake_server';

export const HOST = 'https://fake.supabase.test';
/** The code every mail carries. */
export const CODE = '424242';
const FAR = 4_102_444_800;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS', 'access-control-expose-headers': '*' };

const b64 = (v: unknown): string => Buffer.from(JSON.stringify(v)).toString('base64url');

export class FakeSupabase {
  readonly data = new FakeServer();
  private readonly ids = new Map<string, string>();
  /** Signed-out or revoked: the token is refused. */
  readonly revoked = new Set<string>();
  /** The database cannot be reached from these browsers. */
  readonly cut = new Set<BrowserContext>();
  /** Who Google says is there; null: the player turns back at Google's door. */
  google: string | null = null;
  /** Every request the game made, for checks that nothing was sent. */
  readonly calls: string[] = [];

  id(email: string): string {
    let id = this.ids.get(email);
    if (!id) this.ids.set(email, id = `00000000-0000-4000-8000-${String(this.ids.size + 1).padStart(12, '0')}`);
    return id;
  }
  head(email: string) { return this.data.account(this.id(email)).head; }

  private session(email: string): Record<string, unknown> {
    const id = this.id(email), user = { id, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
    return { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: id, email, exp: FAR })}.sig`, token_type: 'bearer', expires_in: 3600, expires_at: FAR, refresh_token: `r.${id}`, user };
  }

  async install(context: BrowserContext): Promise<void> {
    await context.route(`${HOST}/**`, r => this.answer(context, r));
  }

  private async answer(context: BrowserContext, route: Route): Promise<void> {
    const request = route.request(), url = new URL(request.url()), method = request.method();
    const reply = (status: number, body?: unknown) => route.fulfill({ status, headers: CORS, ...body === undefined ? {} : { contentType: 'application/json', body: JSON.stringify(body) } });
    if (method === 'OPTIONS') return reply(204);
    if (this.cut.has(context)) return route.abort('internetdisconnected');
    this.calls.push(`${method} ${url.pathname}`);
    const body = (request.postDataJSON() ?? {}) as Record<string, string>;
    const token = (await request.headerValue('authorization'))?.replace('Bearer ', '') ?? '';
    let claims: { sub?: string; email?: string } = {};
    try { claims = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString()); } catch { /* not a token */ }

    switch (url.pathname) {
      case '/auth/v1/authorize': {
        const back = new URL(url.searchParams.get('redirect_to')!);
        if (this.google) back.searchParams.set('code', 'one-time-code'); else back.searchParams.set('error', 'access_denied');
        // A page that sends the browser on: a redirect answered here would leave the check's own addresses.
        return route.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(back.href)})</script>` });
      }
      case '/auth/v1/otp': this.id(body.email); return reply(200, {});
      case '/auth/v1/verify':
        if (body.token !== CODE) return reply(403, { code: 403, error_code: 'otp_expired', msg: 'Token has expired or is invalid' });
        this.data.signedIn.set(this.id(body.email), Date.now() / 1000);
        return reply(200, this.session(body.email));
      case '/auth/v1/token': {
        if (url.searchParams.get('grant_type') === 'pkce') return this.google && body.auth_code === 'one-time-code' && body.code_verifier ? reply(200, this.session(this.google)) : reply(400, { code: 400, msg: 'invalid flow state' });
        const email = [...this.ids].find(([, id]) => `r.${id}` === body.refresh_token)?.[0];
        return email && !this.revoked.has(email) ? reply(200, this.session(email)) : reply(400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' });
      }
      case '/auth/v1/user': return claims.sub ? reply(200, this.session(claims.email!).user) : reply(401, {});
      case '/auth/v1/logout': return reply(204);
      default: {
        const name = url.pathname.startsWith('/rest/v1/rpc/') ? url.pathname.slice('/rest/v1/rpc/'.length) : null;
        if (!name) return reply(404, {});
        const got = this.data.rpc(claims.sub && !this.revoked.has(claims.email!) ? claims.sub : null, name, body);
        return 'error' in got ? reply(got.error.status, { message: got.error.message }) : reply(200, got.data);
      }
    }
  }
}
