import { siteConfig } from "@/site.config";
import { formatLKR, plural } from "./format";

/**
 * Every visitor-facing string lives here so Sinhala and Tamil can be added later
 * (turn `copy` into a per-locale object). Plain language, short sentences.
 * Do not machine-translate.
 */
export const copy = {
  disclaimer:
    "Independent reseller. Not affiliated with, authorised or endorsed by adidas AG. Adidas, the Trefoil and the Three Stripes are trademarks of adidas AG.",

  nav: {
    home: "Home",
    shop: "Shop",
    saved: "Saved",
    list: "My list",
    compare: "Compare",
    categories: "Categories",
    skip: "Skip to content",
  },

  hero: {
    headline: ["Adidas,", "for less."],
    promise: siteConfig.claimGenuine ? "Genuine Adidas. Sri Lankan prices." : "Adidas at Sri Lankan prices.",
    shopNow: "Shop now",
    howItWorks: "How it works",
    searchPlaceholder: "Search Samba, hoodie, black...",
    outlineWord: "SAVE MORE",
  },

  sections: {
    categories: "Shop by category",
    biggestSavings: "Biggest savings",
    justIn: "Just in",
    viewAll: "View all",
    trust: "Why buy here",
    howSteps: "Three steps to your Adidas",
    faq: "Quick answers",
    related: "You may also like",
    recent: "Recently viewed",
  },

  banner: {
    eyebrow: "Save more than ever",
    upTo: (pct: number) => `UP TO ${pct}% OFF`,
    sub: "Compared with the official Adidas price",
    cta: "See the savings",
  },

  trust: [
    { title: "Priced from Dubai", body: "Each listing shows my Sri Lankan price next to the Dubai / adidas UAE price when I have it, plus similar items sold here." },
    { title: "One-off stock", body: "Real items I'm holding. If it says 1 left, it's 1 left." },
    { title: "Chat, don't checkout", body: "No accounts, no forms. Send your list on WhatsApp and I reply personally." },
  ],

  steps: [
    { title: "Pick your items", body: "Browse, choose a size and tap Add to my list." },
    { title: "Send on WhatsApp", body: "One tap opens WhatsApp with your whole list written out for you." },
    { title: "I confirm, you pay, I deliver", body: "I check stock, agree payment and delivery with you, then ship it." },
  ],

  categories: {
    shoes: { label: "Shoes", blurb: "Samba, Gazelle, runners" },
    clothing: { label: "Clothing", blurb: "Hoodies, tees, jackets" },
    bags: { label: "Bags", blurb: "Backpacks and more" },
    accessories: { label: "Accessories", blurb: "Caps, socks, extras" },
  },
  items: (n: number) => plural(n, "item"),

  shop: {
    title: "Shop",
    searchPlaceholder: "Search name, colour or article number",
    results: (n: number) => (n === 1 ? "1 item" : `${n} items`),
    clearAll: "Clear all",
    filters: "Filters",
    sort: "Sort",
    chips: { all: "All", newIn: "New in", savings: "Biggest savings", under: "Under a price" },
    underOptions: [10000, 15000, 20000, 30000],
    sheet: {
      title: "Filters",
      category: "Category",
      gender: "For",
      size: "Size (in stock)",
      price: "Price range (Rs)",
      min: "Min",
      max: "Max",
      discount: "Minimum saving",
      line: "Line",
      hideSold: "Hide sold items",
      show: (n: number) => (n === 1 ? "Show 1 item" : `Show ${n} items`),
      reset: "Reset",
    },
    genders: { men: "Men", women: "Women", unisex: "Unisex", kids: "Kids" },
    empty: {
      title: "Nothing matches yet",
      body: "Try fewer filters, or tell me what you're after and I'll look for it.",
      clear: "Clear filters",
      ask: "Tell me what you're looking for",
    },
    askText: "an Adidas item",
  },

  card: {
    add: "Add",
    addAria: (name: string) => `Add ${name} to my list`,
    compare: "Compare",
    compareAria: (name: string) => `Compare ${name}`,
    save: (name: string) => `Save ${name}`,
    unsave: (name: string) => `Remove ${name} from saved`,
    onlyLeft: (n: number) => `Only ${n} left`,
    sold: "SOLD",
    reserved: "RESERVED",
    soldAsk: "Sold, ask me for similar",
    save$: (amount: number) => `Save ${formatLKR(amount)}`,
    youSave: (amount: number) => `You save ${formatLKR(amount)} vs the Dubai price`,
  },

  product: {
    pickSize: "Pick your size",
    size: "Size",
    sizeGuide: "Size guide",
    qty: "Quantity",
    addToList: "Add to my list",
    added: "Added",
    askWhatsApp: "Ask about this on WhatsApp",
    viewOnAdidas: "View on adidas.com",
    save: "Save",
    saved: "Saved",
    compare: "Compare",
    comparing: "Comparing",
    share: "Share",
    shareCopied: "Link copied",
    article: "Article no.",
    category: "Category",
    colour: "Colour",
    quantity: "Quantity",
    priceOnRequest: "Price on request",
    each: "each",
    bundle: "Both together",
    dubai: "Original Dubai / adidas UAE price",
    dubaiFull: "Dubai price",
    dubaiSale: "Sale price",
    dubaiTag: "Dubai tag",
    dubaiWas: "was",
    dubaiNow: "now",
    checkOriginal: "Check the original",
    similar: "Similar items in Sri Lanka",
    facebook: "See it on Facebook Marketplace",
    sizesLeft: (n: number) => (n === 1 ? "Only 1 left in this size" : `${n} left in this size`),
    outOfStock: "Out of stock",
    how: "How we calculated this",
    howOfficial: "Official Adidas price",
    howRate: "Rate used",
    howChecked: "Price checked on",
    howLink: "See it on adidas.com",
    howNote: "Our price is compared with the official Adidas price, converted to rupees at the rate above.",
    accordion: {
      description: "About this item",
      condition: "Condition",
      delivery: "Delivery",
      returns: "Returns and exchanges",
    },
    soldTitle: "This one has sold",
    soldBody: "I might have something similar, or I can look for it.",
    soldAsk: "Ask me for similar",
    reservedTitle: "Reserved for another buyer",
    reservedBody: "It may come back if the sale falls through. Message me to join the waiting list.",
    reservedAsk: "Ask about it",
    conditionText: {
      "new-with-tags": "Brand new with the original tags still attached.",
      "new-no-tags": "Brand new and unworn. The tags have been removed.",
      "like-new": "Worn once or twice. In excellent shape, with no visible wear.",
    } as Record<string, string>,
    gallery: { zoom: "Zoom", close: "Close", photo: (i: number, n: number) => `Photo ${i} of ${n}` },
    stampSold: "SOLD",
  },

  sizeSheet: {
    title: (name: string) => `Pick a size for ${name}`,
    confirm: "Add to my list",
    pick: "Pick your size",
    help: "Size help",
  },

  list: {
    title: "My list",
    bar: "Send my list on WhatsApp",
    barShort: "Send on WhatsApp",
    items: (n: number) => plural(n, "item"),
    empty: { title: "Your list is empty", body: "Add items and send them to me in one WhatsApp message.", cta: "Browse the shop" },
    subtotal: "Total",
    saved: (amount: number) => `You save about ${formatLKR(amount)} vs the Dubai price`,
    name: "Your name (optional)",
    town: "Delivery town (optional)",
    remembered: "Saved on this device only, to fill in your message next time.",
    send: "Send on WhatsApp",
    sendPart: (i: number, n: number) => `Send message ${i} of ${n}`,
    copy: "Copy message",
    copied: "Message copied",
    copyFailed: "Couldn't copy. Select the text and copy it by hand.",
    clear: "Clear list",
    remove: "Remove",
    size: "Size",
    qty: "Qty",
    flagged: "Needs your attention",
    notIncluded: "Not included in your message",
    preview: "Preview message",
    hidePreview: "Hide preview",
    allFlagged: "None of the items in your list can be sent right now. Remove them or pick another size.",
    messageMe: "Can't find a size or item? Message me",
  },

  sent: {
    title: "Your message is ready in WhatsApp",
    body: "Didn't open? Copy the message or try again. Your list stays here until you clear it, so nothing is lost if you don't send it.",
    tryAgain: "Try again",
    next: (i: number, n: number) => `Open message ${i} of ${n}`,
    done: "Done",
  },

  toast: {
    added: (name: string, size: string) => `Added ${name} (${size}) to your list`,
    capped: (stock: number) => (stock === 1 ? "Only 1 available, so that's already in your list" : `Only ${stock} available`),
    removed: "Removed from your list",
    cleared: "List cleared",
    undo: "Undo",
    saved: (name: string) => `Saved ${name}`,
    unsaved: (name: string) => `Removed ${name} from saved`,
    compareFull: (n: number) => `You can compare up to ${n} items. Remove one first.`,
    linkCopied: "Link copied",
  },

  compare: {
    title: "Compare",
    bar: (n: number) => `Compare (${n})`,
    remove: (name: string) => `Remove ${name} from comparison`,
    clear: "Clear",
    differences: "Show differences only",
    empty: { title: "Nothing to compare yet", body: "Tick Compare on two or three items and they'll line up here side by side.", cta: "Browse the shop" },
    needTwo: "Pick at least one more item to compare.",
    rows: {
      price: "Our price",
      retail: "Adidas price",
      savingRs: "You save (Rs)",
      savingPct: "You save (%)",
      condition: "Condition",
      category: "Category",
      colour: "Colour",
      sizes: "Sizes available",
      article: "Article no.",
      link: "Original page",
    },
    best: "Best value",
    add: "Add to my list",
  },

  saved: {
    title: "Saved",
    empty: { title: "No saved items", body: "Tap the heart on anything you like and it'll wait for you here.", cta: "Browse the shop" },
  },
  recent: {
    title: "Recently viewed",
    empty: { title: "Nothing viewed yet", body: "Items you open will show up here so you can find them again.", cta: "Browse the shop" },
  },

  enquiry: { messageMe: "Message me", askAbout: "Ask on WhatsApp" },
  floatingWhatsApp: "Chat on WhatsApp",

  footer: {
    shop: "Shop",
    help: "Help",
    contact: "Contact",
    links: [
      { href: "/shop", label: "Shop" },
      { href: "/categories", label: "Categories" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/delivery-and-payment", label: "Delivery and payment" },
      { href: "/faq", label: "FAQ" },
      { href: "/about", label: "About" },
      { href: "/recent", label: "Recently viewed" },
    ],
    photos: "Product photos are the seller's own.",
  },

  notFound: { title: "That page isn't here", body: "The link may be old, or the item has sold and moved on.", cta: "Back to the shop" },

  ownerReview: "Owner: please confirm this wording before launch. This note is hidden in production.",

  pages: {
    howItWorks: {
      title: "How it works",
      intro: "No accounts, no checkout forms. Just you, me and WhatsApp.",
      steps: [
        { title: "1. Browse and pick", body: "Find what you like. Every item shows the official Adidas price and how much you save." },
        { title: "2. Choose a size and add it", body: "Tap Add to my list. Add as many items as you want." },
        { title: "3. Send on WhatsApp", body: "Tap Send on WhatsApp. Your list is written for you. Just press send." },
        { title: "4. I confirm", body: "I check that everything is still in stock and agree delivery and payment with you." },
        { title: "5. Pay and receive", body: "Pay by bank transfer or cash on delivery (where available). I dispatch and share tracking." },
      ],
    },
    delivery: { title: "Delivery and payment" },
    faq: { title: "Questions and answers" },
    about: { title: "About", contact: "Contact" },
  },

  faq: [
    {
      q: "How do I order?",
      a: "Add items to your list, then tap Send on WhatsApp. Your list opens in WhatsApp ready to send. I reply to confirm stock, payment and delivery. There is no online checkout.",
    },
    {
      q: "Why is it cheaper than Adidas?",
      a: "I buy a small number of genuine Adidas pieces in Dubai and sell them here in Ratmalana. Each listing shows my price next to the Dubai / adidas UAE price when I have it, with a link so you can check the original yourself.",
    },
    {
      q: "Are the items genuine?",
      a: siteConfig.claimGenuine
        ? "Yes. Every item is genuine. Each listing shows its condition and, where I have it, the Adidas article number so you can check it on adidas.com. Ask me for photos of tags or receipts any time."
        : "Each listing shows its condition and, where I have it, the Adidas article number so you can check it on adidas.com. Ask me for extra photos of tags or labels any time.",
    },
    {
      q: "What if my size isn't listed?",
      a: "Stock is one-off, so sizes are limited. Tap Message me and tell me what you need. I can often source it.",
    },
    {
      q: "Can I return something?",
      a: siteConfig.policies.returns,
    },
    {
      q: "Is my data safe?",
      a: siteConfig.policies.privacy,
    },
  ],
} as const;
