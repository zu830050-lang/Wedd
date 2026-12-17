export type GreetingStyle =
  | 'mr_and_family'
  | 'mrs_and_family'
  | 'family'
  | 'dear'
  | 'respectable'
  | 'custom';

export interface GuestGreetingInput {
  name: string;
  greetingStyle: GreetingStyle;
  familyName?: string;
  customGreeting?: string;
}

export interface FormattedGreeting {
  en: string;
  ur: string;
  whatsappSalutation: string;
}

export const GREETING_STYLE_LABELS: Record<GreetingStyle, string> = {
  mr_and_family: 'Mr. [Name] & Family',
  mrs_and_family: 'Mrs. [Name] & Family',
  family: '[Name] & Family',
  dear: 'Dear [Name]',
  respectable: 'Respected [Name]',
  custom: 'Custom Greeting',
};

export function formatGuestGreeting(guest: GuestGreetingInput): FormattedGreeting {
  const cleanName = guest.name.trim();
  const cleanFamily = guest.familyName?.trim() || '';
  const cleanCustom = guest.customGreeting?.trim() || '';

  switch (guest.greetingStyle) {
    case 'mr_and_family': {
      const en = cleanFamily
        ? `Mr. ${cleanName} & ${cleanFamily}`
        : `Mr. ${cleanName} & Family`;
      const ur = cleanFamily
        ? `جناب ${cleanName} معہ ${cleanFamily}`
        : `جناب ${cleanName} معہ اہلِ خانہ`;
      return {
        en,
        ur,
        whatsappSalutation: `${cleanName} & Family`,
      };
    }
    case 'mrs_and_family': {
      const en = cleanFamily
        ? `Mrs. ${cleanName} & ${cleanFamily}`
        : `Mrs. ${cleanName} & Family`;
      const ur = cleanFamily
        ? `محترمہ ${cleanName} معہ ${cleanFamily}`
        : `محترمہ ${cleanName} معہ اہلِ خانہ`;
      return {
        en,
        ur,
        whatsappSalutation: `Mrs. ${cleanName} & Family`,
      };
    }
    case 'family': {
      const en = cleanFamily ? `${cleanName} & ${cleanFamily}` : `${cleanName} & Family`;
      const ur = cleanFamily ? `${cleanName} اور ${cleanFamily}` : `${cleanName} اور اہلِ خانہ`;
      return {
        en,
        ur,
        whatsappSalutation: `${cleanName} & Family`,
      };
    }
    case 'dear': {
      return {
        en: `Dear ${cleanName}`,
        ur: `عزیز ${cleanName}`,
        whatsappSalutation: cleanName,
      };
    }
    case 'respectable': {
      return {
        en: `Respected ${cleanName}`,
        ur: `محترم ${cleanName}`,
        whatsappSalutation: cleanName,
      };
    }
    case 'custom': {
      const resolved = cleanCustom || cleanName;
      return {
        en: resolved,
        ur: resolved,
        whatsappSalutation: resolved,
      };
    }
    default: {
      return {
        en: `Mr. ${cleanName} & Family`,
        ur: `جناب ${cleanName} معہ اہلِ خانہ`,
        whatsappSalutation: `${cleanName} & Family`,
      };
    }
  }
}

export function buildWhatsAppMessage(guest: GuestGreetingInput, inviteUrl: string): string {
  const { whatsappSalutation } = formatGuestGreeting(guest);
  return [
    `Assalam-o-Alaikum ${whatsappSalutation},`,
    '',
    'We are delighted to invite you to celebrate the wedding of Mishal & Hassan.',
    '',
    'Please open your personalized invitation here:',
    inviteUrl,
    '',
    'We look forward to celebrating with you.',
    '',
    'With love,',
    "Mishal & Hassan's Family",
  ].join('\n');
}
