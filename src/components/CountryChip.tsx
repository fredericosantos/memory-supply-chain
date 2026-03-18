import { countryFlag, countryName } from "@/utils/flags";

interface CountryChipProps {
  code: string;
}

export function CountryChip({ code }: CountryChipProps) {
  return (
    <span className="country-chip">
      {countryFlag(code)} {countryName(code)}
    </span>
  );
}
