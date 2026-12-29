import {
  get,
  issueSignedToken,
  presignUrl,
  type IssuedSignedToken,
} from "@vercel/blob";
import { type NextRequest, NextResponse } from "next/server";
import { CASE_STUDIES } from "@/data/caseStudies";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour delegation token
const TOKEN_REFRESH_BUFFER_MS = 10 * 60 * 1000; // refresh when < 10 min remain
const PRESIGNED_URL_TTL_MS = 30 * 60 * 1000; // 30 minutes per video playback session

let cachedSignedToken: IssuedSignedToken | null = null;
let inFlightTokenPromise: Promise<IssuedSignedToken> | null = null;

function extractNormalizedPathname(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const rawPath =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? new URL(trimmed).pathname.replace(/^\/+/, "")
        : trimmed.replace(/^\/+/, "");
    return decodeURIComponent(rawPath);
  } catch {
    return null;
  }
}

interface AllowedVideoEntry {
  pathname: string;
  blobUrl: string;
}

const ALLOWED_VIDEOS = new Map<string, AllowedVideoEntry>();

for (const study of CASE_STUDIES) {
  try {
    const parsedVideoUrl = new URL(study.videoUrl, "https://saiflatif.me");
    const rawBlobParam = parsedVideoUrl.searchParams.get("pathname");
    if (!rawBlobParam) continue;

    const normalizedPathname = extractNormalizedPathname(rawBlobParam);
    if (!normalizedPathname) continue;

    const blobUrl =
      rawBlobParam.startsWith("http://") || rawBlobParam.startsWith("https://")
        ? rawBlobParam
        : normalizedPathname;

    ALLOWED_VIDEOS.set(normalizedPathname, {
      pathname: normalizedPathname,
      blobUrl,
    });
  } catch {
    // Ignore malformed static entries
  }
}

async function getDelegationToken(): Promise<IssuedSignedToken> {
  if (
    cachedSignedToken &&
    cachedSignedToken.validUntil - Date.now() > TOKEN_REFRESH_BUFFER_MS
  ) {
    return cachedSignedToken;
  }

  if (!inFlightTokenPromise) {
    inFlightTokenPromise = issueSignedToken({
      pathname: "*",
      operations: ["get", "head"],
      validUntil: Date.now() + TOKEN_TTL_MS,
    })
      .then((token) => {
        cachedSignedToken = token;
        return token;
      })
      .finally(() => {
        inFlightTokenPromise = null;
      });
  }

  return inFlightTokenPromise;
}

async function proxyFallback(
  request: NextRequest,
  entry: AllowedVideoEntry,
  method: "GET" | "HEAD"
): Promise<NextResponse> {
  const range = request.headers.get("range");

  const result = await get(entry.pathname, {
    access: "private",
    headers: range ? { Range: range } : undefined,
  });

  if (result === null || result.statusCode !== 200) {
    return new NextResponse("Not found", { status: 404 });
  }

  const contentRange = result.headers.get("content-range");
  const contentLength = result.headers.get("content-length");
  const etag = result.headers.get("etag") || result.blob.etag;
  const status = range && contentRange ? 206 : 200;

  const headers = new Headers({
    "Content-Type": result.blob.contentType || "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
  });

  if (contentRange) headers.set("Content-Range", contentRange);
  if (contentLength) headers.set("Content-Length", contentLength);
  if (etag) headers.set("ETag", etag);

  if (method === "HEAD") {
    await result.stream.cancel().catch(() => {});
    return new NextResponse(null, { status, headers });
  }

  return new NextResponse(result.stream, { status, headers });
}

async function handleVideoRequest(
  request: NextRequest,
  method: "GET" | "HEAD"
): Promise<NextResponse> {
  const rawPathname = request.nextUrl.searchParams.get("pathname");
  if (!rawPathname) {
    return NextResponse.json({ error: "Missing pathname" }, { status: 400 });
  }

  const normalizedPathname = extractNormalizedPathname(rawPathname);
  const allowedEntry = normalizedPathname
    ? ALLOWED_VIDEOS.get(normalizedPathname)
    : undefined;

  if (!allowedEntry) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const signedToken = await getDelegationToken();
    const { presignedUrl } = await presignUrl(signedToken, {
      operation: method === "HEAD" ? "head" : "get",
      pathname: allowedEntry.pathname,
      access: "private",
      validUntil: Math.min(
        Date.now() + PRESIGNED_URL_TTL_MS,
        signedToken.validUntil
      ),
    });

    return NextResponse.redirect(presignedUrl, {
      status: 307,
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (presignError) {
    console.warn(
      "Vercel Blob presignUrl failed, falling back to range-aware proxy:",
      presignError
    );

    try {
      return await proxyFallback(request, allowedEntry, method);
    } catch (fallbackError) {
      console.error("Vercel Blob video fallback error:", fallbackError);
      return NextResponse.json(
        { error: "Internal Server Error" },
        { status: 500 }
      );
    }
  }
}

export async function GET(request: NextRequest) {
  return handleVideoRequest(request, "GET");
}

export async function HEAD(request: NextRequest) {
  return handleVideoRequest(request, "HEAD");
}
