export function buildHashtags({
  name, tld, type
}: { name: string; tld: string; type: string }) {
  const base = ["#domains", "#doma", `#${tld}`, "#web3"];
  if (type === "listing") base.push("#forsale");
  if (type === "trend")   base.push("#trending");
  return Array.from(new Set(base));
}
