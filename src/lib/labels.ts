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
    hsd: t(lang, "expiry"),
    ean: t(lang, "ean"),
    tierFrom: t(lang, "tierFrom"),
    perPc: t(lang, "perPc"),
    stockLeft: t(lang, "stockLeft"),
    perCase: t(lang, "perCase"),
    fLetak: t(lang, "fLetak"),
    fWish: t(lang, "fWish"),
    fBought: t(lang, "fBought"),
    fBrand: t(lang, "fBrand"),
    fVolume: t(lang, "fVolume"),
  };
}
export const sortsFor = (lang: Lang) => SORTS.map((s) => ({ key: s.key, label: s[lang] }));
