import { Lang, SORTS, t } from "./i18n";
import type { GridLabels } from "@/components/ProductGrid";

const STICKER_NEW = { vi: "Mới về", en: "New", cs: "Novinka" };
export function gridLabels(lang: Lang): GridLabels {
  return {
    loginPrice: t(lang, "loginToSeePrice"),
    loginOrder: t(lang, "loginToOrder"),
    inCart: t(lang, "inCart"),
    stickerNew: STICKER_NEW[lang],
    stickerLetak: "Leták",
    sortBy: t(lang, "sortBy"),
    sortTitle: t(lang, "sortByTitle"),
    filter: t(lang, "filter"),
    fDiscount: t(lang, "fDiscount"),
    fNew: t(lang, "fNew"),
    fStock: t(lang, "fStock"),
    noItems: t(lang, "noItems"),
    loadMore: t(lang, "loadMore"),
  };
}
export const sortsFor = (lang: Lang) => SORTS.map((s) => ({ key: s.key, label: s[lang] }));
