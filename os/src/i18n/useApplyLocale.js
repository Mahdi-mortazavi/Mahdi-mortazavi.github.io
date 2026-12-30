import { useEffect } from "react";
import { useLocale } from "./locale";

const META = {
  "en": {
    "title": "Mahdi Mortazavi (مهدی مرتضوی) · CTO and Full-Stack Engineer",
    "description": "Mahdi Mortazavi (مهدی مرتضوی), CTO and full-stack engineer in Isfahan, Iran. Maker of relay, Angaros, Flow and Sooda. Explore my work on a desktop in your browser."
  },
  "fa": {
    "title": "مهدی مرتضوی · مدیر فنی و توسعه‌دهنده فول‌استک",
    "description": "مهدی مرتضوی، مدیر فنی و توسعه‌دهنده فول‌استک در اصفهان. سازنده ریلی، آنگاروس، تک‌نقطه و سودا. کارهایم را روی یک دسکتاپ در مرورگرتان ببینید."
  }
};

// Keeps <html lang/dir>, the title and the description in sync with the
// chosen language. Mount once.
export const useApplyLocale = () => {
  const locale = useLocale();
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "fa" ? "rtl" : "ltr";
    document.title = META[locale].title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", META[locale].description);
  }, [locale]);
};
