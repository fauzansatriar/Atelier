const origin = "https://fauzansatriar.github.io";
const categories = new Map([
  ["face", "studio face portrait"],
  ["top", "fashion top shirt"],
  ["outer", "outerwear jacket"],
  ["bottom", "fashion pants skirt"],
  ["shoes", "footwear shoes"]
]);

const query = `query AtelierSearch($term: String!) {
  searchElements(searchTerm: $term, filters: {contentType: IMAGE}, meta: {pageSize: 20}) {
    items {
      id
      generatedCaption { text }
      ... on MediaElementTile {
        media { __typename url notSafeForWorkStatus }
      }
      ... on ProductElementTile {
        media { __typename url notSafeForWorkStatus }
      }
    }
  }
}`;

function normalize(item) {
  const media = item.media;
  if (media?.__typename !== "StaticImage" || media.notSafeForWorkStatus !== "SAFE") return null;
  if (!/^\d+$/.test(String(item.id))) return null;
  const match = /^https:\/\/cdn\.cosmos\.so\/([a-f0-9-]{36})(?:\?|$)/i.exec(media.url);
  if (!match) return null;
  return {
    id: String(item.id),
    image: match[1],
    caption: String(item.generatedCaption?.text || "").slice(0, 160)
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    };
    const respond = (body, status = 200) => Response.json(body, { status, headers });
    if (url.pathname !== "/search") return respond({ error: "not_found" }, 404);
    if (request.method !== "GET") return respond({ error: "method" }, 405);
    if (request.headers.get("Origin") !== origin) return respond({ error: "origin" }, 403);

    const category = categories.get(url.searchParams.get("category"));
    const keyword = url.searchParams.get("q")?.trim() ?? "";
    if (!category || keyword.length > 80) return respond({ error: "input" }, 400);

    const key = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!(await env.SEARCH_LIMIT.limit({ key })).success) return respond({ error: "limit" }, 429);

    try {
      const upstream = await fetch("https://api.cosmos.so/graphql?q=AtelierSearch", {
        method: "POST",
        redirect: "manual",
        headers: {
          "Content-Type": "application/json",
          "x-client-name": "cosmos-web",
          "Origin": "https://www.cosmos.so",
          "Referer": "https://www.cosmos.so/"
        },
        body: JSON.stringify({
          operationName: "AtelierSearch",
          query,
          variables: { term: [keyword, category].filter(Boolean).join(" ") }
        }),
        signal: AbortSignal.timeout(8000)
      });
      if (!upstream.ok) {
        console.warn("Cosmos upstream HTTP", upstream.status);
        return respond({ error: "upstream" }, 502);
      }
      const body = await upstream.json();
      const items = body.data?.searchElements?.items;
      if (body.errors?.length || !Array.isArray(items)) {
        console.warn("Cosmos returned an unexpected GraphQL response.");
        return respond({ error: "upstream" }, 502);
      }
      return respond({ items: items.map(normalize).filter(Boolean) });
    } catch (error) {
      console.warn("Cosmos request failed", error.name);
      return respond({ error: "upstream" }, 502);
    }
  }
};
