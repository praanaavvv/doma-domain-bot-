import { domaGql, NAMES_QUERY } from "./doma/subgraph";
import { ackDomaEvents, pollDomaEvents } from "./doma/poller";
import { rankDomains, NameItem } from "./doma/analyzer";
import { composeTweet } from "./twitter/templates";
import { postQueue } from "./jobs/queue";
import { logger } from "./logger";

let since: string | undefined;

export async function indexerTick() {
  const events = await pollDomaEvents(since);
  if (events.length) {
    since = events.at(-1)!.createdAt;
    logger.debug({ count: events.length }, "Doma events polled");
  }

  const data = await domaGql.request(NAMES_QUERY, {
    take: 25,
    skip: 0,
    tlds: null,
    sortOrder: "DESC"
  });

  const items = (data?.names?.items ?? []) as NameItem[];
  const ranked = rankDomains(items, 65);

  for (const { d, score } of ranked.slice(0, 5)) {
    const text = composeTweet({
      name: d.name,
      tld: d.tld,
      score,
      price: d.listings?.[0]?.price,
      currency: d.listings?.[0]?.currency?.symbol,
      type: (d.listings?.length ?? 0) > 0 ? "listing" : "trend"
    });

    const priority = Math.max(1, 10 - Math.floor(score / 10));
    await postQueue.add(
      "post",
      { kind: "tweet", priority, text },
      { priority, attempts: 3, backoff: { type: "exponential", delay: 30000 } }
    );
  }

  await ackDomaEvents(events.map((e) => e.id));
}

export function startIndexer(intervalMs = 30000) {
  const run = async () => {
    try {
      await indexerTick();
    } catch (e) {
      logger.error({ err: e }, "Indexer tick failed");
    }
  };
  run();
  const id = setInterval(run, intervalMs);
  return () => clearInterval(id);
}
