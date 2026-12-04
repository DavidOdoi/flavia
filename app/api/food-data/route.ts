import { searchFoodIndex } from "@/data/food-index.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") ?? "").trim().slice(0, 100);
  const source = params.get("source") ?? "all";
  const preparation = params.get("preparation") ?? "all";
  const category = (params.get("category") ?? "").slice(0, 160);
  const requestedPage = Number(params.get("page") ?? "0");
  const page = Number.isInteger(requestedPage) && requestedPage >= 0 ? Math.min(requestedPage, 100) : 0;
  try {
    return Response.json(searchFoodIndex({ query, source, preparation, category, page }), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ available: false, records: [], more: false, categories: [] }, { status: 503 });
  }
}
