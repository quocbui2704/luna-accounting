import { getTranslations } from "@/lib/i18n";

export async function useT() {
  return await getTranslations();
}
