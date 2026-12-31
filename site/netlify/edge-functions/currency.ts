import type { Context } from "https://edge.netlify.com";

/**
 * Carry a visitor's chosen currency into the HTML itself.
 *
 * EVERY PAGE OPENS IN DOLLARS, for every visitor. Until 2026-12-31 this chose
 * a currency from the visitor's country and from the page. It no longer looks
 * at either: the only input is the choice the visitor made in the switch.
 *
 * WHY REWRITE THE RESPONSE rather than let the browser decide. The site is a
 * static build, so there is no per-request render. Stamping the attribute on
 * <html> at the edge means a returning visitor's markup arrives in their
 * currency, rather than showing dollars and then changing.
 *
 * NOTHING IS HIDDEN FROM CRAWLERS. Every price appears in the page markup in
 * all three currencies ("$1,800 / AED 6,500 / £1,400") whatever this sets.
 */
const COOKIE = "brandure_cur";
const VALID = new Set(["usd", "aed", "gbp"]);

export default async function (request: Request, context: Context) {
  const response = await context.next();

  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("text/html")) return response;

  const chosen = request.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.split("=")[1];

  const currency = VALID.has(chosen ?? "") ? chosen : "usd";

  const html = await response.text();
  /* The build emits data-cur="usd" as the default, so this is a swap rather
     than an insertion — if the attribute is ever missing, the page still works
     and simply shows the build-time default. */
  const out = html.replace(
    /(<html[^>]*?)\sdata-cur="(?:aed|gbp|usd)"/i,
    `$1 data-cur="${currency}"`,
  );

  const headers = new Headers(response.headers);
  headers.set("x-brandure-currency", currency);
  /* The stored choice affects the markup, so shared caches must not serve one
     visitor's currency to another. */
  headers.append("vary", "cookie");
  return new Response(out, { status: response.status, headers });
}

export const config = { path: "/*" };
