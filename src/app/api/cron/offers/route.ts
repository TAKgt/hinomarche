import { cronJsonResponse, isAuthorizedCronRequest } from "@/lib/cron-auth";
import { getOfferTargets, saveOfferUpdate } from "@/lib/db";
import { refreshOffers } from "@/lib/offer-refresh";
import { fetchRakutenOffer } from "@/lib/rakuten";

export const maxDuration = 60;
export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return cronJsonResponse({ error: "unauthorized" }, 401);
  }
  const deadline = Date.now() + 55_000;
  try {
    const targets = await getOfferTargets(new Date());
    const counts = await refreshOffers(targets, fetchRakutenOffer, saveOfferUpdate, deadline);
    return cronJsonResponse(counts, counts.errors > 0 ? 502 : 200);
  } catch {
    return cronJsonResponse({ error: "offer refresh failed" }, 500);
  }
}
