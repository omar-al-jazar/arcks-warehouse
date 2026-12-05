export type RentLocale = "en" | "ar";

export const RENT_LOCALE_COOKIE = "rent_locale";

export type RentCopy = {
  brandPlaceholder: string;
  navHelp: string;
  navWhatsapp: string;
  navAdmin: string;
  localeSwitchTo: string;
  heroBrand: string;
  heroHeadline: string;
  heroSupport: string;
  heroCta: string;
  gearHeading: string;
  gearSupport: string;
  gearEmpty: string;
  category: Record<"camera" | "lighting" | "grip", string>;
  statusAvailable: string;
  statusOut: string;
  statusMaintenance: string;
  breadcrumbHome: string;
  freeDays: (free: number, total: number) => string;
  kitFallbackDescription: string;
  next14: string;
  next14Hint: string;
  chooseDates: string;
  pickPickup: string;
  pickReturn: string;
  booked: string;
  free: string;
  whatArrives: string;
  specs: string;
  perDay: string;
  heldUntil: (label: string) => string;
  openWhatsapp: string;
  openWhatsappHint: string;
  pickup: string;
  return: string;
  howYouGetIt: string;
  deliverInRiyadh: string;
  collect: string;
  deliveryZone: string;
  chooseZone: string;
  feeDelivery: string;
  feeCollect: string;
  vat: string;
  vatNote: string;
  cart: string;
  navGear: string;
  seeAll: (category: "camera" | "lighting" | "grip", n: number) => string;
  pieces: (n: number) => string;
  addToCart: string;
  inCart: string;
  viewCart: string;
  cartEmpty: string;
  cartPieces: (n: number) => string;
  remove: string;
  total: string;
  name: string;
  phone: string;
  phonePlaceholder: string;
  reserve: string;
  reserving: string;
  holdHint: string;
  rangeTaken: string;
  daysUnit: (n: number) => string;
  kitPhotoPlaceholder: string;
  metaTitle: string;
  metaKitTitle: (name: string) => string;
};

const en: RentCopy = {
  brandPlaceholder: "ARC",
  navHelp: "Need help?",
  navWhatsapp: "WhatsApp us",
  navAdmin: "Admin",
  localeSwitchTo: "العربية",
  heroBrand: "ARC",
  heroHeadline: "Film gear, held for your shoot.",
  heroSupport: "Pick a kit, choose dates in Riyadh, hold them for 2 hours.",
  heroCta: "Browse the gear",
  gearHeading: "The gear",
  gearSupport: "Open a piece, see the day rate, and hold it for your shoot.",
  gearEmpty: "No gear is listed yet.",
  category: { camera: "Camera", lighting: "Lighting", grip: "Grip" },
  statusAvailable: "In the warehouse",
  statusOut: "Out",
  statusMaintenance: "Maintenance",
  breadcrumbHome: "Home",
  freeDays: (free, total) => `${free} of ${total} days free`,
  kitFallbackDescription: "Delivered to your location in Riyadh, or collected from the workshop.",
  next14: "Next 14 days",
  next14Hint: "Pulled from the warehouse. A booked day cannot be reserved twice.",
  chooseDates: "Your dates",
  pickPickup: "Tap your pickup day.",
  pickReturn: "Now tap your return day.",
  booked: "BOOKED",
  free: "FREE",
  whatArrives: "What arrives",
  specs: "Specs",
  perDay: "/ day",
  heldUntil: (label) => `Held until ${label}. We will confirm on WhatsApp. No card charged yet.`,
  openWhatsapp: "Open the WhatsApp confirmation",
  openWhatsappHint: "Opens a WhatsApp chat with the rental house, with this hold ready to send.",
  pickup: "Pickup",
  return: "Return",
  howYouGetIt: "How you get it",
  deliverInRiyadh: "Deliver in Riyadh",
  collect: "Collect",
  deliveryZone: "Delivery zone",
  chooseZone: "Choose a zone",
  feeDelivery: "Riyadh delivery + pickup",
  feeCollect: "Collect from the workshop",
  vat: "Includes VAT 15%",
  vatNote: "All prices on this site include 15% VAT.",
  cart: "Cart",
  navGear: "All gear",
  seeAll: (category, n) => `${{ camera: "All cameras", lighting: "All lighting", grip: "All grip" }[category]} (${n})`,
  pieces: (n) => `${n} ${n === 1 ? "piece" : "pieces"}`,
  addToCart: "Add to cart",
  inCart: "In your cart",
  viewCart: "Go to cart",
  cartEmpty: "Your cart is empty. Add pieces from the gear list, then book them together.",
  cartPieces: (n) => `${n} ${n === 1 ? "piece" : "pieces"}, same dates`,
  remove: "Remove",
  total: "Total",
  name: "Name",
  phone: "WhatsApp",
  phonePlaceholder: "05xxxxxxxx",
  reserve: "Reserve",
  reserving: "Reserving…",
  holdHint: "We hold the gear for 2 hours. Nothing to pay now: we confirm with you on WhatsApp, then you pay.",
  rangeTaken: "That range includes a booked day.",
  daysUnit: (n) => (n === 1 ? "1 day" : `${n} days`),
  kitPhotoPlaceholder: "[ KIT PHOTO ]",
  metaTitle: "Gear — ARC",
  metaKitTitle: (name) => `${name} — reserve`,
};

const ar: RentCopy = {
  brandPlaceholder: "ARC",
  navHelp: "تحتاج مساعدة؟",
  navWhatsapp: "راسلنا على واتساب",
  navAdmin: "الإدارة",
  localeSwitchTo: "English",
  heroBrand: "ARC",
  heroHeadline: "معدات تصوير محجوزة لتصويرك.",
  heroSupport: "اختر عدة، حدد التواريخ بالرياض، واحجزها ساعتين.",
  heroCta: "تصفح المعدات",
  gearHeading: "المعدات",
  gearSupport: "افتح القطعة، شوف سعر اليوم، واحجزها لتصويرك. أسماء المعدات بالإنجليزي.",
  gearEmpty: "ما فيه معدات مدرجة الحين.",
  category: { camera: "كاميرات", lighting: "إضاءة", grip: "قبضة ومساند" },
  statusAvailable: "بالمستودع",
  statusOut: "خارج",
  statusMaintenance: "صيانة",
  breadcrumbHome: "الرئيسية",
  freeDays: (free, total) => `${free} من ${total} أيام متاحة`,
  kitFallbackDescription: "توصيل لموقعك بالرياض، أو استلام من الورشة.",
  next14: "الـ 14 يوم الجاية",
  next14Hint: "من المستودع. اليوم المحجوز ما ينحجز مرتين.",
  chooseDates: "تواريخك",
  pickPickup: "اختر يوم الاستلام.",
  pickReturn: "الحين اختر يوم الإرجاع.",
  booked: "محجوز",
  free: "متاح",
  whatArrives: "وش يوصل",
  specs: "المواصفات",
  perDay: "/ يوم",
  heldUntil: (label) => `محجوز إلى ${label}. نأكد على واتساب. ما في خصم من البطاقة بعد.`,
  openWhatsapp: "افتح تأكيد واتساب",
  openWhatsappHint: "يفتح محادثة واتساب مع بيت التأجير، والحجز جاهز للإرسال.",
  pickup: "الاستلام",
  return: "الإرجاع",
  howYouGetIt: "طريقة الاستلام",
  deliverInRiyadh: "توصيل بالرياض",
  collect: "استلام ذاتي",
  deliveryZone: "منطقة التوصيل",
  chooseZone: "اختر المنطقة",
  feeDelivery: "توصيل واستلام بالرياض",
  feeCollect: "استلام من الورشة",
  vat: "يشمل ضريبة القيمة المضافة 15%",
  vatNote: "جميع الأسعار في الموقع شاملة ضريبة القيمة المضافة 15%.",
  cart: "السلة",
  navGear: "كل المعدات",
  seeAll: (category, n) =>
    `${{ camera: "كل الكاميرات", lighting: "كل معدات الإضاءة", grip: "كل معدات القبضة والمساند" }[category]} (${n})`,
  pieces: (n) => `${n} ${n === 2 ? "قطعتين" : n >= 3 && n <= 10 ? "قطع" : "قطعة"}`,
  addToCart: "أضف للسلة",
  inCart: "موجودة في سلتك",
  viewCart: "روح للسلة",
  cartEmpty: "سلتك فاضية. أضف معدات من القائمة واحجزها مع بعض.",
  cartPieces: (n) => `${n} ${n === 1 ? "قطعة" : "قطع"}، نفس التواريخ`,
  remove: "احذف",
  total: "الإجمالي",
  name: "الاسم",
  phone: "واتساب",
  phonePlaceholder: "05xxxxxxxx",
  reserve: "احجزها",
  reserving: "جارٍ الحجز…",
  holdHint: "نحجز لك المعدات ساعتين. ما فيه دفع الحين، نأكد معك على واتساب وبعدها تدفع.",
  rangeTaken: "هالمدى فيه يوم محجوز.",
  daysUnit: (n) => `${n} ${n === 1 ? "يوم" : "أيام"}`,
  kitPhotoPlaceholder: "[ صورة العدة ]",
  metaTitle: "المعدات — ARC",
  metaKitTitle: (name) => `${name} — احجز`,
};

export const reserveErrors = {
  en: {
    rateIp: "Too many reserves from this network. Wait a few minutes and try again.",
    ratePhone: "Too many reserves with this phone. Wait a few minutes and try again.",
    missing: "That piece is no longer listed.",
    maintenance: "This piece is in maintenance.",
    past: "Pickup can't be in the past.",
    returnAfter: "Return must be after pickup.",
    taken: "Those dates are already taken.",
    zone: "Choose a delivery zone.",
    race: "Those dates were just reserved.",
    save: "The hold didn't save. Try those dates again.",
    invalid: "Check the form and try again.",
  },
  ar: {
    rateIp: "طلبات كثيرة من هالشبكة. انتظر شوي وجرب مرة ثانية.",
    ratePhone: "طلبات كثيرة بهالرقم. انتظر شوي وجرب مرة ثانية.",
    missing: "هالقطعة مو مدرجة الحين.",
    maintenance: "هالقطعة بالصيانة.",
    past: "الاستلام ما يقدر يكون بالماضي.",
    returnAfter: "الإرجاع لازم بعد الاستلام.",
    taken: "هالتواريخ محجوزة.",
    zone: "اختر منطقة التوصيل.",
    race: "هالتواريخ انحجزت الحين.",
    save: "الحجز ما انحفظ. جرب التواريخ مرة ثانية.",
    invalid: "تحقق من الحقول وجرب مرة ثانية.",
  },
} as const;

/** Map English zod messages from reserveSchema into the active locale. */
const RESERVE_FORM_EN_TO_KEY: Record<string, keyof (typeof reserveErrors)["en"]> = {
  "Choose a piece of gear.": "missing",
  "Choose a pickup date.": "invalid",
  "Choose a return date.": "invalid",
  "Choose delivery or collection.": "invalid",
  "Enter your name.": "invalid",
  "Name is too long.": "invalid",
  "Enter a WhatsApp number.": "invalid",
  "Return must be after pickup.": "returnAfter",
  "Choose a delivery zone.": "zone",
};

export function localizeReserveFormError(message: string, locale: RentLocale): string {
  const key = RESERVE_FORM_EN_TO_KEY[message];
  if (key) return reserveErrors[locale][key];
  return locale === "ar" ? reserveErrors.ar.invalid : message;
}

const COPY: Record<RentLocale, RentCopy> = { en, ar };

export function isRentLocale(value: string | null | undefined): value is RentLocale {
  return value === "en" || value === "ar";
}

export function rentCopy(locale: RentLocale): RentCopy {
  return COPY[locale];
}

export function formatSarLocale(amount: number | null, placeholder: string, locale: RentLocale) {
  if (amount == null) return locale === "ar" ? `ر.س ${placeholder}` : `SAR ${placeholder}`;
  const formatted = amount.toLocaleString(locale === "ar" ? "ar-SA-u-nu-latn" : "en-SA", {
    maximumFractionDigits: 2,
  });
  return locale === "ar" ? `ر.س ${formatted}` : `SAR ${formatted}`;
}

const SPEC_LABEL_EN: Record<string, string> = {
  "الحساس": "Sensor",
  "التصوير": "Recording",
  "الماونت": "Mount",
  "فتحة العدسة": "Aperture",
  "الشاشة": "Screen",
  "السطوع": "Brightness",
  "المدى": "Range",
  "القوة": "Power",
  "اللون": "Colour",
  "المقاس": "Size",
  "التشغيل": "Runs on",
};

/** Spec labels are stored in Arabic; the English shop shows the standard ones translated. */
export function specLabel(label: string, locale: RentLocale) {
  return locale === "en" ? (SPEC_LABEL_EN[label] ?? label) : label;
}
