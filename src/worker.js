import { onRequest } from "../functions/api/[[path]].js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      let path;
      try { path = url.pathname.slice(5).split("/").filter(Boolean).map(decodeURIComponent); }
      catch { return new Response("requisição inválida", { status: 400 }); }
      return onRequest({ request, env, params: { path }, waitUntil: (p) => ctx.waitUntil(p) });
    }
    return env.ASSETS.fetch(request);
  },
};
