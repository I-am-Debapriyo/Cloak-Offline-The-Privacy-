import type { DetectionKey, ExportFormat } from './types';

export const DESIGN_IMAGES = {
  butterflyLogo:
    'https://lh3.googleusercontent.com/aida/ALJJyrAG8biURIEp_v4ryMKpjjtcG8sluf9Ssq5vDqVqmDa7nSbk8ELMI1BlAn1fh8AXKnREJMNTGmXf-XfeFSV2gCQkwd_8UW7Olg36oiuuSNsPoiB1PChUquzRRG5cVv149WyP484rIh7sY-1KZcUVzIXyEi7fiUG8pKebpG0JRudxPcL7j5on8T0bUwc2wAs1jdaEjvGz7QFV-U-SOWXTQ7mUXNdl5x1fWp2N_O2QdHbix9kIPboTIg',
  botanicalBg:
    'https://lh3.googleusercontent.com/aida/ALJJyrCOXw3bVQ0xsGJOtJVLDGGFZe71zQdrX2DS7aPlnil3rfESOGreo4kaCw6McBuQwVqyy29b-FSkYP0AewloxIVezivzADRSxNdbGGED1EcPQo9Rr6jGFWXHRuFPFoHjabXyCS54jnZ86JyRWuE88n20J2hoBjR9WdyNcXeCUzP20XTJ-yFqwGivAxbXjgZEqAMICEHlwRlF7aGhWZRCNFqoiW5R4q2sp-txxCKKWOKWzPMVvlLEClB3YQnx8Q',
  orchidEmblem:
    'https://lh3.googleusercontent.com/aida/ALJJyrBIcL_zPXxSsI2pb_yQja7k0-J91P2GoB50hwbA0xMhx7J5o4M0mE7HTxeuS6wZlw03mXwr80JIWeWzHbSkkV7IDDYTC-sDOrhvVHvYtpYMm-_Zis05nyl0YlCKAB2fgYwEIewd2CEUgqfZ2k9TOGPoHdhwMLJjTxxrtNBA0pu_tHc_qBrNKo1gONIsuxF1awpOqR9Ra3670NmwKchjZYJg8jUM6UQLPEwA5FPRHUszf4PxF6T10D24ELt9OQ',
  sampleAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrAowG32AYE0tbLwi2Q0JTtUWon6mwe_wmTZY1_rfAp4TLxNIkfSWJIshoZJddhmorgIV5-CYrtrq7CwOuO8JIww8vVj8-HT2ce4fHteHFIH8mA49epfxLONAQ3bpD-OCn9_ucta9DhoeiQ16Umh11WP_weORiih8m23LSVLaeQrHtq5pEaDAJxv_WkFvY2s1PYXDpD09CbUxY_G0JK4Y2-1VmveKlX50G7R35yfvx8Gr9XyjgWejAsxrSQ',
  sampleBadge:
    'https://lh3.googleusercontent.com/aida/ALJJyrBAyR12R-War7UouACKuEIhTwb4BRRURzTq_R5LvFYhqbKEJQtcvms0O9qONUBEkkXSgCvZDOJdJyF9IcSOJk3S-BowTsXG-S3tHDRy5W9Husga9m_0QndvNEyedunDNcHvK11mUc3nYk1cwwm1suOPHmhyGdG6eEq5Y2kqgW_PkckAAj4jgpDtmbxnmGMAsLDg_SFRYU3XBgvEWP9cEmkVhbwBT-8tnG_4TF7dssI6ihHMQTkrn2UA',
  sampleFloral:
    'https://lh3.googleusercontent.com/aida/ALJJyrCOsmfrwKIQyMf4nxpoQ31HzgT-fqZ7Dpn5Br8Z1NHSONuTZZMQsVCNabWeGuLpffJbqKtIBnOp3lyHyRoMaLh3dj-3mKgbouAso4NKu6zgM0qtqNmFxNw_tXP76tPBxLyB2udmb0PTAGToZjIKFKMwVtzEP7RSoAXruRsuxR--O5JfD879g5wQBMT5lozucZ4gVxYEP11ws3ntGpiSM07NLHBwjQkaCHswvh_9qkGmiyaQBFInLCPrviCMStDd',
} as const;

export const DEFAULT_SAMPLE_CODE = `# Production Deployment Config
OWNER_EMAIL=user@gmail.com
ALERT_CC=secops@acme-corp.io
PRIMARY_DB_HOST=192.168.14.208
OPENAI_API_KEY=sk-proj-8f92a7c4e1b09d32a11f89c0
STRIPE_WEBHOOK=whsec_91a8f3b2c4d5e6f708192a3b`;

export const DETECTION_ITEMS: ReadonlyArray<{
  key: DetectionKey;
  label: string;
  preview: string;
  icon: string;
  isWarning?: boolean;
}> = [
  {
    key: 'email',
    label: 'Email',
    preview: 'user@gmail.com',
    icon: 'mail',
  },
  {
    key: 'phone',
    label: 'Phone',
    preview: '+91 98•••••',
    icon: 'call',
  },
  {
    key: 'apikey',
    label: 'API Key',
    preview: 'sk-proj-••••',
    icon: 'key',
    isWarning: true,
  },
  {
    key: 'face',
    label: 'Face Detected',
    preview: '64×64px · 99% conf',
    icon: 'face',
  },
];

export const EXPORT_FORMATS: ReadonlyArray<{
  format: ExportFormat;
  sizeEstimate: string;
}> = [
  { format: 'PNG', sizeEstimate: '~428 KB' },
  { format: 'JPG', sizeEstimate: '~184 KB' },
  { format: 'WebP', sizeEstimate: '~112 KB' },
];

export const BLUR_LABELS: Record<1 | 2 | 3, { label: string; px: string; numericPx: number }> = {
  1: { label: 'Low', px: '4px', numericPx: 4 },
  2: { label: 'Med', px: '8px', numericPx: 8 },
  3: { label: 'Max', px: '14px', numericPx: 14 },
};
