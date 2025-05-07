import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";

import { join } from "@/utils";

const BASE_COMMAND_BAR_ACTIONS = [
  {
    id: "homeAction",
    name: "Items",
    shortcut: ["h"],
    keywords: "products items promote upsell modifiers",
    section: "Main Navigation",

    subtitle: "Manage your items & modifiers. Promote & upsell items",
  },
  {
    id: "categoryAction",
    name: "Categories",
    keywords: "categories assign items create category",
    section: "Main Navigation",
    subtitle: "Assign items to categories & create new categories",
  },
  {
    id: "storeCreditAction",
    name: "Store credit",
    keywords: "store credit transactions credit-plans",
    section: "Main Navigation",
    subtitle: "Manage store credit transactions & credit plans",
  },
  {
    id: "giftCardAction",
    name: "Gift cards",
    keywords: "gift cards gift transactions gift images",
    section: "Main Navigation",
    subtitle: "Manage gift cards & gift transactions",
  },
  {
    id: "integrationAction",
    name: "Integrations",
    keywords: "SendGrid integration 3rd party",
    section: "Main Navigation",
    subtitle: "Manage your integrations with 3rd party services",
  },
  {
    id: "subscriptionPlanAction",
    name: "Subscription plans",
    keywords: "subscription subscriptionPlans free-items discounted items",
    section: "Main Navigation",
    subtitle: "Manage subscription plans & free items",
  },
  {
    id: "appCustomizationAction",
    name: "App customization",
    keywords: "customization theme colors studio mobile app",
    section: "Main Navigation",
    subtitle: "Customize your mobile app theme & colors",
  },
  {
    id: "settingsAction",
    name: "Settings",
    keywords: "settings",
    section: "Main Navigation",
    subtitle: "Manage your account settings",
  },
  {
    id: "categoryScheduleAction",
    name: "Category schedules",
    keywords: "schedules week weekly hide/show",
    section: "Operations",
    subtitle: "Manage your category schedules",
  },
  {
    id: "locationsAction",
    name: "Locations",
    keywords: "locations location-hours pickup hours deliver hours timezone",
    section: "Operations",
    subtitle: "Manage your locations & location hours",
  },
  {
    id: "businessHoursAction",
    name: "Business hours",
    keywords: "businessHours square-hours squarePickup squareDelivery",
    section: "Operations",
    subtitle: "Manage your business hours with respect to square",
  },
  {
    id: "orderPlacementAction",
    name: "Order placement",
    keywords: "orderPlacement Immediate future same-day-order ",
    section: "Operations",
    subtitle: "Manage your order placement settings for your mobile app",
  },
  {
    id: "operationalTimesAction",
    name: "Operational times",
    keywords: "preptime restricted dates holidays busy mode",
    section: "Operations",
    subtitle: "Manage your operational times for your mobile app",
  },
  {
    id: "bannersActions",
    name: "Banners",
    keywords: "announcements popover discount-banners",
    section: "Marketing",
    subtitle: "Manage your banners & announcements",
  },
  {
    id: "couponsAction",
    name: "Coupons",
    keywords: "coupons",
    section: "Marketing",
    subtitle: "Manage your coupons & discounts",
  },
  {
    id: "rewardsAction",
    name: "Rewards",
    keywords: "loyalty rewards square-points",
    section: "Marketing",
    subtitle: "Manage your rewards & points",
  },
  {
    id: "pushNotificationAction",
    name: "Push notifications",
    keywords:
      "push notifications dynamicNotifications orderStatusNotifications EventMarketingsNotifications",
    section: "Marketing",
    subtitle: "Send push notifications to your customers",
  },
  {
    id: "ordersAction",
    name: "Orders",
    keywords: "orders order-history orderTransactions",
    section: "Reporting",
    subtitle: "View your orders & order history",
  },
  {
    id: "orderReviewAction",
    name: "Order reviews",
    keywords: "reviews feedback order-feedback",
    section: "Reporting",
    subtitle: "View your order reviews & feedback",
  },
  {
    id: "customersAction",
    name: "Customers",
    keywords: "customers customerNotification customer-notifications",
    section: "Reporting",
    subtitle: "Manage your customers & customer notifications",
  },
  {
    id: "referralsAction",
    name: "Referrals",
    keywords: "referrals referee",
    section: "Reporting",
    subtitle: "View your referrals & referees",
  },
  {
    id: "emailsAction",
    name: "Emails",
    keywords:
      "blind-copy emails contact form ranking-email monthly-sales-report ",
    section: "Reporting",
    subtitle: "Manage your emails & email templates",
  },
  {
    id: "storeDetailsAction",
    name: "Store details",
    keywords: "store details store-name store-description",
    section: "Settings",
    subtitle: "View your store details",
  },
  {
    id: "syncPOSAction",
    name: "Sync POS",
    keywords: "Sync POS sync-products sync-locations",
    section: "Settings",
    subtitle: "Sync your data with Square POS",
  },
  {
    id: "feesTipsAction",
    name: "Fees & Tips",
    keywords: "service-fee tip tip=options",
    section: "Settings",
    subtitle: "Manage your fees & tips settings for your mobile app",
  },
  {
    id: "securityPermissionAction",
    name: "Security & Permission",
    keywords: "Security square-Permissions permissions disconnect",
    section: "Settings",
    subtitle: "Manage your security permissions for your account",
  },
  {
    id: "userManagementAction",
    name: "User management",
    keywords: "invite-user user management",
    section: "Settings",
    subtitle: "Manage your users & invite new users & update user roles",
  },
  {
    id: "unitFormatsAction",
    name: "Unit & Format Preferences",
    keywords: "unit-preferences format-preferences distance-unit date-format",
    section: "Settings",
    subtitle: "Manage your unit & format preferences for your mobile app",
  },
  {
    id: "paymentActions",
    name: "Payments",
    keywords: "payments payment-methods payment-methods-settings",
    section: "Settings",
    subtitle: "Manage your payment methods & settings",
  },
  {
    id: "postsActions",
    name: "Posts",
    keywords: "posts",
    section: "Marketing",
    subtitle: "Manage your posts",
  },
];

const ACTION_ROUTES = {
  homeAction: "/dashboard/items",
  categoryAction: "/dashboard/categories",
  storeCreditAction: "/dashboard/store-credit",
  giftCardAction: "/dashboard/gift-cards",
  integrationAction: "/dashboard/integrations",
  subscriptionPlanAction: "/dashboard/subscription-plans",
  appCustomizationAction: "/dashboard/app-customization",
  categoryScheduleAction: "/dashboard/category-schedules",
  locationsAction: "/dashboard/locations",
  businessHoursAction: "/dashboard/business-hours",
  orderPlacementAction: "/dashboard/order-placement",
  operationalTimesAction: "/dashboard/operational-times",
  bannersActions: "/dashboard/banners",
  couponsAction: "/dashboard/coupons",
  rewardsAction: "/dashboard/rewards",
  pushNotificationAction: "/dashboard/push-notifications",
  ordersAction: "/dashboard/orders",
  orderReviewAction: "/dashboard/order-reviews",
  customersAction: "/dashboard/customers",
  referralsAction: "/dashboard/referrals",
  emailsAction: "/dashboard/emails",
  settingsAction: "/dashboard/settings",
  storeDetailsAction: "/dashboard/settings/store-details",
  syncPOSAction: "/dashboard/settings/sync-pos",
  feesTipsAction: "/dashboard/settings/fees-&-tips",
  securityPermissionAction: "/dashboard/settings/security-&-permission",
  userManagementAction: "/dashboard/settings/user-management",
  unitFormatsAction: "/dashboard/settings/unit-&-format-preferences",
  paymentActions: "/dashboard/settings/payments",
  postsActions: "/dashboard/posts",
};

const useCommandBarActions = () => {
  const router = useRouter();
  const commandBarActions = BASE_COMMAND_BAR_ACTIONS.map((action) => {
    const route = ACTION_ROUTES[action.id as keyof typeof ACTION_ROUTES];
    return {
      ...action,
      perform: () => router?.push(route),
      icon: (
        <Image
          loading="lazy"
          src={`/svg/${join(action.name)}.svg`}
          alt="items"
          width={20}
          height={20}
        />
      ),
    };
  });

  return commandBarActions;
};

export default useCommandBarActions;
