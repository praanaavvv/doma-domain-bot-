import { buildHashtags } from "../utils/hashtags";

export function composeTweet(o: {
  name: string; tld: string; score: number;
  price?: string; currency?: string; type: "listing"|"offer"|"mint"|"trend";
}) {
  const title = o.type === "listing" ? "Listed"
             : o.type === "offer"   ? "New Offer"
             : o.type === "mint"    ? "Minted"
             : "Trending";

  const core = `${title}: ${o.name}.${o.tld}`;
  const price = o.price ? ` — ${o.price}${o.currency ? " " + o.currency : ""}` : "";
  const badge = ` (score ${o.score})`;
  const tags = buildHashtags({ name: o.name, tld: o.tld, type: o.type });

  let text = `${core}${price}${badge}\n${tags.join(" ")}`;
  return text.slice(0, 280);
}
