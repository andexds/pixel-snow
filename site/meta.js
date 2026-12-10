// Page title and preview texts in both languages. index.html carries the Russian ones;
// build-en-page.mjs swaps them for the English ones to make index.en.html, which the server
// returns for ?lang=en so link previews (bots don't run scripts) come out in English.
// main.js uses the same texts when the language switches in the browser.
export const meta = {
  ru: {
    lang: 'ru',
    locale: 'ru_RU',
    url: 'https://pixelsnow.anashk.in/',
    title: 'Pixel Snow — снег для сайтов',
    description: 'Пиксельный снег для сайтов. Снежинки падают, рассыпаются на пиксели на элементах страницы и оседают сугробами.',
    previewDescription: 'Пиксельный снег для сайтов. Снежинки падают, рассыпаются на пиксели на элементах страницы и оседают сугробами. Один JavaScript-модуль без зависимостей.',
    imageAlt: 'Пиксельные снежинки падают на надпись «Pixel Snow» и собираются в сугробы внизу',
  },
  en: {
    lang: 'en',
    locale: 'en_US',
    url: 'https://pixelsnow.anashk.in/?lang=en',
    title: 'Pixel Snow — snow for websites',
    description: 'Pixel snow for websites. Flakes fall, shatter into pixels on page elements and settle into piles.',
    previewDescription: 'Pixel snow for websites. Flakes fall, shatter into pixels on page elements and settle into piles. One dependency-free JavaScript module.',
    imageAlt: 'Pixel snowflakes falling over the words “Pixel Snow” and piling up at the bottom',
  },
};
