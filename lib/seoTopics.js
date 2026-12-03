// Landing pages for what people search for. Copy describes Reliefy's service (who it's
// for, how it works, prices) and makes no clinical or outcome claims: those need a
// qualified reviewer. `match` picks the therapists shown (approved, bookable only).

export const TOPICS = [
  {
    slug: "online-therapy-india",
    nav: "Online therapy in India",
    title: "Online Therapy in India | Private Sessions from ₹1,200 | Reliefy",
    description:
      "Talk to a therapist online from anywhere in India. Private 40-minute sessions on Google Meet, pick your therapist, pay in rupees. Plans from ₹79 a month.",
    h1: "Online therapy in India, on your schedule",
    intro: [
      "Reliefy lets you talk one-to-one with a therapist from home, over a private Google Meet video call. You choose the therapist, you choose the time, and you pay in rupees.",
      "No waiting rooms, no travel, and nobody needs to know where you're going. Book a single session when you need one, or a monthly plan if you'd like regular support.",
    ],
    reasons: [
      "You've been carrying a lot and want someone neutral to talk to",
      "You'd like support but can't fit clinic visits around work or family",
      "You want to choose a therapist by language, experience and approach",
      "You'd rather start with one session before committing to more",
    ],
    match: {},
  },
  {
    slug: "mens-mental-health",
    nav: "Men's mental health",
    title: "Men's Mental Health Support Online | Talk Privately | Reliefy",
    description:
      "A private place for men to talk: one-to-one sessions with a therapist on Google Meet, a moderated community where you can use a nickname, and daily check-ins.",
    h1: "Support for men, in private",
    intro: [
      "A lot of men grow up being told to handle things alone. Talking to someone can feel unfamiliar, and that's okay. Reliefy is built so you can start quietly and at your own pace.",
      "Book a private video session with a therapist from your phone or laptop, join a moderated community under a nickname, or simply track how your days are going on your dashboard.",
    ],
    reasons: [
      "Work pressure, money worries or a career setback",
      "A breakup, divorce or strain at home",
      "Feeling low, on edge or not like yourself for a while",
      "Wanting to talk without friends or family finding out",
    ],
    match: {},
  },
  {
    slug: "anxiety-therapy-online",
    nav: "Anxiety",
    title: "Online Therapy for Anxiety in India | Reliefy",
    description:
      "Talk to a therapist who works with anxiety, online from anywhere in India. Private 40-minute sessions on Google Meet. Choose your therapist and time.",
    h1: "Talk to a therapist about anxiety",
    intro: [
      "If worry has been taking up more of your day than you'd like, talking it through with a professional can help you understand what's going on.",
      "These Reliefy therapists list anxiety among the areas they work with. Read their profiles, pick the one who feels right, and book a private session on Google Meet.",
    ],
    reasons: [
      "Worrying most days, even about small things",
      "Trouble switching off at night",
      "Avoiding situations because they feel overwhelming",
      "Wanting practical ways to cope day to day",
    ],
    match: { specialty: "Anxiety" },
  },
  {
    slug: "depression-counselling-online",
    nav: "Low mood & depression",
    title: "Online Counselling for Depression & Low Mood in India | Reliefy",
    description:
      "Talk to a therapist who works with depression and low mood, online from anywhere in India. Private sessions on Google Meet, plus daily mood check-ins.",
    h1: "Talk to someone about low mood",
    intro: [
      "When things have felt heavy for a while, it can be hard to know where to start. A conversation with a therapist is a good first step.",
      "These Reliefy therapists list depression among the areas they work with. Between sessions you can log your mood each day, and choose whether your therapist sees it.",
    ],
    reasons: [
      "Feeling low or flat for weeks",
      "Losing interest in things you used to enjoy",
      "Finding everyday tasks harder than usual",
      "Wanting someone to talk to who isn't family",
    ],
    match: { specialty: "Depression" },
  },
  {
    slug: "stress-burnout-support",
    nav: "Stress & burnout",
    title: "Stress & Burnout Support Online | Talk to a Therapist | Reliefy",
    description:
      "Feeling stretched thin at work or home? Book a private online session with a therapist on Google Meet, from ₹1,200, or join our community from ₹79 a month.",
    h1: "When work and life feel like too much",
    intro: [
      "Long hours, targets, exams, caring for family: stress builds up quietly. A session with a therapist gives you an hour that's just for you to step back and talk.",
      "Start with a single session, or choose a monthly plan with the same therapist each time. Daily check-ins and guided habits on your dashboard help between sessions.",
    ],
    reasons: [
      "Feeling exhausted even after rest",
      "Work stress spilling into home and sleep",
      "Exam or career pressure",
      "Wanting a routine that helps you recharge",
    ],
    match: {},
  },
  {
    slug: "relationship-counselling-online",
    nav: "Relationships",
    title: "Online Relationship Counselling in India | Reliefy",
    description:
      "Talk to a therapist who works with relationship issues, online from anywhere in India. Private 40-minute sessions on Google Meet.",
    h1: "Talk to a therapist about your relationships",
    intro: [
      "Relationships with partners, parents, friends and colleagues shape how we feel every day. When one is under strain, it helps to talk it through with someone outside it.",
      "These Reliefy therapists list relationship issues among the areas they work with. Sessions are one-to-one and private, on Google Meet.",
    ],
    reasons: [
      "Frequent arguments or distance with a partner",
      "A breakup or divorce",
      "Family expectations and pressure",
      "Difficulty setting boundaries",
    ],
    match: { specialty: "Relationship Issues" },
  },
  {
    slug: "therapy-in-hindi",
    nav: "Therapy in Hindi",
    title: "Online Therapy in Hindi | Hindi-Speaking Therapists | Reliefy",
    description:
      "Talk to a therapist in Hindi, online from anywhere. Private 40-minute sessions on Google Meet with Hindi-speaking therapists on Reliefy.",
    h1: "Therapy in Hindi",
    intro: [
      "It's easier to open up in the language you think in. These Reliefy therapists hold sessions in Hindi.",
      "Pick a therapist, choose a time on their calendar, and join a private Google Meet call from your phone or laptop.",
    ],
    reasons: [
      "You express yourself best in Hindi",
      "You'd like your parents or family to be able to use the service too",
      "You want a therapist who understands your context",
    ],
    match: { language: "Hindi" },
  },
];

export const topicBySlug = (slug) => TOPICS.find((t) => t.slug === slug);

// How booking works, shared by the landing pages (matches the home page FAQ).
export const HOW_IT_WORKS = [
  ["Choose a plan", "One session, or a monthly plan. A short questionnaire helps us understand what you're looking for."],
  ["Pick your therapist", "Read profiles: specialties, languages, experience and who they work with."],
  ["Pay and pick a time", "Pay securely in rupees, then choose a slot on your therapist's calendar."],
  ["Talk on Google Meet", "A private 40-minute video call. Afterwards your therapist shares a short summary and next steps."],
];

export const TOPIC_FAQ = [
  [
    "How do online sessions work?",
    "Sessions are private, 40-minute video calls on Google Meet. After you pay, you choose a time on your therapist's calendar and get a private meeting link.",
  ],
  [
    "Can I choose my therapist?",
    "Yes. Every therapist has a profile with their specialties, languages, experience and the people they work with. You pick the one who feels right.",
  ],
  [
    "Is it private?",
    "Yes. Sessions are between you and your therapist, and we never sell your data. Your therapist only sees your daily check-ins if you choose to share them.",
  ],
  [
    "Can I cancel?",
    "Monthly plans can be cancelled anytime from your dashboard. Your plan stays active until the end of the period you've paid for.",
  ],
  [
    "Is Reliefy for emergencies?",
    "No. If you're in danger or thinking about suicide, call Tele-MANAS on 14416 (free, 24x7) or 112 right away.",
  ],
];
