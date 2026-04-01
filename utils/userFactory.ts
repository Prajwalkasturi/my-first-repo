import { faker } from "@faker-js/faker";
import { getExampleNumber, isSupportedCountry } from "libphonenumber-js";
import examples from "libphonenumber-js/mobile/examples";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export interface UserData {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  designation: string;
  reportingTo: string;
  generalManager: string;
  role: string;
  countryCode: string;
  phoneNumber: string;
  address: string;
  bloodGroupType: string;
  gender: string;
  personalPhoneNo: string;
  reportTo: string;
  brokerNumber: string;   // ✅ added
  description: string;    // ✅ added
  
}

// ─────────────────────────────────────────────
// Default base — single source of truth
// Only override what actually changes per test
// ─────────────────────────────────────────────

export const BASE_USER: Omit<UserData, "username" | "firstName" | "lastName" | "email" | "phoneNumber"> = {
  password: "Test@1234",
  department: "Sales",
  designation: "dev",
  reportingTo: "Prajwal Surya Admin",
  generalManager: "Prajwal Surya Admin",
  role: "Basic",
  countryCode: "91",
  address: "",
  bloodGroupType: "",
  gender: "",
  personalPhoneNo: "",
  reportTo: "Prajwal Surya Admin",
  brokerNumber: "",   // ✅ added
  description: "",    // ✅ added
  
};

// ─────────────────────────────────────────────
// Phone generation
// ─────────────────────────────────────────────

/**
 * Generates a unique valid-looking national phone number.
 * - India (+91): valid mobiles start with 6,7,8,9 → fully randomise remaining 9 digits
 * - Others: use libphonenumber example's first digit as prefix, randomise the rest
 */
export function generatePhone(countryCodeText: string): string {
  const callingCode = (countryCodeText ?? "").replace(/\s/g, "").replace("+", "");

  // ✅ India-specific: valid mobiles start with 6,7,8,9
  if (callingCode === "91") {
    const prefix = faker.helpers.arrayElement(["6", "7", "8", "9"]);
    const suffix = faker.string.numeric(9);
    return prefix + suffix;
  }

  const countryIso = CALLING_CODE_TO_ISO[callingCode] ?? null;

  if (countryIso && isSupportedCountry(countryIso)) {
    const example = getExampleNumber(countryIso, examples);
    if (example) {
      const national = example.nationalNumber.toString();
      // Keep first digit as operator prefix, fully randomise the rest
      const prefix = national.slice(0, 1);
      const suffix = faker.string.numeric(national.length - 1);
      return prefix + suffix;
    }
  }

  // Fallback: 10-digit generic number
  return faker.string.numeric(10);
}

// ─────────────────────────────────────────────
// User generation
// ─────────────────────────────────────────────

/**
 * Generates a full UserData object by merging Faker-generated
 * personal fields with BASE_USER defaults and any test overrides.
 *
 * Usage:
 *   generateUserData()                        → fully random with defaults
 *   generateUserData({ role: "Admin" })       → only role differs
 */
export function generateUserData(overrides: Partial<UserData> = {}): UserData {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  const base: UserData = {
    ...BASE_USER,
    firstName,
    lastName,
    username: faker.internet
      .username({ firstName, lastName })
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 15),
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    // ✅ Fresh unique phone generated per user call
    phoneNumber: generatePhone("+91"),
  };

  return { ...base, ...overrides };
}

// ─────────────────────────────────────────────
// Calling code → ISO map
// ─────────────────────────────────────────────

const CALLING_CODE_TO_ISO: Record<string, string> = {
  "1":   "US",
  "7":   "RU",
  "20":  "EG",
  "27":  "ZA",
  "30":  "GR",
  "31":  "NL",
  "32":  "BE",
  "33":  "FR",
  "34":  "ES",
  "36":  "HU",
  "39":  "IT",
  "40":  "RO",
  "41":  "CH",
  "43":  "AT",
  "44":  "GB",
  "45":  "DK",
  "46":  "SE",
  "47":  "NO",
  "48":  "PL",
  "49":  "DE",
  "51":  "PE",
  "52":  "MX",
  "53":  "CU",
  "54":  "AR",
  "55":  "BR",
  "56":  "CL",
  "57":  "CO",
  "58":  "VE",
  "60":  "MY",
  "61":  "AU",
  "62":  "ID",
  "63":  "PH",
  "64":  "NZ",
  "65":  "SG",
  "66":  "TH",
  "81":  "JP",
  "82":  "KR",
  "84":  "VN",
  "86":  "CN",
  "90":  "TR",
  "91":  "IN",
  "92":  "PK",
  "93":  "AF",
  "94":  "LK",
  "95":  "MM",
  "98":  "IR",
  "212": "MA",
  "213": "DZ",
  "216": "TN",
  "218": "LY",
  "220": "GM",
  "221": "SN",
  "234": "NG",
  "254": "KE",
  "255": "TZ",
  "256": "UG",
  "260": "ZM",
  "263": "ZW",
  "351": "PT",
  "352": "LU",
  "353": "IE",
  "354": "IS",
  "355": "AL",
  "356": "MT",
  "357": "CY",
  "358": "FI",
  "359": "BG",
  "370": "LT",
  "371": "LV",
  "372": "EE",
  "373": "MD",
  "374": "AM",
  "375": "BY",
  "376": "AD",
  "380": "UA",
  "381": "RS",
  "385": "HR",
  "386": "SI",
  "387": "BA",
  "389": "MK",
  "420": "CZ",
  "421": "SK",
  "423": "LI",
  "966": "SA",
  "971": "AE",
  "972": "IL",
  "973": "BH",
  "974": "QA",
  "975": "BT",
  "976": "MN",
  "977": "NP",
  "992": "TJ",
  "993": "TM",
  "994": "AZ",
  "995": "GE",
  "996": "KG",
  "998": "UZ",
};