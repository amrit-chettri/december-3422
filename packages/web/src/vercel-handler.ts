import app from "./api/index";

// Vercel can pass either the original URL or the internal rewrite target.
const fetch = (request: Request) => {
  const url = new URL(request.url);
  const originalPath = url.searchParams.get("__hk_api_path");
  if (originalPath === null) return app.fetch(request);

  if (url.pathname === "/api/handler") {
    if (originalPath && !originalPath.startsWith("/")) return new Response(null, { status: 404 });
    url.pathname = `/api${originalPath}`;
    if (!/^\/api(?:\/|$)/.test(url.pathname)) return new Response(null, { status: 404 });
  }
  url.searchParams.delete("__hk_api_path");
  return app.fetch(new Request(url, request));
};

export default { fetch };
