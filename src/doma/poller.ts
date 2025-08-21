import { env } from "../config";
import { logger } from "../logger";

export type PollEvent = {
  id: string;
  type: string;
  payload: unknown;
  createdAt: string;
};

export async function pollDomaEvents(since?: string): Promise<PollEvent[]> {
  const body = { since, finalizedOnly: true };
  const res = await fetch(env.DOMA_POLL_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Api-Key": env.DOMA_API_KEY
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Poll API ${res.status}: ${text}`);
  }
  const json = (await res.json()) as { events?: PollEvent[] };
  return json.events ?? [];
}

export async function ackDomaEvents(ids: string[]) {
  if (!ids.length) return;
  try {
    await fetch(`${env.DOMA_POLL_API_URL}/ack`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Api-Key": env.DOMA_API_KEY
      },
      body: JSON.stringify({ eventIds: ids })
    });
  } catch (e) {
    logger.warn({ err: e }, "Failed to ACK events");
  }
}
