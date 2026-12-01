import governoratesData from "./governorates.json";
import delegationsData from "./delegations.json";
import { localizedField } from "../i18n/localized-field";

type GovernorateRecord = {
  id: string;
  name_fr: string;
  name_ar: string;
};

type DelegationRecord = {
  id: string;
  governorate: string;
  name_fr: string;
  name_ar: string;
};

export type GeographicOption = {
  code: string;
  name_fr: string;
  name_ar: string;
};

const governorates = governoratesData as GovernorateRecord[];
const delegations = delegationsData as DelegationRecord[];
const governoratesByCode = new Map(
  governorates.map((governorate) => [governorate.id, governorate]),
);
const delegationsByCode = new Map(
  delegations.map((delegation) => [delegation.id, delegation]),
);

export const TUNISIA_GOVERNORATES: GeographicOption[] =
  governorates
    .map((item) => ({
      code: item.id,
      name_fr: item.name_fr,
      name_ar: item.name_ar,
    }))
    .sort((a, b) => a.name_fr.localeCompare(b.name_fr, "fr"));

export function getDelegationsByGovernorate(
  governorateCode: string
): GeographicOption[] {
  return delegations
    .filter((item) => item.governorate === governorateCode)
    .map((item) => ({
      code: item.id,
      name_fr: item.name_fr,
      name_ar: item.name_ar,
    }))
    .sort((a, b) => a.name_fr.localeCompare(b.name_fr, "fr"));
}

export function getGovernorateAndDelegationLabel(
  governorateCode: string | null | undefined,
  delegationCode: string | null | undefined,
  language: string,
): string {
  if (!governorateCode || !delegationCode) return "";

  const governorate = governoratesByCode.get(governorateCode);
  const delegation = delegationsByCode.get(delegationCode);

  if (!governorate || !delegation || delegation.governorate !== governorateCode) {
    return "";
  }

  const governorateName = localizedField(
    governorate.name_fr,
    governorate.name_ar,
    language,
  );
  const delegationName = localizedField(
    delegation.name_fr,
    delegation.name_ar,
    language,
  );

  return governorateName && delegationName
    ? `${governorateName}, ${delegationName}`
    : "";
}
