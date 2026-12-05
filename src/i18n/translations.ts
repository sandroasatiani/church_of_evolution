export type Lang = 'en' | 'de';

export interface TranslationContent {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    journey: string;
    faith: string;
    join: string;
    founder: string;
    faq: string;
    members: string;
  };
  hero: {
    title: string;
    lead1: string;
    lead2: string;
    lead3: string;
    lead4: string;
    refrain: string;
    artNotice: string;
    followLight: string;
    slogan: string;
  };
  story: {
    sectionLabel: string;
    timelineTop: string;
    timelineBottom: string;
    nextStage: string;
    stages: {
      id: string;
      yearDisplay: string;
      yearNumber: number;
      timelineLabel: string;
      title: string;
      copy: string;
      alt: string;
    }[];
  };
  faith: {
    eyebrow: string;
    heading: string;
    intro: string;
    blocks: {
      id: string;
      label: string;
      title: string;
      quote?: string;
      description: string;
      alt: string;
    }[];
  };
  join: {
    eyebrow: string;
    heading: string;
    intro: string;
    step1Title: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailHint: string;
    locationLabel: string;
    locationPlaceholder: string;
    step2Title: string;
    step2Hint: string;
    refrainAnswer: string;
    statements: string[];
    consentNewsletter: string;
    consentWall: string;
    privacyPrefix: string;
    privacyLink: string;
    submitButton: string;
    submitDisabledHint: string;
    certificateTagline: string;
    downloadPdf: string;
    printCert: string;
    resetCert: string;
    footerNote: string;
    cert: {
      heading: string;
      certifiesPrefix: string;
      certifiesMiddle: string;
      certifiesEnd: string;
      descendantPrefix: string;
      founderRole: string;
      refrain: string;
      daoCaption: string;
    };
  };
  founder: {
    eyebrow: string;
    heading: string;
    storyParagraphs: string[];
    slogan: string;
    dobzhanskyQuote: string;
    dobzhanskyAuthor: string;
    dobzhanskyNote: string;
    portraitCaption: string;
    portraitPlaceholderNote: string;
  };
  faq: {
    eyebrow: string;
    heading: string;
    items: {
      q: string;
      a: string;
    }[];
  };
  wall: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    totalLabel: string;
    deleteButton: string;
    deleteConfirm: string;
    deletedNotice: string;
    demoNote: string;
  };
  privacy: {
    title: string;
    body: string[];
    close: string;
  };
  footer: {
    slogan: string;
    refrain: string;
    artProject: string;
    contactLabel: string;
    privacyButton: string;
    creditPrefix: string;
    creditSuffix: string;
  };
}

export const translations: Record<Lang, TranslationContent> = {
  en: {
    meta: {
      title: 'Church of Evolution — We are part of the current.',
      description:
        'An art project by Dr. Karl Friehs. Founded four billion years ago. Officially registered in 2023. Evolution in the form of a religion.',
    },
    nav: {
      journey: 'Journey',
      faith: 'Our Faith',
      join: 'Join',
      founder: 'The Founder',
      faq: 'FAQ',
      members: 'Family',
    },
    hero: {
      title: 'Church of Evolution',
      lead1: 'Founded four billion years ago. Officially registered in 2023.',
      lead2:
        'Your oldest relative is a single cell. Your cousins include a blackbird, an oak tree and a rather quiet mushroom.',
      lead3: 'No miracles. No dress code. Just the longest family story ever told.',
      lead4: '',
      refrain: 'We are part of the current.',
      artNotice: 'An art project. Your own faith may stay exactly where it is.',
      followLight: 'Follow the light back in time',
      slogan: 'Rejected in the Darwin Year. Founded anyway.',
    },
    story: {
      sectionLabel: 'The journey back in time',
      timelineTop: 'Today',
      timelineBottom: '4 billion years ago',
      nextStage: 'Follow the light back in time',
      stages: [
        {
          id: 'today',
          yearDisplay: 'Today',
          yearNumber: 0,
          timelineLabel: 'Today',
          title: 'You are here.',
          copy: 'Congratulations: every one of your ancestors survived long enough to have children. Not one of them failed.',
          alt: 'An adult human standing upright in profile in deep navy darkness, rim-lit by a warm golden beam.',
        },
        {
          id: 'erectus',
          yearDisplay: '1.8 million years ago',
          yearNumber: 1_800_000,
          timelineLabel: '1.8M yrs',
          title: 'Homo erectus.',
          copy: 'Upright, restless, first of us to walk out of Africa — carrying fire and long strides across continents.',
          alt: 'Homo erectus standing upright in profile with a slight forward lean in warm golden rim-light.',
        },
        {
          id: 'australopithecus',
          yearDisplay: '3.5 million years ago',
          yearNumber: 3_500_000,
          timelineLabel: '3.5M yrs',
          title: "Lucy's family.",
          copy: 'Walks on two legs, still loves trees. Shorter stature, longer arms, peering toward the horizon.',
          alt: 'Australopithecus walking bipedally in profile in deep navy darkness, illuminated by a warm golden beam.',
        },
        {
          id: 'chimp',
          yearDisplay: '6 million years ago',
          yearNumber: 6_000_000,
          timelineLabel: '6M yrs',
          title: 'Shared branches.',
          copy: "You and a chimpanzee share a great-great-great… (we'll stop there) grandparent.",
          alt: 'A chimpanzee-like early hominid ancestor knuckle-walking in profile in warm golden rim-light.',
        },
        {
          id: 'primate',
          yearDisplay: '55 million years ago',
          yearNumber: 55_000_000,
          timelineLabel: '55M yrs',
          title: 'The first primates.',
          copy: 'A tiny tree-dweller with big eyes. Quietly watching the twilight canopy.',
          alt: 'A tiny prehistoric tree-dwelling early primate with large luminous eyes crouching in warm golden light.',
        },
        {
          id: 'mammal',
          yearDisplay: '200 million years ago',
          yearNumber: 200_000_000,
          timelineLabel: '200M yrs',
          title: 'Shadows beneath the ferns.',
          copy: 'A small, furry, nervous mammal. Hides from dinosaurs. Survives.',
          alt: 'A small furry prehistoric Mesozoic mammal standing low on mossy ground under ferns in golden rim-light.',
        },
        {
          id: 'reptile',
          yearDisplay: '300 million years ago',
          yearNumber: 300_000_000,
          timelineLabel: '300M yrs',
          title: 'Scaly cousins.',
          copy: 'Scaly, cold-blooded, sunbathing. Still family.',
          alt: 'A low-slung scaly early amniote reptile stretched horizontally on dark wet stone in golden light.',
        },
        {
          id: 'tetrapod',
          yearDisplay: '375 million years ago',
          yearNumber: 375_000_000,
          timelineLabel: '375M yrs',
          title: 'First steps ashore.',
          copy: 'A brave fish crawls onto land. Without it, no hiking.',
          alt: 'An early tetrapod resembling Tiktaalik crawling from shallow dark water onto wet mud at night in golden light.',
        },
        {
          id: 'fish',
          yearDisplay: '500 million years ago',
          yearNumber: 500_000_000,
          timelineLabel: '500M yrs',
          title: 'Inventing the backbone.',
          copy: 'Gills, fins and a backbone. Your spine started here.',
          alt: 'A primitive prehistoric jawless fish with gills and fins swimming horizontally in dark deep water.',
        },
        {
          id: 'worm',
          yearDisplay: '560 million years ago',
          yearNumber: 560_000_000,
          timelineLabel: '560M yrs',
          title: 'Front, back, and big plans.',
          copy: 'A tiny worm on the sea floor. A front, a back, and big plans.',
          alt: 'A translucent segmented Cambrian sea-floor worm swimming horizontally in dark water under a golden beam.',
        },
        {
          id: 'eukaryote',
          yearDisplay: '2 billion years ago',
          yearNumber: 2_000_000_000,
          timelineLabel: '2B yrs',
          title: 'Getting organised.',
          copy: 'A cell with a nucleus. Things are getting organised.',
          alt: 'A translucent eukaryotic living cell with a glowing golden nucleus, organelles, and flagellum in dark water.',
        },
        {
          id: 'protocell',
          yearDisplay: '4 billion years ago',
          yearNumber: 4_000_000_000,
          timelineLabel: '4B yrs',
          title: 'Hello, ancestor.',
          copy: 'One cell. No plan. No goal. Just a beginning. Hello, ancestor.',
          alt: 'A large simple primordial protocell floating in dark deep water with a warm golden core at its centre.',
        },
        {
          id: 'tree',
          yearDisplay: '4,000,000,000 years — One Family',
          yearNumber: 4_000_000_000,
          timelineLabel: 'Tree of Life',
          title: 'We are one family.',
          copy: 'We are part of the current.',
          alt: 'A luminous Tree of Life emerging from a single point and branching outward in golden light filaments against deep navy darkness.',
        },
      ],
    },
    faith: {
      eyebrow: 'Anatomy of a Religion',
      heading: 'Our Faith',
      intro:
        'Religion is the form. Evolution is the content. Four simple building blocks hold our family story together.',
      blocks: [
        {
          id: 'worldview',
          label: '01 · Worldview',
          title: 'Evolution',
          description:
            'Every living thing on Earth descends from one shared origin four billion years ago. A blackbird, an oak tree, a mushroom and you are literal cousins on the same branching tree — a contradiction-free story grounded in observation and curiosity.',
          alt: 'An ancient moss-covered oak root, wild forest mushrooms and a blackbird in shadow lit by a warm golden beam.',
        },
        {
          id: 'dao',
          label: '02 · The Transcendent',
          title: 'The Dao (道)',
          quote:
            'Not a judge on a cloud. The living flow of the world itself: arising, changing, passing away.',
          description:
            'The Dao gives a name to what is larger than any single organism — the ceaseless current of becoming and transformation in which every star, river and cell participates.',
          alt: 'A flowing mountain stream and mist drifting over dark mountains at blue hour with warm golden light touching the water.',
        },
        {
          id: 'ethics',
          label: '03 · Ethics',
          title: 'Compassion for All Relatives',
          description:
            'When you realize the forest, the ocean and the mycelial network beneath your feet are extended family, care stops being a rule imposed from above. It becomes simple family decency.',
          alt: 'An open human hand gently cradling a fresh green oak leaf in warm golden light against deep twilight darkness.',
        },
        {
          id: 'ritual',
          label: '04 · Ritual & Symbols',
          title: 'The Lighthouse & the Book',
          description:
            'A lighthouse on a half sun above an open book: light against darkness, inquiry against dogma. We mark Darwin Day on February 12th, speak our four quiet vows, and remember that we are part of the current.',
          alt: 'A glowing brass-and-glass lighthouse Fresnel lens casting a golden beam across a dark observatory overlooking a calm night sea.',
        },
      ],
    },
    join: {
      eyebrow: 'Initiation Ceremony',
      heading: 'Join the Family',
      intro:
        "Technically, you're already a member. You've been one for four billion years. This just makes it official.",
      step1Title: '1. Tell us who you are',
      nameLabel: 'Your name (as it should appear on the certificate)',
      namePlaceholder: 'e.g. Clara Darwin',
      emailLabel: 'Email (optional)',
      emailPlaceholder: 'you@example.org',
      emailHint: 'Only stored if you opt in below. Never shared.',
      locationLabel: 'City or region (optional, for the Member Wall)',
      locationPlaceholder: 'e.g. Bielefeld, Germany',
      step2Title: '2. Say the words',
      step2Hint: 'Click each statement to affirm it.',
      refrainAnswer: 'We are part of the current.',
      statements: [
        'I am related to every living thing.',
        'Change and diversity are how nature creates.',
        'Some things are bigger than words.',
        'I stay curious, not dogmatic.',
      ],
      consentNewsletter:
        'Occasional dispatches from the Church of Evolution (optional — requires email).',
      consentWall:
        'Display my first name & region on the public Member Wall ("The family is growing").',
      privacyPrefix: 'Minimal GDPR footprint: we store only what you enter above. Read our ',
      privacyLink: 'short privacy notice',
      submitButton: 'Illuminate my certificate',
      submitDisabledHint: 'Enter your name and affirm all four statements above.',
      certificateTagline: 'Signed by the founder. Frameable. Mushroom-approved.',
      downloadPdf: 'Download A4 PDF Certificate',
      printCert: 'Print Certificate',
      resetCert: 'Issue another certificate',
      footerNote: 'Joining is free and symbolic. Your own faith stays exactly where it is.',
      cert: {
        heading: 'Certificate of Evolutionary Kinship',
        certifiesPrefix: 'This certifies that',
        certifiesMiddle:
          'has been a member of the family of life for approximately four billion years, and made it official on',
        certifiesEnd: '.',
        descendantPrefix: 'Descendant No.',
        founderRole: 'Founder and Leader',
        refrain: 'We are part of the current.',
        daoCaption: 'The Dao',
      },
    },
    founder: {
      eyebrow: 'Origin Story',
      heading: 'The Founder',
      storyParagraphs: [
        "Dr. Karl Friehs had the idea at the end of 2007. Darwin's 200th birthday was coming, and the Volkswagen Foundation was looking for projects to celebrate it. His question was simple: how do you get people to love a scientific theory? His answer was less simple: give it a church.",
        'Sixty projects entered. Eighteen were invited to present. Eight won €100,000 each. The Church of Evolution was not among them.',
        'So the idea waited. Like evolution itself, it was patient. In 2023 the name was registered, in 2024 the domain, and now the doors are open.',
      ],
      slogan: 'Rejected in the Darwin Year. Founded anyway.',
      dobzhanskyQuote:
        '“Nothing in the Universe Makes Sense Except in the Light of Evolution”',
      dobzhanskyAuthor: 'Theodosius Dobzhansky',
      dobzhanskyNote: '(slightly changed)',
      portraitCaption: 'Dr. Karl Friehs — Founder and Leader, Bielefeld',
      portraitPlaceholderNote:
        'Original Church of Evolution insignia · Replaceable with Karl’s studio portrait',
    },
    faq: {
      eyebrow: 'Honest Answers',
      heading: 'Frequently Asked Questions',
      items: [
        {
          q: 'Is this a real religion?',
          a: "It's an art project shaped like a religion. Think of it as a metaphor you can join.",
        },
        {
          q: 'Do I have to leave my own faith?',
          a: 'Not at all. Bring it along. Evolution is happy to share the table.',
        },
        {
          q: 'Is it a joke?',
          a: 'Half a wink, half serious. The science is real. The robes are optional.',
        },
        {
          q: 'What do members do?',
          a: 'Stay curious, be kind to all your relatives (including the mushrooms), and maybe celebrate Darwin Day on February 12th.',
        },
        {
          q: 'Does it cost anything?',
          a: 'No. Four billion years of membership, completely free.',
        },
      ],
    },
    wall: {
      eyebrow: 'Community',
      heading: 'The family is growing',
      subtitle:
        'Symbolic members who chose to place a lantern on the map. Every dot is a cousin in the current.',
      totalLabel: 'Registered descendants',
      deleteButton: 'Delete my data (GDPR)',
      deleteConfirm: 'Remove your locally stored membership entry from this browser?',
      deletedNotice: 'Your personal entry has been completely erased.',
      demoNote:
        'Demo preview: new entries are saved locally in your browser (zero third-party tracking). Ready to connect to an EU-hosted database on launch.',
    },
    privacy: {
      title: 'Privacy & GDPR Notice',
      body: [
        'Church of Evolution is a non-commercial art project by Dr. Karl Friehs. We follow strict data minimisation under the EU General Data Protection Regulation (GDPR).',
        'We only process the name you choose for your certificate, your optional email address (strictly if you opt into dispatches), your optional region for the Member Wall, and the date of registration.',
        'In this static preview, your certificate is generated 100% locally in your browser and your optional Member Wall entry is stored only in your browser’s localStorage — nothing is transmitted to external servers. You can erase your data at any time using the "Delete my data" button.',
        'For any questions or deletion requests once EU server hosting is active, contact: church.of.evolution@posteo.de.',
      ],
      close: 'Close',
    },
    footer: {
      slogan: 'Rejected in the Darwin Year. Founded anyway.',
      refrain: 'We are part of the current.',
      artProject: 'An art project by Dr. Karl Friehs. Joining is free and symbolic.',
      contactLabel: 'Contact',
      privacyButton: 'Privacy & GDPR',
      creditPrefix: 'Created by',
      creditSuffix: 'in collaboration with AI',
    },
  },

  de: {
    meta: {
      title: 'Church of Evolution — Wir sind Teil der Strömung.',
      description:
        'Ein Kunstprojekt von Dr. Karl Friehs. Vor vier Milliarden Jahren gegründet. 2023 offiziell eingetragen. Evolution in der Form einer Religion.',
    },
    nav: {
      journey: 'Zeitreise',
      faith: 'Unser Glaube',
      join: 'Beitreten',
      founder: 'Der Gründer',
      faq: 'FAQ',
      members: 'Familie',
    },
    hero: {
      title: 'Church of Evolution',
      lead1: 'Vor vier Milliarden Jahren gegründet. 2023 offiziell eingetragen.',
      lead2:
        'Dein ältester Verwandter ist eine einzelne Zelle. Zu deinen Cousins zählen eine Amsel, eine Eiche und ein eher stiller Pilz.',
      lead3:
        'Keine Wunder. Kein Dresscode. Nur die längste Familiengeschichte, die je erzählt wurde.',
      lead4: '',
      refrain: 'Wir sind Teil der Strömung.',
      artNotice: 'Ein Kunstprojekt. Dein eigener Glaube darf genau dort bleiben, wo er ist.',
      followLight: 'Folge dem Licht zurück in die Zeit',
      slogan: 'Im Darwin-Jahr abgelehnt. Trotzdem gegründet.',
    },
    story: {
      sectionLabel: 'Die Reise zurück in die Zeit',
      timelineTop: 'Heute',
      timelineBottom: 'Vor 4 Mrd. Jahren',
      nextStage: 'Folge dem Licht zurück in die Zeit',
      stages: [
        {
          id: 'today',
          yearDisplay: 'Heute',
          yearNumber: 0,
          timelineLabel: 'Heute',
          title: 'Du bist hier.',
          copy: 'Herzlichen Glückwunsch: Jeder einzelne deiner Vorfahren hat lange genug überlebt, um Kinder zu bekommen. Kein einziger ist gescheitert.',
          alt: 'Ein erwachsener Mensch aufrecht im Profil in tiefblauer Dunkelheit, beleuchtet von einem warmen goldenen Strahl.',
        },
        {
          id: 'erectus',
          yearDisplay: 'Vor 1,8 Millionen Jahren',
          yearNumber: 1_800_000,
          timelineLabel: '1,8 Mio. J.',
          title: 'Homo erectus.',
          copy: 'Aufrecht, rastlos, der Erste von uns, der aus Afrika aufbricht — über Kontinente hinweg.',
          alt: 'Homo erectus aufrecht im Profil mit leichter Vorwärtsneigung in warmem goldenem Randlicht.',
        },
        {
          id: 'australopithecus',
          yearDisplay: 'Vor 3,5 Millionen Jahren',
          yearNumber: 3_500_000,
          timelineLabel: '3,5 Mio. J.',
          title: 'Lucys Familie.',
          copy: 'Geht auf zwei Beinen, liebt noch die Bäume. Etwas kleiner, mit längeren Armen, den Blick zum Horizont.',
          alt: 'Australopithecus auf zwei Beinen im Profil in tiefblauer Dunkelheit, beleuchtet von warmem goldenem Licht.',
        },
        {
          id: 'chimp',
          yearDisplay: 'Vor 6 Millionen Jahren',
          yearNumber: 6_000_000,
          timelineLabel: '6 Mio. J.',
          title: 'Gemeinsame Zweige.',
          copy: 'Du und ein Schimpanse teilen euch ein Ur-Ur-Ur-… (wir hören hier auf) Großelternteil.',
          alt: 'Ein schimpansenähnlicher früher Vorfahre im Knöchelgang im Profil, beleuchtet von warmem goldenem Licht.',
        },
        {
          id: 'primate',
          yearDisplay: 'Vor 55 Millionen Jahren',
          yearNumber: 55_000_000,
          timelineLabel: '55 Mio. J.',
          title: 'Die ersten Primaten.',
          copy: 'Ein winziger Baumbewohner mit großen Augen. Aufmerksam im Dämmerlicht der Kronen.',
          alt: 'Ein winziger prähistorischer Baumbewohner-Primat mit großen leuchtenden Augen im goldenen Lichtstrahl.',
        },
        {
          id: 'mammal',
          yearDisplay: 'Vor 200 Millionen Jahren',
          yearNumber: 200_000_000,
          timelineLabel: '200 Mio. J.',
          title: 'Im Schatten der Farne.',
          copy: 'Ein kleines, pelziges, nervöses Säugetier. Versteckt sich vor Dinosauriern. Überlebt.',
          alt: 'Ein kleines pelziges Säugetier aus dem Mesozoikum auf Moos unter Farnen im goldenen Schein.',
        },
        {
          id: 'reptile',
          yearDisplay: 'Vor 300 Millionen Jahren',
          yearNumber: 300_000_000,
          timelineLabel: '300 Mio. J.',
          title: 'Schuppige Verwandtschaft.',
          copy: 'Schuppig, wechselwarm, beim Sonnenbaden. Immer noch Familie.',
          alt: 'Ein flaches, schuppiges frühes Reptil auf dunklem feuchtem Stein im warmen goldenen Licht.',
        },
        {
          id: 'tetrapod',
          yearDisplay: 'Vor 375 Millionen Jahren',
          yearNumber: 375_000_000,
          timelineLabel: '375 Mio. J.',
          title: 'Erste Schritte an Land.',
          copy: 'Ein mutiger Fisch kriecht an Land. Ohne ihn kein Wandern.',
          alt: 'Ein früher Tetrapode ähnlich Tiktaalik kriecht nachts aus flachem Wasser ans schlammige Ufer.',
        },
        {
          id: 'fish',
          yearDisplay: 'Vor 500 Millionen Jahren',
          yearNumber: 500_000_000,
          timelineLabel: '500 Mio. J.',
          title: 'Die Erfindung des Rückgrats.',
          copy: 'Kiemen, Flossen und ein Rückgrat. Hier beginnt deine Wirbelsäule.',
          alt: 'Ein urzeitlicher kieferloser Fisch mit Kiemen und Flossen in dunklem Tiefenwasser.',
        },
        {
          id: 'worm',
          yearDisplay: 'Vor 560 Millionen Jahren',
          yearNumber: 560_000_000,
          timelineLabel: '560 Mio. J.',
          title: 'Vorn, hinten und große Pläne.',
          copy: 'Ein winziger Wurm auf dem Meeresboden. Ein Vorn, ein Hinten und große Pläne.',
          alt: 'Ein durchscheinender segmentierter Meereswurm im dunklen Wasser unter goldenem Licht.',
        },
        {
          id: 'eukaryote',
          yearDisplay: 'Vor 2 Milliarden Jahren',
          yearNumber: 2_000_000_000,
          timelineLabel: '2 Mrd. J.',
          title: 'Es wird aufgeräumt.',
          copy: 'Eine Zelle mit Zellkern. Die Dinge ordnen sich.',
          alt: 'Eine durchscheinende eukaryotische Zelle mit goldenem Zellkern, Organellen und Geißel in dunklem Wasser.',
        },
        {
          id: 'protocell',
          yearDisplay: 'Vor 4 Milliarden Jahren',
          yearNumber: 4_000_000_000,
          timelineLabel: '4 Mrd. J.',
          title: 'Hallo, Vorfahre.',
          copy: 'Eine Zelle. Kein Plan. Kein Ziel. Nur ein Anfang. Hallo, Vorfahre.',
          alt: 'Eine große, einfache Urzelle in dunklem Tiefenwasser mit warmem goldenem Kern im Zentrum.',
        },
        {
          id: 'tree',
          yearDisplay: '4.000.000.000 Jahre — Eine Familie',
          yearNumber: 4_000_000_000,
          timelineLabel: 'Baum des Lebens',
          title: 'Wir sind eine Familie.',
          copy: 'Wir sind Teil der Strömung.',
          alt: 'Ein leuchtender Baum des Lebens, der aus einem Punkt entspringt und sich in goldenen Lichtfäden vor tiefblauer Dunkelheit verzweigt.',
        },
      ],
    },
    faith: {
      eyebrow: 'Anatomie einer Religion',
      heading: 'Unser Glaube',
      intro:
        'Religion ist die Form. Evolution ist der Inhalt. Vier einfache Bausteine tragen unsere gemeinsame Geschichte.',
      blocks: [
        {
          id: 'worldview',
          label: '01 · Weltbild',
          title: 'Evolution',
          description:
            'Jedes Lebewesen auf der Erde stammt von einem gemeinsamen Ursprung vor vier Milliarden Jahren ab. Eine Amsel, eine Eiche, ein Pilz und du sind buchstäblich Verwandte am selben Stammbaum — eine widerspruchsfreie Geschichte, getragen von Neugier und Wissenschaft.',
          alt: 'Eine moosbewachsene Eichenwurzel, wilde Waldpilze und eine Amsel im Schatten, beleuchtet von einem warmen goldenen Lichtstrahl.',
        },
        {
          id: 'dao',
          label: '02 · Das Transzendente',
          title: 'Das Dao (道)',
          quote:
            'Kein Richter auf einer Wolke. Der lebendige Fluss der Welt selbst: Entstehen, Wandeln, Vergehen.',
          description:
            'Das Dao gibt dem einen Namen, was größer ist als jedes einzelne Wesen — der unaufhörlichen Strömung des Werdens und Vergehens, an der jeder Stern, jeder Fluss und jede Zelle teilhat.',
          alt: 'Ein fließender Bergbach und Nebel über dunklen Bergen zur blauen Stunde, berührt von warmem goldenem Licht.',
        },
        {
          id: 'ethics',
          label: '03 · Ethik',
          title: 'Mitgefühl für alle Verwandten',
          description:
            'Wenn man begreift, dass der Wald, der Ozean und das Pilzgeflecht unter unseren Füßen zur eigenen Familie gehören, ist Fürsorge kein Gebot von oben mehr — sondern schlichter familiärer Anstand.',
          alt: 'Eine offene menschliche Hand hält behutsam ein frisches grünes Eichenblatt im warmen goldenen Licht vor tiefer Dunkelheit.',
        },
        {
          id: 'ritual',
          label: '04 · Ritual & Symbole',
          title: 'Der Leuchtturm & das Buch',
          description:
            'Ein Leuchtturm auf einer halben Sonne über einem offenen Buch: Licht gegen Dunkelheit, Erkenntnis gegen Dogma. Wir feiern den Darwin-Tag am 12. Februar, sprechen unsere vier stillen Sätze und erinnern uns: Wir sind Teil der Strömung.',
          alt: 'Eine leuchtende Fresnel-Linse eines Leuchtturms wirft einen goldenen Strahl über eine dunkle Küstenwarte aufs nächtliche Meer.',
        },
      ],
    },
    join: {
      eyebrow: 'Aufnahmezeremonie',
      heading: 'Tritt der Familie bei',
      intro:
        'Streng genommen bist du längst Mitglied. Schon seit vier Milliarden Jahren. Hiermit wird es nur offiziell.',
      step1Title: '1. Sag uns, wer du bist',
      nameLabel: 'Dein Name (wie er auf der Urkunde erscheinen soll)',
      namePlaceholder: 'z. B. Clara Darwin',
      emailLabel: 'E-Mail (optional)',
      emailPlaceholder: 'du@beispiel.de',
      emailHint: 'Wird nur gespeichert, wenn du unten zustimmst. Keine Weitergabe.',
      locationLabel: 'Stadt oder Region (optional, für die Mitgliederwand)',
      locationPlaceholder: 'z. B. Bielefeld, Deutschland',
      step2Title: '2. Sprich die Worte',
      step2Hint: 'Klicke auf jeden Satz, um ihn zu bestätigen.',
      refrainAnswer: 'Wir sind Teil der Strömung.',
      statements: [
        'Ich bin mit jedem Lebewesen verwandt.',
        'Wandel und Vielfalt sind die Art, wie die Natur erschafft.',
        'Manche Dinge sind größer als Worte.',
        'Ich bleibe neugierig, nicht dogmatisch.',
      ],
      consentNewsletter:
        'Gelegentliche Nachrichten der Church of Evolution (optional — erfordert E-Mail).',
      consentWall:
        'Meinen Namen & meine Region auf der öffentlichen Mitgliederwand anzeigen („Die Familie wächst“).',
      privacyPrefix:
        'DSGVO-Datensparsamkeit: Wir speichern nur deine Angaben oben. Lies unseren ',
      privacyLink: 'kurzen Datenschutzhinweis',
      submitButton: 'Urkunde ins Licht rücken',
      submitDisabledHint: 'Gib deinen Namen ein und bestätige alle vier Sätze.',
      certificateTagline: 'Vom Gründer signiert. Rahmbar. Pilzgeprüft.',
      downloadPdf: 'A4-PDF-Urkunde herunterladen',
      printCert: 'Urkunde drucken',
      resetCert: 'Weitere Urkunde ausstellen',
      footerNote:
        'Der Beitritt ist kostenlos und symbolisch. Dein eigener Glaube bleibt genau dort, wo er ist.',
      cert: {
        heading: 'Urkunde der evolutionären Verwandtschaft',
        certifiesPrefix: 'Hiermit wird bescheinigt, dass',
        certifiesMiddle:
          'seit ungefähr vier Milliarden Jahren Mitglied der Familie des Lebens ist und dies offiziell bestätigt hat am',
        certifiesEnd: '.',
        descendantPrefix: 'Nachfahre Nr.',
        founderRole: 'Gründer und Leiter',
        refrain: 'Wir sind Teil der Strömung.',
        daoCaption: 'Das Dao',
      },
    },
    founder: {
      eyebrow: 'Entstehungsgeschichte',
      heading: 'Der Gründer',
      storyParagraphs: [
        'Dr. Karl Friehs hatte die Idee Ende 2007. Darwins 200. Geburtstag stand bevor, und die VolkswagenStiftung suchte Projekte, um ihn zu feiern. Seine Frage war einfach: Wie bringt man Menschen dazu, eine wissenschaftliche Theorie zu lieben? Seine Antwort war weniger einfach: Man gibt ihr eine Kirche.',
        'Sechzig Projekte wurden eingereicht. Achtzehn wurden zur Präsentation eingeladen. Acht gewannen je 100.000 €. Die Church of Evolution war nicht darunter.',
        'Also wartete die Idee. Wie die Evolution selbst hatte sie Geduld. 2023 wurde der Name eingetragen, 2024 die Domain, und jetzt stehen die Türen offen.',
      ],
      slogan: 'Im Darwin-Jahr abgelehnt. Trotzdem gegründet.',
      dobzhanskyQuote:
        '„Nichts im Universum ergibt einen Sinn außer im Licht der Evolution“',
      dobzhanskyAuthor: 'Theodosius Dobzhansky',
      dobzhanskyNote: '(leicht abgewandelt)',
      portraitCaption: 'Dr. Karl Friehs — Gründer und Leiter, Bielefeld',
      portraitPlaceholderNote:
        'Original-Emblem der Church of Evolution · Austauschbar durch Karls Porträtfoto',
    },
    faq: {
      eyebrow: 'Ehrliche Antworten',
      heading: 'Häufig gestellte Fragen',
      items: [
        {
          q: 'Ist das eine echte Religion?',
          a: 'Es ist ein Kunstprojekt in der Form einer Religion. Stell es dir als eine Metapher vor, der man beitreten kann.',
        },
        {
          q: 'Muss ich meinen eigenen Glauben verlassen?',
          a: 'Ganz und gar nicht. Bring ihn einfach mit. Die Evolution teilt gern den Tisch.',
        },
        {
          q: 'Ist das ein Witz?',
          a: 'Halb Augenzwinkern, halb Ernst. Die Wissenschaft ist echt. Die Gewänder sind optional.',
        },
        {
          q: 'Was tun Mitglieder?',
          a: 'Neugierig bleiben, freundlich zu allen Verwandten sein (einschließlich der Pilze) und vielleicht am 12. Februar den Darwin-Tag feiern.',
        },
        {
          q: 'Kostet das etwas?',
          a: 'Nein. Vier Milliarden Jahre Mitgliedschaft, völlig kostenlos.',
        },
      ],
    },
    wall: {
      eyebrow: 'Gemeinschaft',
      heading: 'Die Familie wächst',
      subtitle:
        'Symbolische Mitglieder, die ein Licht auf der Karte gesetzt haben. Jeder Punkt ist ein Verwandter in der Strömung.',
      totalLabel: 'Registrierte Nachfahren',
      deleteButton: 'Meine Daten löschen (DSGVO)',
      deleteConfirm: 'Deinen lokal gespeicherten Mitgliedseintrag aus diesem Browser entfernen?',
      deletedNotice: 'Dein persönlicher Eintrag wurde vollständig gelöscht.',
      demoNote:
        'Demo-Vorschau: Neue Einträge werden nur lokal im Browser gespeichert (kein Tracking). Bereit für EU-Hosting zum Start.',
    },
    privacy: {
      title: 'Datenschutz & DSGVO',
      body: [
        'Church of Evolution ist ein nicht-kommerzielles Kunstprojekt von Dr. Karl Friehs. Wir folgen strikter Datensparsamkeit gemäß DSGVO.',
        'Wir verarbeiten ausschließlich den gewählten Namen für die Urkunde, optional deine E-Mail-Adresse (nur bei ausdrücklicher Zustimmung), optional deine Region für die Mitgliederwand sowie das Beitrittsdatum.',
        'In dieser statischen Vorschau wird deine Urkunde zu 100 % lokal im Browser erzeugt und dein optionaler Eintrag nur im localStorage deines Browsers gespeichert — es werden keine Daten an Dritte übertragen. Du kannst deine Daten jederzeit über „Meine Daten löschen“ entfernen.',
        'Bei Fragen oder Löschwünschen nach dem Start des EU-Servers: church.of.evolution@posteo.de.',
      ],
      close: 'Schließen',
    },
    footer: {
      slogan: 'Im Darwin-Jahr abgelehnt. Trotzdem gegründet.',
      refrain: 'Wir sind Teil der Strömung.',
      artProject: 'Ein Kunstprojekt von Dr. Karl Friehs. Der Beitritt ist kostenlos und symbolisch.',
      contactLabel: 'Kontakt',
      privacyButton: 'Datenschutz & DSGVO',
      creditPrefix: 'Erstellt von',
      creditSuffix: 'in Zusammenarbeit mit KI',
    },
  },
};
