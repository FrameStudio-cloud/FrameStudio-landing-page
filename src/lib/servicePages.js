/**
 * The service pages that live under `/services/<slug>`.
 *
 * One entry publishes a page everywhere: the route in `App.jsx`, the "read the
 * full page" link on `/services`, the nav dropdown, the footer column, the
 * prerender list and the sitemap. Nothing here is hand-typed twice, because the
 * moment a link is typed by hand it points at a page that was renamed or never
 * shipped.
 *
 * Rules that keep these pages worth reading:
 * - `answer` is the direct answer, in 40–55 words, and it is the first thing on
 *   the page. It is what a snippet or an assistant quotes, and it is the only
 *   paragraph allowed to repeat the headline.
 * - `deliverables` are countable. `excluded` is not optional — a page that never
 *   says what it will not do reads like a brochure.
 * - `faq` answers the question people actually type, including the awkward ones
 *   ("do I need a Facebook page?", "can you add it to a site you didn't build?").
 * - `price` is the one figure the page prints. It is written literally for now;
 *   when the pricing system lands, this object is the only thing that changes.
 *   Never print a second figure in the body copy — link `/pricing`.
 * - `proof` links only work that exists. Nothing invented, no testimonials.
 * - `object.caption` says out loud that the drawing is an illustration.
 */

export const SERVICE_PAGES = [
  /* ------------------------------------------------------------------------ */
  {
    slug: 'websites',
    label: 'Websites',
    navDesc: 'Five pages, one action each',
    navGroup: 'Build',
    title: 'Website design in Kenya — built for a phone on 3G | FrameStudio',
    description:
      'Five pages, built mobile-first and tested on a slow connection, one clear action per page, and the domain in your own name. From {price}.',
    h1: { before: 'A website that closes before they ', accent: 'call', after: '.' },
    lead:
      'Five pages, one clear action each, tested on a phone on a slow connection — because that is how your customer will open it.',
    answer:
      'A five-page website built mobile-first and tested on a 3G connection, with one primary action per page, WhatsApp and form paths that reach you, and the domain and hosting held in your own name. Built in one to two weeks. From {price}.',
    plan: 'starter',
    service: 'Website',
    spec: [
      { label: 'From', item: 'Starter', value: 'KSh 15,000' },
      { label: 'Build time', value: '1–2 weeks' },
      { label: 'Pages', value: 'Up to five' },
      { label: 'Yours', value: 'Domain & hosting, in your name' },
    ],
    includedLead: 'What you get',
    deliverables: [
      'Up to five pages agreed in writing — home, about, services, gallery, contact',
      'Mobile-first, and built to a speed budget tested on a slow connection',
      'One primary action per page: WhatsApp, a form, a call, or directions',
      'Titles, descriptions, schema and your Google Business Profile',
      'Owner training and a handover in your name, not ours',
    ],
    excluded: [
      'Copywriting from scratch — we edit what you bring',
      'Photography or video',
      'Domain and hosting fees, billed annually by the provider and always in your name',
      'E-commerce beyond a product catalogue — a catalogue is its own smaller build, quoted separately',
    ],
    timeline: '1–2 weeks',
    object: {
      title: 'Five pages. Five decisions.',
      lead:
        'Every page has exactly one job. If a page cannot name its job in a sentence, it does not get built — that is the whole method.',
      caption: 'Illustration · the shape of a five-page site, not a live build',
    },
    steps: [
      {
        step: '01',
        title: 'What you sell, and to whom',
        gets: 'A written scope',
        desc: 'One conversation about the business, the customer, and what a lost enquiry costs you.',
      },
      {
        step: '02',
        title: 'Layout before code',
        gets: 'A first look',
        desc: 'Page order and one action per page, agreed before anything is built.',
      },
      {
        step: '03',
        title: 'The real thing, on a link',
        gets: 'A staging URL',
        desc: 'You open it on your own phone, on your own network, while it is still being built.',
      },
      {
        step: '04',
        title: 'Keys in your name',
        gets: 'The handover',
        desc: 'Domain, hosting and accounts transfer to you, and we sit with you once so you can edit the words.',
      },
    ],
    faq: [
      {
        q: 'How much does a website cost in Kenya?',
        a: 'A five-page Starter site is {price}. A product catalogue is a smaller build, and a larger scope with payments or a bot is quoted per job. You get a fixed quote in writing before any work starts.',
      },
      {
        q: 'How long does it take?',
        a: 'One to two weeks from the day we have your words and photographs. The clock starts when we have the content, not when we have the deposit — a site waiting on copy is the usual reason a build slips.',
      },
      {
        q: 'Do you write the copy?',
        a: 'No. We edit what you bring. Copywriting from scratch is quoted separately, because a site written by someone who has never spoken to your customers reads exactly like one.',
      },
      {
        q: 'Can I change the words myself afterwards?',
        a: 'Yes. We sit with you once and show you how, so a price change or a new phone number does not need a phone call to us.',
      },
      {
        q: 'Who owns the domain and the hosting?',
        a: 'You do, from day one. Both are registered in your name and billed to you by the provider. We never hold your domain as leverage — if you leave, you take the site with you.',
      },
      {
        q: 'Will it work on a cheap phone?',
        a: 'It is built on a phone first, on a slow connection. The budget we build and test against is 1.1 seconds on 3G — that is a target we measure, not a promise about a site we have not built yet.',
      },
      {
        q: 'Can it take M-Pesa?',
        a: 'Yes, and it is a separate job with its own provider approvals. The payments page covers what that involves.',
      },
    ],
    proof: [
      {
        label: 'The work',
        to: '/portfolio',
        desc: 'Real builds, with the screens and the system behind each one.',
      },
      {
        label: 'Keel',
        to: '/keel',
        desc: 'Our own product — proof the studio ships software, not just pages.',
      },
      {
        label: 'This site',
        to: '/developers',
        desc: 'The stack under it, published as a component library.',
      },
    ],
    price: {
      prefix: 'From',
      value: 'KSh 15,000',
      item: 'Starter',
      note: 'Starter · up to five pages. A catalogue is its own smaller build, and a larger scope is quoted in writing.',
    },
    related: ['whatsapp-bots', 'mpesa-payments', 'seo'],
  },

  /* ------------------------------------------------------------------------ */
  {
    slug: 'whatsapp-bots',
    label: 'WhatsApp bots',
    navDesc: 'Answers at 2am, hands over when unsure',
    navGroup: 'Build',
    title: 'WhatsApp bots for Kenya — Meta setup done for you | FrameStudio',
    description:
      "WhatsApp bots that answer, take the order and hand over to a human. We handle Meta's verification for you. From {price}.",
    h1: { before: 'The shop that answers at ', accent: '2am', after: '.' },
    lead:
      'One conversation, written properly: hours, location, price, stock, and how to order. Customers tap instead of typing, and it hands the thread to you the moment it is unsure.',
    answer:
      'A bot that answers the five questions you answer all day — hours, location, price, stock and how to order — with tappable buttons and a handover to a human when it cannot help. On WhatsApp we run Meta\'s verification for you. From {price}; Telegram is the smaller job.',
    plan: 'business',
    service: 'WhatsApp Bot',
    spec: [
      { label: 'From', item: 'WhatsApp bot', value: 'KSh 25,000' },
      { label: 'Build time', value: '1–2 weeks' },
      { label: 'Channels', value: 'WhatsApp & Telegram' },
      { label: 'Meta setup', value: 'Done for you' },
    ],
    includedLead: 'What you get',
    deliverables: [
      'Meta Business verification and the Facebook Developer app, handled on your behalf',
      'Your number moved onto the WhatsApp Cloud API, with the message templates approved',
      'One scripted flow: hours, location, price, stock, booking',
      'Tappable buttons and quick replies, so nobody has to type',
      'Handover to a human the moment the bot cannot help',
      'Orders and bookings land where you already look — not in a new dashboard',
      'Answers you can edit yourself, without calling us',
    ],
    excluded: [
      "Message and API fees charged by Meta — billed to your account, never marked up by us",
      'Bulk broadcast campaigns',
      'SMS bots — WhatsApp and Telegram only',
      'One-off integrations with a system you already run — quoted separately',
    ],
    timeline: '1–2 weeks once verification clears',
    object: {
      title: 'One conversation, drawn.',
      lead:
        'A customer taps through the four things they came for. The moment the thread leaves the script, it stops being a bot and becomes your inbox.',
      caption: 'Sample conversation · the real flow is written around your business',
    },
    steps: [
      {
        step: '01',
        title: 'The five questions',
        gets: 'A written flow',
        desc: 'We write down what you answer all day, in the words you use, then agree where the bot must stop.',
      },
      {
        step: '02',
        title: 'Meta, on your behalf',
        gets: 'A verified business',
        desc: 'Business Manager, verification documents, the Developer app set to Live, and templates submitted to Meta.',
      },
      {
        step: '03',
        title: 'Your number moves',
        gets: 'A live bot',
        desc: 'The number comes off the WhatsApp Business app on your phone and onto the Cloud API. We plan that day with you.',
      },
      {
        step: '04',
        title: 'You test it first',
        gets: 'The handover',
        desc: 'You break it before a customer does. Editing the answers is taught, not hidden.',
      },
    ],
    faq: [
      {
        q: 'How much does a WhatsApp bot cost in Kenya?',
        a: 'Setup starts at {price} for one properly written flow, and the Meta setup is included in that. Keeping it tuned is an optional monthly plan. Meta charges separately for messages.',
      },
      {
        q: 'Do I need a Facebook page?',
        a: 'You need a Facebook Business Page and a Meta Business Manager account. If you have neither, we create them with you — that is part of the job, not an extra fee.',
      },
      {
        q: 'Can I keep my current number?',
        a: 'Usually. Moving a number onto the Cloud API takes it off the WhatsApp Business app, so it cannot stay in both. We plan the switch with you so you are not offline while it happens.',
      },
      {
        q: 'How long does Meta verification take?',
        a: "Business verification runs on Meta's clock, not ours — often days, sometimes longer if the documents are unclear. We start it on day one and build the flow in parallel, so nothing waits on the approval.",
      },
      {
        q: 'What are the message fees?',
        a: 'Meta bills per conversation beyond its free tier, against your own Meta account. We never mark those up. We will tell you the current rate before you decide, and if the volume makes the bot uneconomic we say so.',
      },
      {
        q: 'Can I change the answers myself?',
        a: 'Yes. Prices, hours and stock answers are yours to edit. The script structure stays with us because a change there is what breaks a flow.',
      },
      {
        q: 'What happens when the bot cannot answer?',
        a: 'It hands the thread to you. It does not guess a price and it does not invent stock — a bot that is confidently wrong costs more than no bot.',
      },
      {
        q: 'Do you build Telegram bots too?',
        a: 'Yes, and they are the quicker job. Telegram needs a token from BotFather and a webhook — no business verification, no document queue, no per-conversation fee. If you want something live this week to find out whether a bot earns its keep, start there and move to WhatsApp once it does.',
      },
    ],
    proof: [
      {
        label: 'Keel Assistant',
        to: '/keel',
        desc: 'The same rule — answer from real stock, hand over when unsure — running inside a shop.',
      },
      {
        label: 'How we work',
        to: '/services',
        desc: 'The five steps, and what you hold at the end of each one.',
      },
    ],
    price: {
      prefix: 'From',
      value: 'KSh 25,000',
      item: 'WhatsApp bot',
      note: "Setup on WhatsApp, with the Meta verification and Developer app included. Meta's message fees are billed to your account, and Telegram is a separate, smaller build.",
    },
    related: ['telegram-bots', 'mpesa-payments', 'keel'],
  },

  /* ------------------------------------------------------------------------ */
  {
    slug: 'telegram-bots',
    label: 'Telegram bots',
    navDesc: 'A bot live this week, no verification',
    navGroup: 'Build',
    title: 'Telegram bots for Kenyan businesses — no queue | FrameStudio',
    description:
      'A Telegram ordering bot: menu or product flow, quantities, delivery and a confirmation the customer keeps. No Meta verification. From {price}.',
    h1: { before: 'A bot that goes live this ', accent: 'week', after: '.' },
    lead:
      'Telegram asks for a token, not a business licence. One conversation written properly, running on the phone you already carry — and the same flow moves onto WhatsApp when it earns its place.',
    answer:
      'An ordering bot on Telegram: one scripted flow for your menu or product line, with quantities, delivery details and a confirmation the customer keeps. Tappable buttons, no typing, and a handover to you the moment it runs out of answers. Setup takes days, not weeks. From {price}.',
    plan: 'starter',
    service: 'Telegram Bot',
    spec: [
      { label: 'From', item: 'Ordering bot', value: 'KSh 15,000' },
      { label: 'Build time', value: 'Days, not weeks' },
      { label: 'Setup', value: 'A token and a webhook' },
      { label: 'Verification', value: 'None required' },
    ],
    includedLead: 'What you get',
    deliverables: [
      'One scripted flow for your menu or product line',
      'Quantities, delivery details and a confirmation the customer keeps',
      'Tappable buttons and inline keyboards, so nobody has to type',
      'Handover to a human the moment it runs out of answers',
      'Your own bot on your own token — revoke our access whenever you like',
      'Set up in your name, not ours, and written to port to WhatsApp later',
    ],
    excluded: [
      'The Meta Business verification and the WhatsApp migration — the other page, and the longer job',
      'Bulk broadcast campaigns',
      'SMS bots',
      'Taking payments inside the chat — quoted separately',
    ],
    timeline: 'Days, not weeks',
    object: {
      title: 'A command, four buttons, one handover.',
      lead:
        'The bot answers what you answer all day, and stops at the edge of its script. What it cannot do, it says so — then passes the thread to you.',
      caption: 'Sample conversation · the real flow is written around your business',
    },
    steps: [
      {
        step: '01',
        title: 'The five questions',
        gets: 'A written flow',
        desc: 'What you answer all day, in your words, and the exact point where the bot must stop guessing.',
      },
      {
        step: '02',
        title: 'Token and webhook',
        gets: 'A live bot',
        desc: 'BotFather, a webhook and a host. An afternoon, not a queue — no documents leave your business.',
      },
      {
        step: '03',
        title: 'You break it first',
        gets: 'The handover',
        desc: 'You test it on your own phone before a customer does, and we show you how to change the answers.',
      },
      {
        step: '04',
        title: 'Move it when it earns it',
        gets: 'A second channel',
        desc: 'The same flow ports to WhatsApp once the orders justify Meta verification and its per-message fees.',
      },
    ],
    faq: [
      {
        q: 'How much does a Telegram bot cost?',
        a: 'From {price} for one properly written flow. It is less than the WhatsApp build because none of the Meta paperwork exists — the writing and the testing are the same work.',
      },
      {
        q: 'Will my customers actually use Telegram?',
        a: "Often not. Telegram's audience in Kenya is smaller than WhatsApp's, and no amount of good bot design changes that. It is the right build when you want to test an idea cheaply, when your customers are already in a Telegram group, or when the bot is for staff rather than buyers. If your buyers are on WhatsApp, read that page instead — we would rather lose the quick sale than build you a bot nobody opens.",
      },
      {
        q: 'Do I need a business licence or verification?',
        a: 'No. BotFather issues a token to a Telegram account. There are no documents to submit, no business verification and no approval queue — which is the entire reason this build is days instead of weeks.',
      },
      {
        q: 'How long does it take?',
        a: 'Days. Usually one working session to write and wire the flow, and a second to test it and trim what the testing turned up.',
      },
      {
        q: 'Can it become a WhatsApp bot later?',
        a: 'Yes, and that is the point of doing it in this order. The conversation is the valuable part and it ports. What changes on WhatsApp is the Meta verification and the per-conversation fees.',
      },
      {
        q: 'Who owns the bot?',
        a: 'You do. The bot lives on your token, in your account. You can revoke our access at any time, and the bot keeps its name and its users.',
      },
      {
        q: 'Can it take payments?',
        a: 'It can be built to, but that is separate work — M-Pesa inside a chat needs the Daraja integration and its own approvals. Most bots take the order and leave the payment to the conversation.',
      },
      {
        q: 'What can it not do?',
        a: 'It will not invent a price, guess stock, or pretend to be a person. It also does not replace a human at the end — it hands over, which is the only honest way to run one.',
      },
    ],
    proof: [
      {
        label: 'WhatsApp builds',
        to: '/services/whatsapp-bots',
        desc: 'The same flow on the app your customers already open.',
      },
      {
        label: 'Pricing',
        to: '/pricing',
        desc: 'What a bot costs next to a site, in one list.',
      },
      {
        label: 'How we work',
        to: '/services',
        desc: 'The steps, and what you hold at the end of each.',
      },
    ],
    price: {
      prefix: 'From',
      value: 'KSh 15,000',
      item: 'Ordering bot',
      note: 'Setup and the flow, with the bot token in your own name. The WhatsApp build is the larger job.',
    },
    related: ['whatsapp-bots', 'mpesa-payments', 'pricing'],
  },

  /* ------------------------------------------------------------------------ */
  {
    slug: 'mpesa-payments',
    label: 'M-Pesa & payments',
    navDesc: 'Daraja, Paystack, reconciliation',
    navGroup: 'Build',
    title: 'M-Pesa (Daraja) & Paystack integration | FrameStudio',
    description:
      'M-Pesa via Daraja and card payments via Paystack, with a verified webhook and reconciliation. Included in the Business build.',
    h1: { before: 'Paid, matched, and never ', accent: 'lost', after: '.' },
    lead:
      'An M-Pesa prompt on the phone, a callback you can trust, and a payment that finds its order — including when the customer closes the tab.',
    answer:
      "M-Pesa through Safaricom's Daraja API and card or wallet payments through Paystack, wired into your site with a server-side callback, a verified webhook, and a payment record that cannot be counted twice. Included with the Business build, from {price}.",
    plan: 'business',
    service: 'M-Pesa / Payments',
    spec: [
      { label: 'Business build', item: 'Business', value: 'KSh 55,000' },
      { label: 'M-Pesa alone', item: 'M-Pesa payments (Daraja)', value: 'KSh 30,000' },
      { label: 'Paystack alone', item: 'Paystack payments', value: 'KSh 20,000' },
      { label: 'Build time', value: '2–4 weeks' },
    ],
    includedLead: 'What you get',
    deliverables: [
      "STK push — the prompt arrives on the customer's phone, not a Paybill number to copy",
      'A server-side callback, so a closed tab cannot lose a payment',
      'A signed webhook, checked against the provider, and a unique reference so one payment never records twice',
      'Every payment matched to the order or invoice it paid, not just a text message',
      'Paystack for cards and wallets, with payment links and invoicing',
      'Reconciliation you can read: what came in, what it paid for, what is still owed',
    ],
    excluded: [
      'Transaction fees charged by Safaricom or Paystack — billed to your own account',
      "Approval of your merchant account — we prepare the application, but Daraja and Paystack approve it",
      'Refunds policy and chargebacks',
      'Hardware, tills and card machines',
    ],
    timeline: '2–4 weeks, including provider approval',
    object: {
      title: 'Where the money goes, step by step.',
      lead:
        'Four things happen between a tapped button and a matched sale. Most sites implement the first one and hope for the rest.',
      caption: 'Illustration · the sequence as implemented, with sample amounts',
    },
    steps: [
      {
        step: '01',
        title: 'The prompt',
        gets: 'A request on the phone',
        desc: 'The amount is read server-side from your own record — never taken from the browser.',
      },
      {
        step: '02',
        title: 'The callback',
        gets: 'A confirmed payment',
        desc: 'Daraja calls your endpoint. The result is checked before anything is marked paid.',
      },
      {
        step: '03',
        title: 'The match',
        gets: 'An order that is paid',
        desc: 'The reference is tied to the order or invoice, so a payment cannot pay the wrong thing.',
      },
      {
        step: '04',
        title: 'The webhook',
        gets: 'Nothing lost',
        desc: 'The durable path. If the customer closes the tab, the webhook still records the payment.',
      },
    ],
    faq: [
      {
        q: 'How much does M-Pesa integration cost?',
        a: 'It is included in the Business build. On its own — added to a site that already exists — M-Pesa and Paystack are separate lines in the price list, because the work is the same whoever made the page.',
      },
      {
        q: 'Do I need my own Daraja account?',
        a: 'Yes — the shortcode and the money must be in your name. We prepare and submit the application with you, and walk it through approval. A paybill registered to someone else is how businesses lose control of their own takings.',
      },
      {
        q: 'How long does it take?',
        a: 'Two to four weeks including provider approval. The build itself is a few days; Daraja and Paystack are the part that sets the date.',
      },
      {
        q: 'What do the transaction fees cost?',
        a: "Safaricom's and Paystack's published tariffs, billed to your account. We never sit in the middle of your money — the payment goes from the customer to you.",
      },
      {
        q: 'Can you add it to a site you did not build?',
        a: 'Usually. We need access to the code and somewhere to deploy one endpoint. If neither exists, the honest answer is that the checkout needs rebuilding, and that is quoted as its own job.',
      },
      {
        q: 'What happens if the customer closes the tab?',
        a: 'The webhook records the payment regardless. The page is a convenience; the webhook is the record. This is the single thing that separates a working integration from a demo.',
      },
      {
        q: 'Can it reconcile to invoices?',
        a: 'Yes — an invoice is sent, the balance is charged, and the payment is recorded against it. The invoice page on this site runs on exactly that flow, and you can open a demo of it.',
      },
      {
        q: 'Do you also support cards?',
        a: 'Yes, through Paystack — cards and wallets, alongside M-Pesa. Some customers will never use mobile money, and losing them at checkout is an odd thing to accept.',
      },
    ],
    proof: [
      {
        label: 'See the flow',
        to: '/invoice/demo',
        desc: 'A working invoice with its pay panel. Demo data — nothing charges anyone.',
      },
      {
        label: 'Keel',
        to: '/keel',
        desc: 'The till, the reconciliation and the invoices, already running in shops.',
      },
      {
        label: 'Pricing',
        to: '/pricing',
        desc: 'What the Business build includes, and what it costs.',
      },
    ],
    price: {
      prefix: 'In Business —',
      value: 'KSh 55,000',
      item: 'Business',
      note: 'The Business build includes both integrations. On its own, each is a separate line in the price list.',
    },
    related: ['websites', 'whatsapp-bots', 'pricing'],
  },

  /* ------------------------------------------------------------------------ */
  {
    slug: 'custom-builds',
    label: 'Custom builds',
    navDesc: 'Portals and systems, scoped like software',
    navGroup: 'Build',
    title: 'Custom software and portals for Kenyan businesses | FrameStudio',
    description:
      'Booking systems, customer portals and multi-branch reporting, scoped in writing and priced on the work rather than the page count.',
    h1: { before: 'The system you need has not been ', accent: 'built', after: ' yet.' },
    lead:
      'Booking, portals, catalogues, a dashboard for three branches — scoped like software, priced on the work, and handed over in your name.',
    answer:
      'Custom builds for the work off-the-shelf tools do not cover: booking systems, customer portals, multi-branch reporting, and the integrations between systems you already run. Scoped in writing, priced on the work rather than the page count, and handed over in your name.',
    plan: 'custom',
    service: 'Custom Build',
    spec: [
      { label: 'Pricing', item: 'Custom', value: "Let's talk" },
      { label: 'Typical build', value: '3–8 weeks' },
      { label: 'Starts with', value: 'A written scope' },
      { label: 'Handover', value: 'Code and accounts, yours' },
    ],
    includedLead: 'What a custom build covers',
    deliverables: [
      'A written scope: what is built, what is explicitly not, and what it costs',
      'One workflow done properly, rather than five half-finished screens',
      'Roles — a teller sees the counter, you see the margin',
      'Integrations with the systems you already run, where they expose an API',
      'A staging link you open on your own phone while it is being built',
      'Code, database and accounts handed over in your name',
    ],
    excluded: [
      'Hardware, networking and installation',
      'Typing up paper records — quoted separately',
      'A native iOS or Android app — quoted separately, and usually unnecessary',
      'Support past the agreed window — that is the maintenance plan',
    ],
    timeline: '3–8 weeks, depending on scope',
    object: {
      title: 'Scope first. Screens second.',
      lead:
        'The expensive part of a custom build is the part nobody wrote down. We write it, agree it, then build against it — and the quote comes from the rules, not the page count.',
      caption: 'Illustration · how scope grows, not a promise about your build',
    },
    steps: [
      {
        step: '01',
        title: 'What costs you money',
        gets: 'A written scope',
        desc: 'One workflow in your words, with the people it involves and the paper it replaces named out loud.',
      },
      {
        step: '02',
        title: 'The smallest version',
        gets: 'A first screen',
        desc: 'We build the one screen that proves the idea before the rest of it is committed to. If it is wrong, we find out cheaply.',
      },
      {
        step: '03',
        title: 'It runs alongside',
        gets: 'A staging link',
        desc: 'The real thing, on your own data, while the notebook still works. Nobody bets the month on a switchover.',
      },
      {
        step: '04',
        title: 'The switch',
        gets: 'Keys in your name',
        desc: 'Code, database and accounts transfer to you. Not a login we keep, and not a subscription you cannot leave.',
      },
    ],
    faq: [
      {
        q: 'How much does a custom build cost?',
        a: 'It is quoted per scope, because the work is in the rules rather than the screens — two builds with the same number of pages can differ by a factor of five. You get the written scope and the figure before anything is built, and we tell you when an existing tool would be cheaper. That happens more often than you would expect.',
      },
      {
        q: 'How long does it take?',
        a: 'Three to eight weeks for most builds. A booking system sits near the shorter end; anything with an integration into an older system sits near the longer end, because the waiting is usually on the other side.',
      },
      {
        q: 'Why not just use a template or a subscription tool?',
        a: 'Sometimes you should, and we will say so. A custom build earns its price when the workflow is genuinely yours — a rule a template cannot express, or two systems that have to agree. If Keel already covers it, we will point you there instead.',
      },
      {
        q: 'Do I own the code?',
        a: 'Yes. The repository, the database and the hosting accounts are handed over in your name. If you leave, you take the system with you — and if the next developer cannot read it, that is our failure, not yours.',
      },
      {
        q: 'Can it connect to what I already run?',
        a: 'If the other system exposes an API, usually yes. If it does not, the honest options are a manual import or replacing that piece, and we will tell you which one we think is worth the money before we quote it.',
      },
      {
        q: 'Do I get an app on the Play Store?',
        a: 'Not by default. Most of what people want an app for is a camera, a notification and a login, and a mobile web app does all three without a store review. A native app is quoted separately when there is a real reason for one.',
      },
      {
        q: 'Can you take over a half-finished build?',
        a: 'Sometimes. We read the code first, then tell you honestly whether finishing it is cheaper than starting again. Roughly half the time it is not, and saying so early saves everyone the invoice.',
      },
      {
        q: 'What happens after launch?',
        a: 'A support window is included, then the monthly maintenance plan if you want us to keep watching it. Nothing is bundled in secretly — the scope says exactly what the window covers.',
      },
    ],
    proof: [
      {
        label: 'Keel',
        to: '/keel',
        desc: 'The custom build we kept being asked for, now a product.',
      },
      {
        label: 'The work',
        to: '/portfolio',
        desc: 'Screens and systems from builds that shipped.',
      },
      {
        label: 'How we work',
        to: '/services',
        desc: 'Five steps, and what you hold at the end of each.',
      },
    ],
    price: {
      prefix: '',
      value: "Let's talk",
      item: 'Custom',
      note: 'Quoted per scope, written and agreed before work starts. Page count is not the measure — the rules behind the screens are.',
    },
    related: ['websites', 'mpesa-payments', 'keel'],
  },

  /* ------------------------------------------------------------------------ */
  {
    slug: 'website-maintenance',
    label: 'Website maintenance',
    navDesc: 'A monthly plan, and a person to call',
    navGroup: 'Grow',
    title: 'Website maintenance in Kenya — monthly support | FrameStudio',
    description:
      'A monthly plan for updates, backups, monitoring and small edits, with a person on WhatsApp instead of a ticket queue. From {price}.',
    h1: { before: 'A site that stays ', accent: 'working', after: '.' },
    lead:
      'Updates, backups, a monitor that tells us before it tells you, and one person to message when something looks wrong.',
    answer:
      'A monthly plan for the site you already have: updates to the site and its libraries, scheduled backups, uptime monitoring, and small content edits done for you. One figure a month, no hourly billing, and a person on WhatsApp. From {price}, with a second tier that covers the bot too.',
    plan: 'custom',
    service: 'Website Maintenance',
    spec: [
      { label: 'Care', item: 'Care', value: 'KSh 3,000 / month' },
      { label: 'Support', item: 'Support', value: 'KSh 7,500 / month' },
      { label: 'Response', value: 'One working day' },
      { label: 'Billing', value: 'Monthly' },
    ],
    includedLead: 'What the month covers',
    deliverables: [
      'Updates to the site, its libraries and its host, so it does not fall over quietly',
      'A backup on a schedule, and a check that the backup actually restores',
      'Uptime monitoring — we hear about an outage before a customer tells you',
      'Small content edits: a price, an hour, a phone number, a new photo',
      'A person on WhatsApp, not a ticket queue',
      'A short note each month on what changed and what it cost',
    ],
    excluded: [
      'New pages, features and redesigns — quoted as their own job',
      'Copywriting and photography',
      'Sites we did not build, until we have read the code and said yes',
      'Emergency work outside agreed hours — quoted separately',
    ],
    timeline: 'Monthly',
    object: {
      title: 'A month of small things, done.',
      lead:
        'Maintenance is not a feature list. It is the queue of things that quietly break, worked through before anyone notices — and the record that it happened.',
      caption: 'Illustration · a sample month of work, not a client record',
    },
    steps: [
      {
        step: '01',
        title: 'We read the site first',
        gets: 'A list',
        desc: 'What is fragile, what is out of date, and what would break first. If it is a tangle, we say so before taking a month of your money.',
      },
      {
        step: '02',
        title: 'The plan starts',
        gets: 'Cover',
        desc: 'Updates, backups and monitoring switched on, and the access needed to act on them.',
      },
      {
        step: '03',
        title: 'You message',
        gets: 'An edit, done',
        desc: 'A price, an hour, a new photo — sent on WhatsApp and changed, instead of waiting until the next redesign.',
      },
      {
        step: '04',
        title: 'Each month',
        gets: 'A note',
        desc: 'What changed, what went down, what it cost. Short enough to read and specific enough to check.',
      },
    ],
    faq: [
      {
        q: 'How much does website maintenance cost?',
        a: 'There are two tiers. Care covers the site — hosting and uptime checks, small content changes, security and dependency updates, and a reply when something breaks. Support adds the bot: flow tweaks as your menu changes, Meta message fees passed through at cost, and a person to call when it is losing orders.',
      },
      {
        q: 'What counts as a small edit?',
        a: 'A price, an opening hour, a phone number, a photo, a paragraph. Adding a page or a feature is a job, not an edit, and it is quoted as one — the plan is not a way to get a redesign on a monthly fee.',
      },
      {
        q: 'Do you maintain sites you did not build?',
        a: 'Sometimes. We read the code and the host first. If it is a tangle, we quote the clean-up rather than pretending a monthly plan will hold it together — that would fail in the third month and look like our fault.',
      },
      {
        q: 'What happens if the site goes down?',
        a: 'The monitor tells us, and we start on it. If the cause is the host, we chase them rather than you. What we cannot promise is that a host never falls over — only that you hear it from us, with a plan, instead of from a customer.',
      },
      {
        q: 'Do I have to move my hosting to you?',
        a: 'No. We need access, not ownership. Your domain and hosting stay in your name, and the plan works on top of whatever you already pay for.',
      },
      {
        q: 'Why not just fix it when it breaks?',
        a: 'Because the expensive break is the one nobody saw: a certificate that expires on a Friday, a dependency with a hole in it, a backup that was never once restored. The monthly fee is smaller than one lost weekend.',
      },
      {
        q: 'Is it a contract?',
        a: 'It is billed monthly. Tell us before the next month starts and it stops there — your site keeps working, what stops is us watching it. The refund policy covers anything already paid.',
      },
    ],
    proof: [
      {
        label: 'Pricing',
        to: '/pricing',
        desc: 'The monthly plan beside the one-off builds.',
      },
      {
        label: 'Refunds',
        to: '/refund',
        desc: 'What happens if you stop, in writing.',
      },
      {
        label: 'How we work',
        to: '/services',
        desc: 'Support is step five, not an afterthought.',
      },
    ],
    price: {
      prefix: 'From',
      value: 'KSh 3,000 / month',
      item: 'Care',
      note: 'Care, for the site. Support adds the bot: flow tweaks as your menu changes, and Meta message fees passed through at cost.',
    },
    related: ['websites', 'custom-builds', 'pricing'],
  },
]

/**
 * Every entry is checked at import time.
 *
 * This exists because a page once shipped blank while the build reported a clean
 * 36/36: a missing `price` threw inside the template, React unmounted the tree,
 * and the prerender photographed an empty `<div id="root">`. A thrown error stops
 * the build, which is the correct outcome — an empty page is worse than a red
 * build.
 */
const REQUIRED_FIELDS = [
  'slug',
  'label',
  'navDesc',
  'navGroup',
  'title',
  'description',
  'h1',
  'lead',
  'answer',
  'plan',
  'service',
  'spec',
  'includedLead',
  'deliverables',
  'excluded',
  'timeline',
  'object',
  'steps',
  'faq',
  'proof',
  'price',
  'related',
]

for (const page of SERVICE_PAGES) {
  const missing = REQUIRED_FIELDS.filter((key) => page[key] === undefined)
  if (missing.length) {
    throw new Error(`[servicePages] "${page.slug}" is missing: ${missing.join(', ')}`)
  }
}

/** Lookup by slug — the page, the nav and the sitemap all resolve through this. */
export function getServicePage(slug) {
  return SERVICE_PAGES.find((page) => page.slug === slug)
}
