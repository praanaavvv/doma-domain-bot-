export type NameItem = {
  name: string;
  tld: string;
  statistics?: { views?: number; favorites?: number } | null;
  listings?: { price: string; currency: { symbol: string } }[] | null;
  offers?: { price: string; currency: { symbol: string } }[] | null;
};

const TLD_WEIGHTS: Record<string, number> = {
  com: 1.0, io: 0.9, xyz: 0.8, ai: 1.0, eth: 0.7, domo: 0.6
};

export function scoreDomain(n: NameItem) {
  const w = TLD_WEIGHTS[n.tld] ?? 0.5;
  const views = n.statistics?.views ?? 0;
  const favs  = n.statistics?.favorites ?? 0;
  const hasListing = (n.listings?.length ?? 0) > 0;
  const hasOffer   = (n.offers?.length ?? 0) > 0;

  let score = w * 50
    + Math.min(30, Math.log10(views + 1) * 10)
    + Math.min(10, Math.log10(favs + 1) * 5)
    + (hasListing ? 10 : 0)
    + (hasOffer ? 5 : 0);

  return Math.round(score);
}

export function rankDomains(items: NameItem[], minScore = 60, tlds?: string[]) {
  const filtered = items.filter(i => (!tlds || tlds.includes(i.tld)));
  return filtered
    .map(d => ({ d, score: scoreDomain(d) }))
    .filter(x => x.score >= minScore)
    .sort((a,b) => b.score - a.score);
}
