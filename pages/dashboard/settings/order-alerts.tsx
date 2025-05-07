import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "@/components/layouts/SettingsLayout";
import { withSessionSsr } from "@/lib/withSession";
import { PageLayout } from "@/types";

const OrderAlertsComponent = dynamic(
  () => import("../../../components/dashboard/settings/OrderAlerts"),
  { ssr: false },
);

const OrderAlerts: FC & PageLayout = () => <OrderAlertsComponent />;

OrderAlerts.PageLayout = SettingsLayout;

export default OrderAlerts;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
