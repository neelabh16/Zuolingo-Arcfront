import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

function resolveOrigin(): string {
  const raw = process.env.API_ORIGIN?.trim();
  if (!raw) {
    return process.env.NODE_ENV === "production"
      ? "https://zuolingo-api.onrender.com"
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
  const fallback = "https://zuolingo-api.onrender.com";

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
      redirect: "manual",
    });
  } catch {
    if (primary !== fallback && process.env.NODE_ENV === "production") {
      upstream = await fetch(`${fallback}${suffix}`, {
        method: req.method,
        headers,
        body,
        redirect: "manual",
      });
    } else {
      return Response.json(
        { detail: "Backend API is unreachable." },
        { status: 502 },
      );
    }
  }

  const outHeaders = new Headers();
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
