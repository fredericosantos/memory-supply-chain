// Convert ISO 3166-1 alpha-2 country code to flag emoji
export function countryFlag(code: string): string {
  const upper = code.toUpperCase();
  return String.fromCodePoint(
    ...Array.from(upper).map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)
  );
}

// ISO 3166-1 alpha-2 to full country name
const COUNTRY_NAMES: Record<string, string> = {
  US: "United States",
  KR: "South Korea",
  JP: "Japan",
  DE: "Germany",
  NL: "Netherlands",
  TW: "Taiwan",
  CN: "China",
  FR: "France",
  GB: "United Kingdom",
  IE: "Ireland",
  BE: "Belgium",
  NO: "Norway",
  CH: "Switzerland",
  MX: "Mexico",
  ZA: "South Africa",
  UA: "Ukraine",
  SG: "Singapore",
  MY: "Malaysia",
  ID: "Indonesia",
  PY: "Paraguay",
  IS: "Iceland",
  CL: "Chile",
  AU: "Australia",
  CD: "Democratic Republic of the Congo",
  CA: "Canada",
  IL: "Israel",
  SE: "Sweden",
  AT: "Austria",
  IT: "Italy",
  IN: "India",
};

export function countryName(code: string): string {
  return COUNTRY_NAMES[code.toUpperCase()] ?? code;
}

export function countryChipText(code: string): string {
  return `${countryFlag(code)} ${countryName(code)}`;
}
