const sessionConfig = {
  // local storage keys
  user: "user",
  store: "store",
  products: "products",
  stores: "stores",
  users: "users",
  customers: "customers",
  categories: "categories",
  coupons: "coupons",
  loyaltyProgram: "loyalty_program",
  dashboardLayoutTabs: "dashboard_layout_tabs",
  activeStore: "active_store",
  readNotifications: "read_notifications",
  firebaseToken: "firebase_token",

  // server session keys
  token: "token",
  isLoggedIn: "is_logged_in",
  tempEmail: "temp_email", // persisted on forgot password flow, in case user needs to resend request
  provider: "provider",
  refreshPermission: "permission",
  permissionsLastRefreshedAt: "permissions_last_refreshed_at",
  onboardingSettings: "onboarding_settings",
  isAdmin: "is_admin",
  storeHasAccess: "store_has_access",
  posConnectionSource: "pos_connection_source",
  forceDuplicate: "force_duplicate",
  trialExpired: "trial_expired",
  stripeSessionId: "stripe_session_id",
  newSignup: "new_store_signup",
};

export default sessionConfig;
