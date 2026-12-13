import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const publicApi = "https://zuolingo-api.onrender.com";

function resolveOrigin(): string {
  // This free Render API accepts traffic at its public URL.
  if (process.env.RENDER_EXTERNAL_HOSTNAME === "zuolingo-web.onrender.com") {
    return publicApi;
  }
  const raw = process.env.API_ORIGIN?.trim();
  if (!raw) {
    return process.env.NODE_ENV === "production"
      ? publicApi
      : "http://127.0.0.1:8013";
  }
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return raw.includes(".") ? `https://${raw}` : `http://${raw}`;
}

async function proxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const search = req.nextUrl.search;
  const suffix = `/api/${path.join("/")}${search}`;
  const primary = resolveOrigin().replace(/\/$/, "");

  const headers = new Headers();
  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  const body =
    req.method === "GET" || req.method === "HEAD"
      ? undefined
      : await req.arrayBuffer();

  let upstream: Response;
  try {
    upstream = await fetch(`${primary}${suffix}`, {
      method: req.method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    const code = cause && typeof cause === "object" && "code" in cause ? cause.code : "FETCH_FAILED";
    console.error("Zuolingo API connection failed", { code });
    return Response.json({ detail: "Backend API is unreachable." }, { status: 502 });
  }

  const outHeaders = new Headers({ "Cache-Control": "private, no-store" });
  const resType = upstream.headers.get("content-type");
  if (resType) outHeaders.set("content-type", resType);

  const setCookies =
    typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : [];
  for (const c of setCookies) {
    outHeaders.append("set-cookie", c);
  }
  if (!setCookies.length) {
    const singleCookie = upstream.headers.get("set-cookie");
    if (singleCookie) outHeaders.set("set-cookie", singleCookie);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: outHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
export const PATCH = proxy;
