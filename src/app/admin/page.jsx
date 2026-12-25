import Admin from "./Admin";
import { api } from "./session";

export default async function AdminPage() {
  const endpoint =
    process.env.PORTFOLIO_API_URL || api.replace(/\/admin$/, "/portfolio");
  const profile = await fetch(endpoint, {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  })
    .then(async (response) =>
      response.ok ? (await response.json()).profile : null,
    )
    .catch(() => null);
  return (
    <Admin brand={{ logo: profile?.logo, background: profile?.background }} />
  );
}
