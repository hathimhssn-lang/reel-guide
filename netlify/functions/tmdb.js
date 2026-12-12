// Netlify function: adds your private TMDB token and forwards allowed requests.
// Set TMDB_TOKEN in Netlify > Site configuration > Environment variables.
exports.handler = async (event) => {
  const p = event.queryStringParameters || {};
  const path = p.path || "";
  const allowed = /^\/(search\/movie|movie\/popular|movie\/\d+|movie\/\d+\/watch\/providers|movie\/\d+\/reviews)$/;
  if (!allowed.test(path)) return { statusCode: 400, body: "Path not allowed" };
  if (!process.env.TMDB_TOKEN) return { statusCode: 500, body: "TMDB_TOKEN is not set" };

  const qs = new URLSearchParams({ language: "en-US" });
  if (p.query) qs.set("query", p.query);
  if (p.page) qs.set("page", p.page);

  const r = await fetch(`https://api.themoviedb.org/3${path}?${qs}`, {
    headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}`, accept: "application/json" }
  });
  return {
    statusCode: r.status,
    headers: { "content-type": "application/json", "cache-control": "public, max-age=600" },
    body: await r.text()
  };
};
