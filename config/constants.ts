import { DateRangeOption } from "@/types";
import { LayoutTabDataItem } from "@/types/AdvanceStudioTypes";
import { OrderRiskLevel, RiskLevel } from "@/types/Order";

import { AdvanceLayoutThemeType, STREAK_REWARDS_TYPES } from "../types/Store";

export const versionRegex =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

export const FREE_DEMO = "free-demo";
export const USER_TYPES = {
  ADMIN: "internal",
  PUBLIC: "consumer",
  MERCHANT: "merchant",
};
export const languageList = [
  {
    key: "en",
    value: "En",
  },
  {
    key: "fr",
    value: "FR",
  },
];
export const defaultLanguage = {
  name: "en",
  value: {},
};
export const {
  COOKIE_DOMAIN,
  COOKIE_NAME = "perdiem_session",
  COOKIE_PASSWORD = "ETKG2BEpGOroMhAe3FQWEXIWhUCsC5T8",
} = process.env;

export const DISCOUNT_TYPE = {
  FIXED: "fixed",
  PERCENTAGE: "percentage",
};

export const PRICING_PLANS = {
  ORDER: "order",
  LOCATION: "location",
};

export const LIMIT = 50;

export const PROVIDERS = {
  SQUARE: "Square",
  TOAST: "Toast",
  CLOVER: "Clover",
};

export const BUSINESS_VERTICALS = {
  beauty: "Beauty",
  restaurant: "Restaurant",
  retail: "Retail",
  bakery: "Bakery",
  cookies: "Cookies",
  smoothies: "Smoothies",
  "sushi-restaurant": "Sushi Restaurant",
  "tea-shop": "Tea Shop",
  "bars-and-breweries": "Bars & Breweries",
  "coffee-shops": "Coffee Shops",
  "ghost-kitchen": "Ghost Kitchen",
  "health-and-fitness": "Health & Fitness",
};

export const UPLOAD_TYPES = {
  LOGO: "logo",
  APP_ICON: "app_icon",
  GIFT_CARD: "gift_card",
  CREDIT_CARD: "credit_card",
  REWARDS_ICON: "rewards_icon",
  SPLASH_SCREEN: "splash_screen",
  CUSTOM_VERTICAL: "vertical",
  IMAGE_BACKGROUND: "theme_image_background",
  POST_IMAGE: "post_image",
  BANNER_IMAGE: "banner_image",
};

export const FEATURE_FLAGS_BASIC_SECTIONS = {
  Authentication: ["social_auth", "google_login"],
  Discounts: ["loyalty", "gift_card", "referrals"],
  Delivery: ["uber_eats"],
  Order: [
    "backend_search",
    "reviews",
    "order_note",
    "promotions",
    "google_review",
    "subscriptions",
    "bad_review_alert",
    "disable_cc_and_debit",
    "block_high_risk_transactions",
    "block_customer_on_multiple_high_risk_transactions",
    "transformed_images",
    "hide_sold_out_modifiers",
  ],
  "Promotions/Notifications": [
    "dynamic_notifications",
    "monthly_report_email",
    "push_notifications",
    "auto_busy_mode",
    "promotions",
  ],
  Analytics: ["mixpanel", "marketing_events"],
  Customization: ["onboarding", "app_customization", "show_birthday_input"],
};
export const FEATURE_FLAGS_ADVANCE_SECTIONS = {
  Authentication: ["social_auth", "google_login"],
  Discounts: ["loyalty", "gift_card", "referrals"],
  Integrations: ["instagram"],
  Delivery: ["delivery", "uber_eats"],
  Order: [
    ...FEATURE_FLAGS_BASIC_SECTIONS.Order,
    "backend_search",
    "daily_out_of_stock",
    "promoted_items",
    "product_upsell",
    "bcc_outgoing_emails",
    "bcc_delivery_email",
  ],
  "Promotions/Notifications":
    FEATURE_FLAGS_BASIC_SECTIONS["Promotions/Notifications"],
  Analytics: ["mixpanel", "marketing_events", "analytics"],
  Customization: [
    ...FEATURE_FLAGS_BASIC_SECTIONS.Customization,
    "show_item_tags",
    "promotional_text",
    "customer_support_emailing",
  ],
};

export const PAID_FEATURE = [
  "subscriptions",
  "dynamic_notifications",
  "auto_busy_mode",
];
export const FEATURE_FLAGS = {
  //Authentication
  "Social authentication": "social_auth",
  "Google Login": "google_login",
  "Require email on authentication": "require_email",
  //Discounts
  "Apply Square Discounts": "apply_square_discounts",
  "Gift cards": "gift_card",
  Loyalty: "loyalty",
  //Order
  "Hide sold out modifiers": "hide_sold_out_modifiers",
  "Auto busy mode": "auto_busy_mode",
  "Item promotion": "promoted_items",
  "Product reminder": "product_reminder",
  "Order note": "order_note",
  "Order Reviews": "reviews",
  "Product Upsell": "product_upsell",
  "Bad Review Alert": "bad_review_alert",
  Delivery: "delivery",
  "Uber eats": "uber_eats",
  "Transformed Images": "transformed_images",
  Subscriptions: "subscriptions",
  Posts: "posts",
  "API Product Search": "backend_search",
  "Disable CC and Debit": "disable_cc_and_debit",
  "Daily Inventory": "daily_out_of_stock",
  "Show item tags": "show_item_tags",
  "Hide tax on checkout": "hide_tax",
  //Promotions/Notifications
  "Promotions and announcements": "promotions",
  "Push notifications": "push_notifications",
  "Dynamic Notifications": "dynamic_notifications",
  "Promotional text": "promotional_text",
  "Monthly Sales report": "monthly_report_email",
  Referrals: "referrals",
  "Google Review Link": "google_review",
  //Analytics
  "Mixpanel Analytics": "mixpanel",
  "Marketing Events": "marketing_events",
  //Customization
  "App Customization": "app_customization",
  Onboarding: "onboarding",
  "Show birthday (Input Text)": "show_birthday_input",
  "Customer support emailing": "customer_support_emailing",
  // Security
  "Block high risk transactions": "block_high_risk_transactions",
  "Block customer on 3 high risk transactions in 24 hours":
    "block_customer_on_multiple_high_risk_transactions",
  // Integrations
  "Instagram [DEPRECATED]": "instagram",
};

export const FEATURE_FLAGS_EXPLANATION: {
  [key: string]: string;
} = {
  //Authentication
  social_auth: "Enable social authentication with Google and Apple",
  google_login:
    "Customers will be able to sign-up and sign-in using their Google Account",
  require_email:
    "Customers will be required to provide their email address during the sign-up or login process if they haven't previously associated one with their account.",
  //Discounts
  apply_square_discounts:
    "This setting automatically applies any Square discounts associated with a product when it's added to a checkout in the mobile app.",
  gift_card:
    "Allow gift card transactions on the mobile app. Buying and Gifting of Gift cards inclusive.",
  loyalty:
    "Allow customers earn and use points on your mobile app. Points can also be used to get discounts and other benefits on the app.",
  //Order
  promoted_items:
    "Allow merchants promote select items on the homepage of their mobile app.",
  order_note: "Allow customers add notes when placing an order.",
  reviews: "Let customers review their last order on the mobile app.",
  product_upsell:
    "Let Merchants upsell selected items on the mobile app. Items selected will be displayed on the cart for customers to add to their cart before finalizing their purchase.",
  bad_review_alert:
    "Notify Merchants when a customer leaves a bad review on their last order.",
  delivery: "Support DoorDash and In-house delivery on the merchant dashboard.",
  transformed_images:
    "This will compress all uploaded images to ensure smaller file size.",
  subscriptions: "Allow merchants to sell subscriptions on their mobile app.",
  backend_search:
    "This feature allows for product search to be done using the backend instead of searching for items on the mobile side (frontend).",
  disable_cc_and_debit:
    "This feature will stop customers from being able to pay for orders using either a credit card or a debit card. Only Apple Pay or Google Pay will be the available option.",
  daily_out_of_stock:
    "Allow Merchants to be able to mark an item as sold out for the current business day. The system will automatically mark the item as available from the next business day.",
  show_item_tags:
    "This feature displays item tags on mobile, allowing customers to filter products using tags.",
  //Promotions/Notifications
  promotions:
    "Allow the merchant be able to create announcement, discounts and pop-up banners on the mobile app.",
  push_notifications:
    "Allow the merchant to be able to send push notifications to customers via the mobile app.",
  dynamic_notifications:
    "Allow the merchant to be able to send custom push notifications to customers from Merchant Dashboard",
  promotional_text:
    "Allow Merchant show/hide promotional tag on the promoted items on the homepage of their mobile app.",
  monthly_report_email:
    "Send a monthly sales report to Merchants containing KPI data from the mobile app.",
  referrals:
    "Allow customers send invitations to friends and family to download and use the mobile app.",
  //Analytics
  mixpanel: "Track events and KPIs on the mobile app using mixpanel.",
  marketing_events:
    "Advanced push notifications for your customers to drive growth. Such as Recover an Abandoned Card, Bring back lapsed purchasers, Drive purchase after sign up.",
  //Customization
  app_customization:
    "Allow Merchants customize their mobile app to be in line with their branding and messaging.",
  onboarding:
    "Show the onboarding screens to the customers when they open their mobile app for the first time.",
  show_birthday_input:
    "Allow customers to add their birthday to the mobile app.",
  customer_support_emailing:
    "Allow customers to send a message to the Merchant's support email",
  // Security
  block_high_risk_transactions:
    "Block any transactions that are considered high risk",
  block_customer_on_multiple_high_risk_transactions:
    "Block customers who have made 3 high risk transactions in 24 hours",
  product_reminder:
    "Allow customers to opt-in for notifications when an out-of-stock product becomes available again",
  uber_eats: "Allow merchants to use uber as a delivery method",
  hide_tax: "Allow merchants to hide tax on the mobile app",
  auto_busy_mode:
    "Allow merchants to automatically put the incoming orders in busy mode",
  google_review: "Allow customers to leave reviews on google maps",
  instagram:
    "Allow merchants to integrate there instagram account with the mobile app",
  hide_sold_out_modifiers: "Hide sold out modifiers on mobile app",
};
export const MONTHS_OF_THE_YEAR = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const DAYS_OF_THE_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const NOTIFICATION_TEMPLATES = {
  new_seasonal_menu: {
    title: "New Seasonal Menu",
    body: "Get ready for autumn with our new menu: Pumpkin Spice Lattes and more!",
  },
  exclusive_discounts: {
    title: "Exclusive Discounts",
    body: "Enjoy 15% off medium/large hot coffees all September! Show this message at the counter for savings.",
  },
  free_wiFi_upgrade: {
    title: "Free Wi-Fi Upgrade",
    body: "Get faster Wi-Fi while enjoying your coffee! Work or stream worry-free.",
  },
  loyalty_program_updates: {
    title: "Loyalty Program Updates",
    body: "Unlock more rewards! Earn points with every purchase. Check our website for updated terms.",
  },
  live_music_fridays: {
    title: "Live Music Fridays",
    body: "Friday evenings: Live music, good company, and great coffee. Wind down with us.",
  },
  coming_soon: {
    title: "Coming Soon: Per Diem Coffee App",
    body: "Stay tuned for our coffee & pastry ordering app coming soon!",
  },
};

export const PRICING_PLAN_TIERS = {
  Express: 1,
  Starter: 2,
  Pro: 3,
};

export const PRICING_PLAN_CHARGE_PERIODS = {
  MONTH: "month",
  YEAR: "year",
};

export const INCENTIVE_TYPES = {
  CREDIT: "credit",
  POINTS: "points",
};

export const US_STATES = [
  { name: "Alabama", abbreviation: "AL" },
  { name: "Alaska", abbreviation: "AK" },
  { name: "Arizona", abbreviation: "AZ" },
  { name: "Arkansas", abbreviation: "AR" },
  { name: "California", abbreviation: "CA" },
  { name: "Colorado", abbreviation: "CO" },
  { name: "Connecticut", abbreviation: "CT" },
  { name: "Delaware", abbreviation: "DE" },
  { name: "Florida", abbreviation: "FL" },
  { name: "Georgia", abbreviation: "GA" },
  { name: "Hawaii", abbreviation: "HI" },
  { name: "Idaho", abbreviation: "ID" },
  { name: "Illinois", abbreviation: "IL" },
  { name: "Indiana", abbreviation: "IN" },
  { name: "Iowa", abbreviation: "IA" },
  { name: "Kansas", abbreviation: "KS" },
  { name: "Kentucky", abbreviation: "KY" },
  { name: "Louisiana", abbreviation: "LA" },
  { name: "Maine", abbreviation: "ME" },
  { name: "Maryland", abbreviation: "MD" },
  { name: "Massachusetts", abbreviation: "MA" },
  { name: "Michigan", abbreviation: "MI" },
  { name: "Minnesota", abbreviation: "MN" },
  { name: "Mississippi", abbreviation: "MS" },
  { name: "Missouri", abbreviation: "MO" },
  { name: "Montana", abbreviation: "MT" },
  { name: "Nebraska", abbreviation: "NE" },
  { name: "Nevada", abbreviation: "NV" },
  { name: "New Hampshire", abbreviation: "NH" },
  { name: "New Jersey", abbreviation: "NJ" },
  { name: "New Mexico", abbreviation: "NM" },
  { name: "New York", abbreviation: "NY" },
  { name: "North Carolina", abbreviation: "NC" },
  { name: "North Dakota", abbreviation: "ND" },
  { name: "Ohio", abbreviation: "OH" },
  { name: "Oklahoma", abbreviation: "OK" },
  { name: "Oregon", abbreviation: "OR" },
  { name: "Pennsylvania", abbreviation: "PA" },
  { name: "Rhode Island", abbreviation: "RI" },
  { name: "South Carolina", abbreviation: "SC" },
  { name: "South Dakota", abbreviation: "SD" },
  { name: "Tennessee", abbreviation: "TN" },
  { name: "Texas", abbreviation: "TX" },
  { name: "Utah", abbreviation: "UT" },
  { name: "Vermont", abbreviation: "VT" },
  { name: "Virginia", abbreviation: "VA" },
  { name: "Washington", abbreviation: "WA" },
  { name: "West Virginia", abbreviation: "WV" },
  { name: "Wisconsin", abbreviation: "WI" },
  { name: "Wyoming", abbreviation: "WY" },
];

export const MAX_IMAGE_SIZE = 1.5e6;

export const IMAGE_DIMENSIONS = {
  CREDIT_CARD_DIMENSION: { width: 654, height: 372 },
  GIFT_CARD_DIMENSION: { width: 654, height: 380 },
  ONBOARDING_CARD_DIMENSION: { width: 430, height: 932 },
  REWARD_CARD_DIMENSION: { width: 150, height: 150 },
  BRAND_LOGO_DIMENSION: { width: 1024, height: 1024 },
  APP_LAUNCH_DIMENSION: { width: 1024, height: 1024 },
  SPLASH_SCREEN_DIMENSION: { width: 1024, height: 1024 },
  IMAGE_BACKGROUND: { width: 512, height: 512 },
  SUBSCRIPTION_IMAGE: { width: 512, height: 512 },
  POST_IMAGE: { width: 512, height: 512 },
};

export const STORE_CURRENCIES = ["USD", "EUR", "CAD", "GBP", "AUD"];
export const STORE_COUNTRIES = [
  {
    name: "United States",
    code: "US",
    currency: "USD",
  },
  {
    name: "France",
    code: "FR",
    currency: "EUR",
  },
  {
    name: "Canada",
    code: "CA",
    currency: "CAD",
  },
  {
    name: "United Kingdom",
    code: "GB",
    currency: "GBP",
  },
  {
    name: "Australia",
    code: "AU",
    currency: "AUD",
  },
];

export const LOG_TYPES = {
  PRODUCTS: "products",
  LOCATIONS: "locations",
};

export const LOGS_LIMIT = 10;

export const LOG_TABS = {
  ITEMCATEGORIES: "Items & Categories",
  LOCATIONS: "Locations",
};

export const DEBOUNCE_TIME = 500;

export const SUBSCRIPTION_FREQUENCIES = {
  DAILY: "Daily",
  WEEKLY: "Weekly",
  EVERY_TWO_WEEKS: "Every other week",
  MONTHLY: "Monthly",
  QUARTERLY: "Quarterly",
  EVERY_SIX_MONTHS: "Twice a year",
  ANNUAL: "Yearly",
};

export const DISCOUNT_CONSTRAINTS = {
  highest_saving: "single item - Highest saving",
  highest_price: "single item - Most expensive",
};

export const BUFFER_PERIODS = {
  "1 hr": 60 * 1,
  "2 hr": 60 * 2,
  "3 hr": 60 * 3,
  "4 hr": 60 * 4,
  "5 hr": 60 * 5,
  "6 hr": 60 * 6,
  "12 hr": 60 * 12,
  "1 day": 60 * 24,
  "2 days": 60 * 48,
};

export const TIP_NONE_OPTION = "none";

export const DISCOUNT_VALUES_SELECT_DATA = [
  { value: DISCOUNT_TYPE.PERCENTAGE, placeholder: "%" },
  { value: DISCOUNT_TYPE.FIXED, placeholder: "$" },
];

export const CODE_LENGTH = 4;

export const SUPPORT_EMAIL = "support@tryperdiem.com";

export const CALENDLY_LINK =
  "https://calendly.com/per-diem/per-diem-product-demo";

export const INVALID_PHONE_ERROR_MESSAGE =
  "Please enter a valid phone number with or without a country code (e.g: +11234567890 or 1234567890";

export const ACTIVE_TAB_COLOR =
  "invert(42%) sepia(25%) saturate(6455%) hue-rotate(202deg) brightness(88%) contrast(88%)";

export const DEFAULT_PUSH_NOTIFICATIONS_TEXT = {
  order_ready: {
    title: "Order Ready: Time to Enjoy!",
    body: "Good news! Your order is now ready. 🎉 Enjoy your purchase!",
  },
  order_in_progress: {
    title: "Order Update: Your Order Is Underway! 🚀",
    body: "Exciting news! Your order is being processed. 🚀 We're working hard to prepare it for you!",
  },
  order_placed: {
    title: "Order Confirmed: We Got It!",
    body: "Good news! Your order's in. 🛍️ Thanks for choosing us. We'll keep you posted on its status!",
  },
  order_completed: {
    title: "Order Complete!",
    body: "Your order process is now complete. Thank you for choosing us.",
    auto_fulfillment_time_in_minutes: "",
  },
};

export const PUSH_NOTIFICATIONS_TITLE_DESCRIPTIONS = {
  order_placed: {
    title: "Order received",
    description: "Inform your customers once their order has been received.",
  },
  order_in_progress: {
    title: "Order in progress",
    description: "Notify your customers when their order is being processed.",
  },
  order_ready: {
    title: "Order is ready",
    description:
      "Inform your customers once their order is prepared and ready.",
  },
  order_completed: {
    title: "Order complete (Pickup)",
    description: "Notify your customers when their order has been completed.",
  },
};

export const SQUARE_BUSINESS_HOURS_URL =
  "https://squareup.com/dashboard/locations";

export const SQUARE_CUSTOMERS_URL = "https://squareup.com/dashboard/customers";

export const ORDER_PLACEMENT_TiTLE_DESCS = {
  future_order: {
    title: "Future order",
    description:
      "Customers have the option to choose a specific date and time within a 7-day window in the future to place an order.",
  },
  immediate_order: {
    title: "Immediate order",
    description:
      "Customers do not have the option to choose a specific date and time in the future. All orders are processed immediately, with the fulfillment time factoring in the preparation time.",
  },
  same_day_order: {
    title: "Same-day order",
    description:
      "Customers can only place an order on the current day and are not permitted to schedule orders for future dates.",
  },
};

export const BANNER_EXPIRATION_DAYS = 7;

export const BANNER_TYPES = {
  Announcements: "announcements",
  Discounts: "discounts",
  "Pop-up banner - Display once": "startup_pop_up",
};

export const SQUARE_LOYALTY_PROGRAM_URL =
  "https://squareup.com/dashboard/loyalty";

export const DEFAULT_ADVANCE_PUSH_NOTIFICATIONS_TEXT = {
  notification_abandoned_cart: {
    active: false,
    title: "Your Cart Misses You!",
    body: "Remember items in your cart? Don't miss out! Checkout now to claim them.",
  },
  notification_lapsed_purchasers: {
    active: false,
    title: "Special Deal, Just for You",
    body: "Missed you! 🛍️ How about a little treat to kickstart your shopping mojo?",
  },
  notification_signup_no_order: {
    active: false,
    title: "Exclusive Offer! Don't Miss Out!",
    body: "We've got amazing offers waiting just for you. Sign in now and buy your favorites.",
  },
};

export const ADVANCE_PUSH_NOTIFICATIONS_TiTLE_DESCS = {
  notification_abandoned_cart: {
    title: "Recover an Abandoned Cart",
    description:
      "Remind your customers about items they left in their cart to encourage them to complete their purchase.",
  },
  notification_lapsed_purchasers: {
    title: "Bring back lapsed purchasers",
    description: "Win back customers who haven't made a purchase recently",
  },
  notification_signup_no_order: {
    title: "Drive purchase after sign up",
    description:
      "Win back new customers who haven't made a purchase after signing up",
  },
};

export const STREAK_PUSH_NOTIFICATIONS_TiTLE_DESCS = {
  start: {
    title: "Start new streak",
    description: "Inform your customers when a new streak begins.",
  },
  reminder: {
    title: "Streak reminder",
    description:
      "Send reminders to customers to keep their streak going without missing a day.",
  },
  complete: {
    title: "Streak completed",
    description:
      "Notify your customers when they complete a streak and receive their reward.",
  },
};

export const ADVANCE_NOTIFICATION_PREVIEW = {
  notification_abandoned_cart: [
    {
      firstTrigger: "When a customer has abandoned their cart",
      firstTimer: "Wait 15 minutes",
      secondTrigger: "Send push notification that leads to cart",
      secondTimer: "End",
    },
  ],
  notification_lapsed_purchasers: [
    {
      firstTrigger:
        "When a customer who had been a regular has not purchased in 1.5 months",
      firstTimer: "immediately",
      secondTrigger:
        "Send a “We miss you” notification which leads customer to the orders page",
      secondTimer: "End",
    },
  ],
  notification_signup_no_order: [
    {
      firstTrigger:
        "When a new customer has not purchased an item after signing up.",
      firstTimer: "Wait 1 hour",
      secondTrigger:
        "Send a notification which leads customer to the orders page",
      secondTimer: "End",
    },
  ],
};

export const USER_ACCESS_LEVEL = {
  OWNER: "owner",
  GENERAL_MANAGER: "general_manager",
  MANAGER: "manager",
  EMPLOYEE: "employee",
};

export const USER_PRIVILEGES = {
  owner: ["owner", "general_manager", "manager", "employee"],
  general_manager: ["general_manager", "manager", "employee"],
  manager: ["manager", "employee"],
  employee: ["employee"],
};

export const PERMISSIONS = {
  "emailFooterTemplate:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "businessInformation:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "syncPos:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "appLoader:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "appLogos:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "appTexts:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "theme:update": [USER_ACCESS_LEVEL.OWNER, USER_ACCESS_LEVEL.GENERAL_MANAGER],
  "floatingButtons:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "appColors:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "fulfillmentInstruction:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "orderPlacement:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "emailSettings:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "fees&Tips:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "onboardingSettings:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "operationalTimes:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "securitySettings:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "permissionSettings:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "businessHours:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "items:update": [USER_ACCESS_LEVEL.OWNER, USER_ACCESS_LEVEL.GENERAL_MANAGER],
  "products:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "productsPromote:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "productsTag:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],

  "modifiers:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "outOfStock:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "assignToCategory:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "categories:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "categories:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "assignItemsCategories:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "itemSchedules:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "itemSchedules:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "categorySchedules:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "categorySchedules:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "posts:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "posts:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "locations:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "locationDetails:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "storeCredit:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "storeCredit:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "giftCard:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "sendGrid:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "sendGrid:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "subscriptionPlans:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "subscriptionPlans:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "banner:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "banner:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "coupons:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "coupons:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "rewards:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "dynamicNotifications:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "orderStatusNotifications:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "advanceNotifications:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "streakNotifications:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "notification:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "notification:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
    USER_ACCESS_LEVEL.MANAGER,
  ],
  "notificationTemplate:create": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "notificationTemplate:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "customer:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "fraudulentTransactions:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "units&Formats:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "payments:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "featureFlag:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "streaks:update": [
    USER_ACCESS_LEVEL.OWNER,
    USER_ACCESS_LEVEL.GENERAL_MANAGER,
  ],
  "sms:update": [USER_ACCESS_LEVEL.OWNER, USER_ACCESS_LEVEL.GENERAL_MANAGER],
};

export const DEFAULT_LOADER_TEXTS = {
  checkout: {
    order_calculation: "Calculating your order",
    payment_processing: "Processing your payment, please wait...",
  },
};
export const DEFAULT_SUBSCRIPTION_TEXTS = {
  make_subscription_text: {
    heading: "Join the club",
    body: "Dive into a rich blend of convenience and quality, all while enjoying exclusive perks and savings.",
  },
};

export const DEFAULT_APP_TEXT_GREETINGS = {
  morning: "Good morning",
  afternoon: "Good afternoon",
  evening: "Good evening",
  night: "Good night",
};

export const DEFAULT_APP_TEXT_SUBSCRIPTION = {
  label_text: "Subscribe and save",
};

export const DEFAULT_APP_TEXT_ORDER_AGAIN = {
  title: "Order it Again",
};

export const DEFAULT_APP_TEXT_FAVORITES = {
  title: "Favorites",
};

export const DEFAULT_APP_TEXT_GIFTCARD = {
  title: "Gift Card",
  sub_heading:
    "Link your cherished individuals with the things they love most. Spread affection among friends and family.",
};

export const DEFAULT_APP_TEXT_FLOATING_BUTTON = {
  button_text: "Place order",
  background_color: "#0171EA",
  text_color: "#FFFFFF",
  icon_color: "#FFFFFF",
};

export const DEFAULT_FULFILLMENT_TEXT = {
  pickup: {
    heading: "Pick up in store",
    body: "Head to the counter in-store and ask the barista for your order. State your name for proper identification.",
  },
  delivery: {
    heading: "Order on it's way",
    body: "Kindly ensure that you are available at the provided delivery address.",
  },
};
export const ADVANCE_LAYOUT_THEME: AdvanceLayoutThemeType = {
  id: 1,
  name: "new template",
  components: {
    hero_background: {
      type: "color",
      background_color: "#0171EA",
      text_color: "white",
      back_image: "",
    },
    order_button_text: "",
    greeting: {
      morning: "Good morning",
      afternoon: "Good afternoon",
      evening: "Good evening",
      night: "Good night",
    },
    subscription: {
      label_text: "Subscribe and save",
    },
    order_again: {
      title: "Order it Again",
    },
    favorites: {
      title: "Favorites",
    },
    giftcard: {
      title: "Gift Card",
      sub_heading:
        "Link your cherished individuals with the things they love most. Spread affection among friends and family.",
    },
    floating_button: {
      button_text: "Place order",
      background_color: "#0171EA",
      text_color: "#FFFFFF",
      icon_color: "#FFFFFF",
    },
    loader: {
      checkout: {
        order_calculation: "Calculating your order",
        payment_processing: "Processing your payment, please wait...",
      },
    },
    fulfillment_instructions: {
      pickup: {
        heading: "Pick up in store",
        body: "Head to the counter in-store and ask the barista for your order. State your name for proper identification.",
      },
      delivery: {
        heading: "Order on it's way",
        body: "Kindly ensure that you are available at the provided delivery address.",
      },
      shipping: {
        heading: "",
        body: "",
      },
    },
    make_subscription_text: {
      image_url: "",
      ...DEFAULT_SUBSCRIPTION_TEXTS.make_subscription_text,
    },
  },
  product_layout: "double_column",
  date_format: "dd/MM/yyyy",
  distance_unit: "miles",
};

export const DISCOUNT_SELECT_TYPE_DATA = [
  {
    key: "fixed",
    label: "$",
    value: "fixed",
  },
  {
    key: "percentage",
    label: "%",
    value: "percentage",
  },
];
export const PLAN_PRICING = {
  pro: 199,
  starter: 99,
  pro_location_price: 99,
  starter_location_price: 99,
};

export const STRIPE_CALLBACKS_URLS = {
  success: "onboarding/success?session_id={CHECKOUT_SESSION_ID}",
  cancel: "onboarding/pricing",
};

export const STRIPE_CALLBACK_STATUS = {
  SUCCESS: "success",
  FAILED: "failed",
};

export const PLAN_TYPE = {
  PRO: "pro",
  STARTER: "starter",
};

export const STRIPE_INTERVALS = {
  MONTHLY: "month",
};

export const CONSUMER_NOTIFICATION_TYPES = {
  ANNOUNCEMENTS: "announcements",
  "Pop-up banner - Display once": "startup_pop_up",
  "Pop-up banner - Scheduled": "scheduled",
  POP_UP: "pop_up",
};
export const CONSUMER_NOTIFICATION_IMAGE_TYPES = {
  ICON: "icon",
  IMAGE: "image",
  VIDEO: "video",
};
//Theme Config
export const layoutTabData: LayoutTabDataItem[] = [
  {
    id: 1,
    title: "StarDash",
    description: "Background color, floating buttons, plus other features.",
    img: "/svg/AdvanceStudio/StudioLayoutCard.svg",
    showCustomize: true,
  },
  // {
  //   id: 2,
  //   title: "Creative",
  //   description: "Background color, floating buttons, plus other features.",
  //   img: "https://cdn.per-diem.co/development/wl/theme_view/3ba3b6d4-c367-45dc-ade0-703ba78b8ebe.1707491092451.png",
  //   showCustomize: false,
  // },
];
export function sortLayoutTabData(id: number) {
  return layoutTabData?.sort((a, b) => {
    if (a.id === id) return -1;
    if (b.id === id) return 1;
    return a?.id - b?.id;
  });
}
export const themeImages = [
  "https://cdn.per-diem.co/development/wl/theme_view/3ba3b6d4-c367-45dc-ade0-703ba78b8ebe.1707490833744.png",
  "https://cdn.per-diem.co/development/wl/theme_view/3ba3b6d4-c367-45dc-ade0-703ba78b8ebe.1707490889757.png",
  "https://cdn.per-diem.co/development/wl/theme_view/3ba3b6d4-c367-45dc-ade0-703ba78b8ebe.1707491003250.png",
  "https://cdn.per-diem.co/development/wl/theme_view/3ba3b6d4-c367-45dc-ade0-703ba78b8ebe.1707491034533.png",
];

export const MERCHANT_NOTIFICATION_SEVERITY_TYPES = [
  "normal",
  "warning",
  "alert",
];

export const MERCHANT_NOTIFICATION_SEVERITY_COLORS = {
  normal: "text-[#0171EA]",
  warning: "text-[#B98900]",
  alert: "text-[#D82C0D]",
};

export const LOYALTY_EVENT_TYPES = {
  ACCUMULATE_POINTS: "ACCUMULATE_POINTS",
  CREATE_REWARD: "CREATE_REWARD",
};

export const RISK_LEVELS: Record<OrderRiskLevel, RiskLevel> = {
  0: {
    text: "Pending",
    bgColor: "",
    detail:
      "The risk level for this order is still being calculated by Square. Please check back later for an updated risk assessment.",
  },
  1: {
    text: "Normal",
    bgColor: "bg-[#AEE9D1]",
    detail:
      "This order has been assessed as having a normal level of risk. It is likely to be a legitimate transaction from a trusted customer.",
  },
  2: {
    text: "Moderate",
    bgColor: "bg-[#FFD79D]",
    detail:
      "This order has been flagged with a moderate level of risk. It may require additional verification or attention.",
  },
  3: {
    text: "High",
    bgColor: "bg-[#FED3D1]",
    detail:
      "This order has been identified as high risk. It is recommended to review the transaction details carefully.",
  },
};

export const DATE_RANGE_OPTIONS: DateRangeOption[] = [
  {
    key: "all_time",
    label: "All time",
  },
  {
    key: "today",
    label: "Today",
  },
  {
    key: "yesterday",
    label: "Yesterday",
  },
  {
    key: "this_week",
    label: "This week",
  },
  {
    key: "last_week",
    label: "Last week",
  },
  {
    key: "this_month",
    label: "This month",
  },
  {
    key: "last_month",
    label: "Last month",
  },
  {
    key: "this_year",
    label: "This year",
  },
  {
    key: "last_year",
    label: "Last year",
  },
  {
    key: "custom",
    label: "Custom",
  },
];

export const QUERY_PARAMS = {
  offset: "offset",
  name: "name",
  orderBy: "orderBy",
  startDate: "startDate",
  endDate: "endDate",
  location: "location",
  vertical: "vertical",
  status: "status",
};

export const SQUARE_RISK_LEVELS_COLOR = {
  NORMAL: "bg-[#AEE9D1]",
  MODERATE: "bg-[#FFD79D]",
  HIGH: "bg-[#FFEA8A]",
};

export const ORDER_TYPES = {
  STORE_CREDIT_RELOAD: "store_credit_reload",
  GIFT_CARD: "gift_card",
  SUBSCRIPTION_PURCHASE: "subscription_purchase",
  REGULAR_CHECKOUT: "regular_checkout",
};

export const intervalSelectData = [
  { key: "today", label: "Last 24 hours", value: "today" },
  { key: "curr_week", label: "Last 7 days", value: "curr_week" },
  { key: "curr_month", label: "Last 30 days", value: "curr_month" },
  { key: "curr_year", label: "Last 365 days", value: "curr_year" },
];

export const previousPeriodIntervalData = [
  { key: "today", label: "compared to yesterday", value: 1 },
  { key: "curr_week", label: "compared to last week", value: 7 },
  { key: "curr_month", label: "compared to last month", value: 30 },
  { key: "curr_year", label: "compared to last year", value: 365 },
];

export const Notification_BANNER_TYPES = [
  "default",
  "success",
  "info",
  "warning",
  "critical",
];

export const ORDER_FULFILLMENT_TYPES = {
  PICKUP: "pickup",
  DELIVERY: "delivery",
};
export const UBER_DIRECT_URL = "https://direct.uber.com/accounts";

export const DEFAULT_COLORS = {
  primary: "#0171EA",
  secondary: "#FFFFFF",
  secondary_text: "#000000",
};

export const EXPORT_HEADERS = {
  ORDERS: [
    "Index",
    "External Order ID",
    "Customer Name",
    "Customer Email",
    "Customer Phone",
    "Location Name",
    "Fulfillment Type",
    "Discount",
    "Tip",
    "Service Fee",
    "Delivery Fee",
    "Total",
    "Payment Risk Level",
  ],
  SUBSCRIPTIONS: [
    "Index",
    "Plan name",
    "Active Subscribers",
    "Total Orders",
    "Revenue Earned",
    "Discounts Given",
  ],
  STORE_CREDIT: [
    "Index",
    "External Order ID",
    "Customer Name",
    "Customer Email",
    "Customer Phone",
    "Total",
    "Risk Level",
  ],
  CUSTOMERS: [
    "Customer ID",
    "First Name",
    "Last Name",
    "Email",
    "Phone",
    "active",
    "Created At",
  ],
  REVIEWS: [
    "Review ID",
    "Customer Name",
    "Customer Email",
    "Customer Phone",
    "Comment",
    "Rank",
    "Tags",
    "Created At",
  ],
  REFERRALS: [
    "index",
    "Referrer Name",
    "Referee Name",
    "Referee Email",
    "Referee Phone",
    "Referrer Reward",
    "Referee Reward",
    "Created At",
  ],
};
export const EXPORT_TYPES = {
  ORDERS: "orders",
  STORE_CREDIT: "store_credit",
  CUSTOMERS: "customers",
  REVIEWS: "reviews",
  REFERRALS: "referrals",
  SUBSCRIPTIONS: "subscriptions",
};
export const POST_TYPES = {
  EXTERNAL_URL: "external_url",
  ITEM: "item",
  STORE_CREDIT: "store_credit",
  SUBSCRIPTION_PLAN: "subscription_plan",
  APP_PAGE: "app_page",
};
export const LinkToPostTypes = [
  {
    value: "External URL",
    label: "External URL",
    key: "external_url",
  },
  {
    value: "Item",
    label: "Item",
    key: "item",
  },
  {
    value: "Store credit plan",
    label: "Store credit plan",
    key: "store_credit",
  },
  {
    value: "Subscription plan",
    label: "Subscription plan",
    key: "subscription_plan",
  },
  {
    value: "App page",
    label: "App page",
    key: "app_page",
  },
];
export const APP_PAGES = [
  {
    value: "Order",
    label: "Order",
    key: "order",
  },
  {
    value: "Rewards",
    label: "Rewards",
    key: "rewards",
  },
  {
    value: "Account",
    label: "Account",
    key: "account",
  },
  {
    value: "Buy an eGift Card",
    label: "Buy an eGift Card",
    key: "buy_egift_card",
  },
  {
    value: "My Subscriptions",
    label: "My Subscriptions",
    key: "my_subscriptions",
  },
  {
    value: "Redeem an eGift Card",
    label: "Redeem an eGift Card",
    key: "redeem_egift_card",
  },
  {
    value: "My Orders",
    label: "My Orders",
    key: "my_orders",
  },
  {
    value: "Payment Methods",
    label: "Payment Methods",
    key: "payment_methods",
  },
  {
    value: "Referrals",
    label: "Referrals",
    key: "referrals",
  },
  {
    value: "Personal Information",
    label: "Personal Information",
    key: "personal_information",
  },
  {
    value: "Settings",
    label: "Settings",
    key: "settings",
  },
  {
    value: "How can we help?",
    label: "How can we help?",
    key: "help",
  },
];
export const ITUNES_URL = "https://itunes.apple.com/lookup";
export const APP_TRACK = {
  PRODUCTION: "production",
  INTERNAL: "internal",
};

export const VERTICALS = {
  BOOKING: "booking",
  ORDERING: "ordering",
  COFFEE: "coffee",
};

export const VERTICAL_OPTIONS = [
  {
    key: VERTICALS.ORDERING,
    value: VERTICALS.ORDERING,
    label:
      VERTICALS.ORDERING.charAt(0).toUpperCase() + VERTICALS.ORDERING.slice(1),
  },
  {
    key: VERTICALS.BOOKING,
    value: VERTICALS.BOOKING,
    label:
      VERTICALS.BOOKING.charAt(0).toUpperCase() + VERTICALS.BOOKING.slice(1),
  },
];

export const FEE_TYPE_AMOUNT = "amount";
export const FEE_TYPE_PERCENTAGE = "percentage";
export const getStreakDiscountType = (terminology: string | undefined) => {
  return [
    {
      key: "amount",
      label: "Store credit",
      value: "amount",
    },
    ...(terminology
      ? [
          {
            key: terminology,
            label: terminology.charAt(0).toUpperCase() + terminology.slice(1),
            value: terminology,
          },
        ]
      : []),
  ];
};
export const EMAIL_SETTINGS_KEYS = {
  BCC_OUTGOING_EMAILS: "bcc_outgoing_emails",
  NOTIFICATION_EMAILS: "notification_emails",
};

export const REFERRAL_SELECTION = {
  refereeOnly: "referee_only",
  referrerOnly: "referrer_only",
  both: "both",
};

export const TOPIC_PREFIX = "md_v1";

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDw1QJuZUAvxfnCfsjWlRg6WCHz79znOhY",
  authDomain: "merchant-dashboard-e219b.firebaseapp.com",
  projectId: "merchant-dashboard-e219b",
  storageBucket: "merchant-dashboard-e219b.firebasestorage.app",
  messagingSenderId: "420823459320",
  appId: "1:420823459320:web:f8ee51b0b1c622dd2ae20d",
  measurementId: "G-ZWYPFRE13W",
};

export const ALL_LOCATIONS_TOPIC = "all_locations";
export const MD_MERCHANT_TOPIC = "merchant";
export const MD_ADMIN_TOPIC = "admin";

export const STREAK_REWARDS: Record<string, STREAK_REWARDS_TYPES> = {
  AMOUNT: "amount",
  POINTS: "points",
};

export const USERS_ALLOWED_TO_ADD_POINTS = [
  "saad@tryperdiem.com",
  "doron@tryperdiem.com",
  "tomer@tryperdiem.com",
];

export const MILES_TO_METERS_FACTOR = 1609.34;
export const METERS_TO_MILES_FACTOR = 0.000621371;
