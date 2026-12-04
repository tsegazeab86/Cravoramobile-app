import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type LanguageCode = 'en' | 'am';

const LANGUAGE_STORAGE_KEY = 'quickbite_lang';

const TRANSLATIONS = {
  en: {
    brandTagline: 'Freshly plated & delivered with care.',
    navHome: 'Home',
    navRestaurants: 'Restaurants',
    navDeals: 'Deals',
    navOrders: 'Orders',
    navAbout: 'About',
    navLogin: 'Login',
    navRegister: 'Register',
    navDashboard: 'Dashboard',
    navSignOut: 'Sign out',
    navCart: 'Cart',
    heroKicker: 'Handpicked Ethiopian kitchens',
    heroTitlePrefix: 'Fresh Ethiopian meals,',
    heroTitleAccent: 'hand-delivered to your table.',
    heroDesc:
      'Discover top-rated Injera, Doro Wat, Tibs, and Kitfo kitchens across Injibara and Addis Ababa with transparent ETB pricing.',
    heroSearchPlaceholder: 'Search Injera, Doro Wat, Tibs, or kitchens...',
    findFood: 'Find Food',
    browseAll: 'Browse all restaurants',
    createAccount: 'Create an account',
    etaLabel: '20–30 min average ETA',
    kitchensLabel: '6 partner kitchens',
    trackingLabel: '7-stage order tracking',
    featuredDishLabel: 'Featured dish',
    featuredDishName: 'Mesob Grand Injera Feast',
    categoriesTitle: 'Popular categories',
    categoriesSubtitle: 'Browse Ethiopian culinary staples prepared fresh across partner kitchens.',
    restaurantsTitle: 'Featured restaurants',
    restaurantsSubtitle: 'Top-rated local kitchens open for delivery across Injibara and Addis Ababa.',
    exploreMenu: 'Explore Menu',
    allRestaurants: 'All restaurants',
    popularDishesTitle: 'Popular food items',
    popularDishesSubtitle: 'Signature plates ordered most across QuickBite kitchens.',
    addToCart: 'Add to Cart',
    portalsKicker: 'Built for kitchens, riders & operations',
    portalsTitle: 'One unified platform for ordering, kitchen prep, and courier dispatch.',
    portalsDesc:
      'Connect every stage from kitchen acceptance to courier handoff and operational oversight.',
    partnerWithUs: 'Partner With Us',
    cartTitle: 'Your Cart',
    cartEmptyTitle: 'Your cart is empty',
    cartEmptyDesc: 'Add signature Ethiopian dishes from any kitchen to start your order.',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery fee',
    total: 'Total',
    checkout: 'Proceed to Checkout',
    footerDesc:
      'A multi-role food delivery platform connecting customers, local kitchens, delivery riders, and platform administrators.',
    footerCustomer: 'Customer',
    footerCompany: 'QuickBite',
    footerPortals: 'Portals',
    footerHelp: 'Help & Contact',
    footerOwner: 'Restaurant Owner',
    footerRider: 'Delivery Rider',
    footerAdmin: 'Super Admin',
  },
  am: {
    brandTagline: 'በጥንቃቄ ተዘጋጅቶ በትኩሱ የሚደርስ።',
    navHome: 'መነሻ',
    navRestaurants: 'ምግብ ቤቶች',
    navDeals: 'ቅናሾች',
    navOrders: 'ትዕዛዞች',
    navAbout: 'ስለ እኛ',
    navLogin: 'ግባ',
    navRegister: 'ተመዝገብ',
    navDashboard: 'ዳሽቦርድ',
    navSignOut: 'ውጣ',
    navCart: 'ቅርጫት',
    heroKicker: 'የተመረጡ የኢትዮጵያ ምግብ ቤቶች',
    heroTitlePrefix: 'ትኩስ የኢትዮጵያ ምግቦች፣',
    heroTitleAccent: 'በቀጥታ ወደ ገበታዎ።',
    heroDesc:
      'በእንጅባራ እና በአዲስ አበባ ከሚገኙ ምርጥ የእንጀራ፣ ዶሮ ወጥ፣ ጥብስ እና ክትፎ ምግብ ቤቶች በግልጽ የብር (ETB) ዋጋ ይዘዙ።',
    heroSearchPlaceholder: 'እንጀራ፣ ዶሮ ወጥ፣ ጥብስ ወይም ምግብ ቤት ይፈልጉ...',
    findFood: 'ምግብ ፈልግ',
    browseAll: 'ሁሉንም ምግብ ቤቶች ይመልከቱ',
    createAccount: 'መለያ ይፍጠሩ',
    etaLabel: '20–30 ደቂቃ አማካይ መድረሻ',
    kitchensLabel: '6 አጋር ምግብ ቤቶች',
    trackingLabel: 'ባለ 7 ደረጃ የትዕዛዝ ክትትል',
    featuredDishLabel: 'ተመራጭ ምግብ',
    featuredDishName: 'የመሶብ ልዩ የእንጀራ ግብዣ',
    categoriesTitle: 'ተወዳጅ ምድቦች',
    categoriesSubtitle: 'በአጋር ምግብ ቤቶች ትኩስ ሆነው የሚዘጋጁ ባህላዊ የምግብ ምድቦች።',
    restaurantsTitle: 'ተመራጭ ምግብ ቤቶች',
    restaurantsSubtitle: 'በእንጅባራ እና አዲስ አበባ ክፍት ሆነው ትዕዛዝ የሚቀበሉ ምግብ ቤቶች።',
    exploreMenu: 'ሜኑ ይመልከቱ',
    allRestaurants: 'ሁሉም ምግብ ቤቶች',
    popularDishesTitle: 'ተወዳጅ ምግቦች',
    popularDishesSubtitle: 'በQuickBite ደንበኞች በብዛት የሚታዘዙ ልዩ ምግቦች።',
    addToCart: 'ወደ ቅርጫት ጨምር',
    portalsKicker: 'ለምግብ ቤቶች፣ አድራሾች እና አስተዳደር',
    portalsTitle: 'ለማዘዝ፣ ለኩሽና ዝግጅት እና ለአድራሽ ስርጭት አንድ የተቀናጀ መድረክ።',
    portalsDesc:
      'ከትዕዛዝ መቀበል እስከ አድራሽ መላኪያ እና ዋና ቁጥጥር ድረስ ሁሉንም በአንድ ላይ ያገናኛል።',
    partnerWithUs: 'ከእኛ ጋር ይሥሩ',
    cartTitle: 'የእርስዎ ቅርጫት',
    cartEmptyTitle: 'ቅርጫትዎ ባዶ ነው',
    cartEmptyDesc: 'ትዕዛዝ ለመጀመር ከማንኛውም ምግብ ቤት ተወዳጅ ምግቦችን ይጨምሩ።',
    subtotal: 'ንዑስ ድምር',
    deliveryFee: 'የማድረሻ ክፍያ',
    total: 'ጠቅላላ ድምር',
    checkout: 'ወደ ክፍያ ይቀጥሉ',
    footerDesc:
      'ደንበኞችን፣ የአካባቢ ምግብ ቤቶችን፣ አድራሾችን እና አስተዳዳሪዎችን የሚያገናኝ ሁለገብ የምግብ ማድረሻ መድረክ።',
    footerCustomer: 'ደንበኛ',
    footerCompany: 'QuickBite',
    footerPortals: 'ፖርታሎች',
    footerHelp: 'እርዳታ እና መገኛ',
    footerOwner: 'የምግብ ቤት ባለቤት',
    footerRider: 'አድራሽ',
    footerAdmin: 'ዋና አስተዳዳሪ',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

export interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey) => string;
}

export const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'am' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage read issues
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language === 'am' ? 'am' : 'en';
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write issues
    }
  }, [language]);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'en' ? 'am' : 'en'));
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => TRANSLATIONS[language][key] ?? TRANSLATIONS.en[key],
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t,
    }),
    [language, setLanguage, toggleLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
