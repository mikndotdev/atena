export type PostcodeAddress = {
  postcode: string;
  prefecture: string;
  city: string;
  town: string;
};

type PostalCodeResponse = {
  postalCode: string;
  addresses: { ja: { prefecture: string; address1: string; address2: string } }[];
};

/** Turns "123-4567", "１２３－４５６７" etc. into "1234567", or null if it isn't a postcode. */
export function normalizePostcode(input: string) {
  const code = input.normalize("NFKC").trim().replace(/^〒/, "").replace("-", "");
  return /^\d{7}$/.test(code) ? code : null;
}

/** Shows a stored "1234567" as "123-4567"; anything else unchanged. */
export function formatPostcode(postcode: string) {
  return /^\d{7}$/.test(postcode) ? `${postcode.slice(0, 3)}-${postcode.slice(3)}` : postcode;
}

/** Looks up the addresses for a postcode. Returns [] for invalid or unknown postcodes. */
export async function lookupPostcode(input: string): Promise<PostcodeAddress[]> {
  const code = normalizePostcode(input);
  if (!code) return [];
  const res = await fetch(`https://jp-postal-code-api.ttskch.com/api/v1/${code}.json`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Postcode lookup failed: ${res.status}`);
  const body = (await res.json()) as PostalCodeResponse;
  return body.addresses.map((a) => ({
    postcode: body.postalCode,
    prefecture: a.ja.prefecture,
    city: a.ja.address1,
    town: a.ja.address2,
  }));
}

/** The address line every match of a postcode shares, e.g. prefecture + city when it spans several towns. */
export async function addressLineForPostcode(input: string) {
  const matches = await lookupPostcode(input);
  if (matches.length === 0) return null;
  let line = "";
  for (const key of ["prefecture", "city", "town"] as const) {
    if (matches.some((m) => m[key] !== matches[0][key])) break;
    line += matches[0][key];
  }
  return line || null;
}
