// Az adatvédelmi oldalak szövege. `kód`, **kiemelés**, e-mail és https-cím jelölhető benne.
// Ugyanez van a játék tárolójában: store/adatvedelem/
export const privacy = {
  hu: {
    path: 'adatvedelem', link: 'Adatvédelem',
    title: 'Adatvédelmi tájékoztató',
    description: 'Mit kezel és mit nem a Humbiland játék és weboldal.',
    intro: [
      'Hatályos: 2026. december 28-tól.',
      'A Humbiland (`com.secondcoffeegames.humbiland`) mobiljátékot Szentes Gábor egyéni vállalkozó készíti, Second Coffee Games néven. Kapcsolat: hello@secondcoffeegames.com',
    ],
    sections: [
      ['Röviden', [
        'A játék **nem gyűjt, nem tárol a szervereinken és nem ad át senkinek személyes adatot**, sem gyerekektől, sem felnőttektől. Internetengedélyt sem kér. Nincs benne regisztráció, reklám, vásárlás vagy követés.',
      ]],
      ['Mi marad a készülékeden?', [
        'A játék a haladásodat (teljesített fejezetek, matricák, csillagok) és a beállításaidat (nyelv, hang) kizárólag a készülékeden menti el. Ezekhez mi nem férünk hozzá. A játék törlésével vagy az alkalmazás adatainak törlésével ezek is törlődnek.',
      ]],
      ['Google Play', [
        'A játékot a Google Play áruházból lehet letölteni. A letöltéssel és az áruház használatával kapcsolatos adatokat a Google a saját adatvédelmi irányelvei szerint kezeli.',
      ]],
      ['Gyerekek', [
        'A játékkal gyerekek is játszhatnak, ezért sem adatgyűjtés, sem reklám, sem külső oldalra vezető hivatkozás nincs benne.',
      ]],
      ['A humbiland.com weboldal', [
        'Az oldalon nincs reklám, és nem követünk más weboldalakon. Ha nyelvet váltasz, egy süti (`lang`) legfeljebb egy évig megjegyzi a választásodat. Az oldalt a Cloudflare szolgálja ki, amely a működtetéshez és a védelemhez technikai adatokat, például IP-címet kezel.',
        'A látogatottságot a saját Umami rendszerünkkel mérjük (`stats.procoder.hu`), süti nélkül. Azt látjuk, melyik oldalt nyitották meg, honnan érkezett a látogató, milyen böngészőt, készüléket, képernyőméretet és nyelvet használ, és nagyjából honnan (például melyik országból) nézi az oldalt. Az IP-cím a méréskor eljut a rendszerhez, amely ebből állapítja meg a helyet és különbözteti meg a látogatókat, de magát az IP-címet nem menti el a statisztikába. Ezeket az adatokat csak látogatottságmérésre használjuk, jogos érdekünk alapján, hogy lássuk, mennyien és hogyan használják az oldalt. 12 hónapig őrizzük meg őket.',
      ]],
      ['Ha írsz nekünk', [
        'Ha e-mailt küldesz, a címedet és a leveledet csak a válaszadáshoz használjuk, és kérésedre töröljük.',
      ]],
      ['Jogaid', [
        'Az EU általános adatvédelmi rendelete (GDPR) alapján tájékoztatást, helyesbítést vagy törlést kérhetsz a fenti címen. Panaszoddal a Nemzeti Adatvédelmi és Információszabadság Hatósághoz (https://naih.hu) is fordulhatsz.',
      ]],
      ['Változások', [
        'Ha a játék adatkezelése megváltozik, ezt az oldalt frissítjük, és módosítjuk a hatálybalépés dátumát.',
      ]],
    ],
  },
  en: {
    path: 'privacy', link: 'Privacy',
    title: 'Privacy Policy',
    description: 'What the Humbiland game and website do and do not handle.',
    intro: [
      'Effective from 28 December 2026.',
      'Humbiland (`com.secondcoffeegames.humbiland`) is a mobile game made by Gábor Szentes, sole trader (Hungary), under the name Second Coffee Games. Contact: hello@secondcoffeegames.com',
    ],
    sections: [
      ['In short', [
        'The game **does not collect personal data, does not store any on our servers and does not share any with anyone**, whether the player is a child or an adult. It does not even ask for internet permission. There is no sign-up, no advertising, no purchase and no tracking.',
      ]],
      ['What stays on your device?', [
        'The game saves your progress (finished chapters, stickers, stars) and your settings (language, sound) on your device only. We have no access to them. Deleting the game or clearing its app data deletes them too.',
      ]],
      ['Google Play', [
        'The game is downloaded from the Google Play store. Google handles data related to the download and the use of the store under its own privacy policy.',
      ]],
      ['Children', [
        'Children can play this game, so it contains no data collection, no advertising and no links to outside pages.',
      ]],
      ['The humbiland.com website', [
        'The site has no advertising, and we do not track you across other websites. If you switch language, a cookie (`lang`) remembers your choice for up to one year. The site is served by Cloudflare, which handles technical data such as IP addresses to run and protect it.',
        'We measure visits with our own Umami system (`stats.procoder.hu`), without cookies. We see which page was opened, where the visitor came from, their browser, device, screen size and language, and their approximate location (such as country). The IP address reaches the system during measurement, where it is used to work out the location and tell visitors apart, but the IP address itself is not saved in the statistics. We use this data only to measure visits, based on our legitimate interest in seeing how many people use the site and how. We keep it for 12 months.',
      ]],
      ['If you write to us', [
        'If you send us an email, we use your address and message only to reply, and delete them on request.',
      ]],
      ['Your rights', [
        'Under the EU General Data Protection Regulation (GDPR) you can ask for information, correction or deletion at the address above. You can also lodge a complaint with the Hungarian data protection authority (https://naih.hu).',
      ]],
      ['Changes', [
        'If the way the game handles data changes, we will update this page and its effective date.',
      ]],
    ],
  },
};
