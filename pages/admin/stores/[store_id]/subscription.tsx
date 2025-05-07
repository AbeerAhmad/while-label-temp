import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { PageLayout } from "../../../../types";

const SubscriptionComponent = dynamic(
  () => import("../../../../components/admin/Subscription"),
  { ssr: false },
);

const Subscription: FC<any> & PageLayout = () => <SubscriptionComponent />;

Subscription.PageLayout = AdminSettingsLayout;

export default Subscription;
