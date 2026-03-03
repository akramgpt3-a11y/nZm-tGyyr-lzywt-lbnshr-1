const arabicToEnglish: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

export function normalizeArabicNumbers(input: string): string {
  return input.replace(/[٠-٩]/g, (d) => arabicToEnglish[d] || d);
}

export function handleArabicNumberInput(
  value: string,
  setter: (val: string) => void
) {
  setter(normalizeArabicNumbers(value));
}
