const STORAGE_KEY = 'mewlo_lang';

const TRANSLATIONS = {
  nl: {
    subtitle: 'Zonder reclame · Gemaakt voor iPhone',
    installBanner: 'Volledig scherm? Tik op Deel en kies “Zet op beginscherm”.',
    installDismiss: 'Sluiten',
    sectionWorlds: 'Kies een prooi',
    sectionSettings: 'Speelstijl',
    worlds: {
      koi: {
        name: 'Koi-vijver',
        desc: 'Golvende visjes & waterrimpels',
        tag: 'Zen',
      },
      firefly: {
        name: 'Vuurvliegjes',
        desc: 'Gloeiende vleugeltjes in de nacht',
        tag: 'Populair',
      },
      mouse: {
        name: 'Muisje',
        desc: 'Sluipen, snuffelen & wegsprinten',
        tag: 'Klassieker',
      },
      laser: {
        name: 'Lichtpuntje',
        desc: 'Hoog-contrast jachtlichtje',
        tag: 'Focus',
      },
    },
    speedLabel: 'Snelheid',
    speeds: {
      calm: 'Rustig',
      normal: 'Normaal',
      kitten: 'Kitten',
    },
    countLabel: 'Aantal prooien',
    soundLabel: 'Zachte geluidjes',
    soundHint: 'Subtiele piepjes, water & gezoem',
    exitDockTitle: 'Stoppen tijdens het spelen?',
    exitDockDesc: 'Houd de knop linksboven 2,5 sec stil ingedrukt.',
    startButton: 'Start spel',
    exitIntroTitle: 'Mensen-uitgang',
    exitIntroDesc: 'Houd dit knopje 2,5s vast om te stoppen',
    exitHolding: (sec) => `Blijf vasthouden… ${sec}s`,
    exitTapHint: 'Houd 2,5s stil vast om te stoppen',
    summaryTitle: 'Mooie jacht!',
    summaryCatches: 'Vangsten',
    summaryDuration: 'Speeltijd',
    summaryTaps: 'Pootjes',
    summaryTreatTip: 'Tip: sluit de jacht af met een echt snoepje — zo voelt je kat zich voldaan.',
    playAgain: 'Verder spelen',
    backHome: 'Andere prooi kiezen',
    lifetimeBadge: (n) => (n === 1 ? '1 vangst totaal' : `${n} vangsten totaal`),
    durationFmt: (sec) => {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      if (m === 0) return `${s}s`;
      return `${m}m ${String(s).padStart(2, '0')}s`;
    },
  },
  en: {
    subtitle: 'Ad-free · Crafted for iPhone',
    installBanner: 'Want full-screen? Tap Share, then “Add to Home Screen”.',
    installDismiss: 'Dismiss',
    sectionWorlds: 'Choose prey',
    sectionSettings: 'Play style',
    worlds: {
      koi: {
        name: 'Koi Pond',
        desc: 'Gliding fish & water ripples',
        tag: 'Zen',
      },
      firefly: {
        name: 'Fireflies',
        desc: 'Glowing wings in the dark',
        tag: 'Popular',
      },
      mouse: {
        name: 'Mouse',
        desc: 'Sneak, sniff & quick sprints',
        tag: 'Classic',
      },
      laser: {
        name: 'Laser Dot',
        desc: 'High-contrast chase light',
        tag: 'Focus',
      },
    },
    speedLabel: 'Speed',
    speeds: {
      calm: 'Calm',
      normal: 'Normal',
      kitten: 'Kitten',
    },
    countLabel: 'Prey count',
    soundLabel: 'Gentle sounds',
    soundHint: 'Soft squeaks, ripples & flutter',
    exitDockTitle: 'How to exit while playing',
    exitDockDesc: 'Press & hold the top-left button steady for 2.5s.',
    startButton: 'Start Play',
    exitIntroTitle: 'Human exit',
    exitIntroDesc: 'Press & hold here for 2.5s to exit',
    exitHolding: (sec) => `Keep holding… ${sec}s`,
    exitTapHint: 'Hold steady for 2.5s to exit',
    summaryTitle: 'Great hunt!',
    summaryCatches: 'Catches',
    summaryDuration: 'Play time',
    summaryTaps: 'Paw taps',
    summaryTreatTip: 'Tip: finish the hunt with a real treat so your cat feels rewarded.',
    playAgain: 'Play Again',
    backHome: 'Choose Prey',
    lifetimeBadge: (n) => (n === 1 ? '1 total catch' : `${n} total catches`),
    durationFmt: (sec) => {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      if (m === 0) return `${s}s`;
      return `${m}m ${String(s).padStart(2, '0')}s`;
    },
  },
};

export function detectInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'nl' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors in private browsing
  }
  const langs = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'nl'];
  const primary = String(langs[0] || 'nl').toLowerCase();
  return primary.startsWith('nl') ? 'nl' : 'en';
}

export function saveLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore
  }
}

export function getStrings(lang) {
  return TRANSLATIONS[lang] || TRANSLATIONS.nl;
}
