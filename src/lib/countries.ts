/** Countries offered in the shipment Origin/Destination selectors (Balkans + Europe). */
export const COUNTRIES = [
  // Balkans
  { code: "AL", name: "Albania" },
  { code: "BA", name: "Bosnia and Herzegovina" },
  { code: "BG", name: "Bulgaria" },
  { code: "HR", name: "Croatia" },
  { code: "GR", name: "Greece" },
  { code: "XK", name: "Kosovo" },
  { code: "ME", name: "Montenegro" },
  { code: "MK", name: "North Macedonia" },
  { code: "RO", name: "Romania" },
  { code: "RS", name: "Serbia" },
  { code: "SI", name: "Slovenia" },
  // Rest of Europe
  { code: "AT", name: "Austria" },
  { code: "BE", name: "Belgium" },
  { code: "CY", name: "Cyprus" },
  { code: "CZ", name: "Czechia" },
  { code: "DK", name: "Denmark" },
  { code: "EE", name: "Estonia" },
  { code: "FI", name: "Finland" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "HU", name: "Hungary" },
  { code: "IS", name: "Iceland" },
  { code: "IE", name: "Ireland" },
  { code: "IT", name: "Italy" },
  { code: "LV", name: "Latvia" },
  { code: "LI", name: "Liechtenstein" },
  { code: "LT", name: "Lithuania" },
  { code: "LU", name: "Luxembourg" },
  { code: "MT", name: "Malta" },
  { code: "MD", name: "Moldova" },
  { code: "NL", name: "Netherlands" },
  { code: "NO", name: "Norway" },
  { code: "PL", name: "Poland" },
  { code: "PT", name: "Portugal" },
  { code: "SK", name: "Slovakia" },
  { code: "ES", name: "Spain" },
  { code: "SE", name: "Sweden" },
  { code: "CH", name: "Switzerland" },
  { code: "TR", name: "Türkiye" },
  { code: "UA", name: "Ukraine" },
  { code: "GB", name: "United Kingdom" },
] as const;

export const COUNTRY_NAME: Record<string, string> = Object.fromEntries(COUNTRIES.map((c) => [c.code, c.name]));

/** "Prishtinë (10000), Kosovo" — the display string kept in Shipment.origin / destination. */
export function placeText(country: string, city: string, zip: string) {
  return `${city}${zip ? ` (${zip})` : ""}, ${COUNTRY_NAME[country] ?? country}`;
}
