import { getLang } from "@/lib/get-lang";
import { en } from "./en";
import { vi } from "./vi";

export async function getTranslations() {
  const lang = await getLang();
  return lang === "vi" ? vi : en;
}
