import dynamic from "next/dynamic";
import React, { FunctionComponent } from "react";

import DashboardLayout from "@/components/layouts/DashboardLayout";
import { withSessionSsr } from "@/lib/withSession";

const MerchantNotificationsComponent = dynamic(
  () => import("../../components/dashboard/MerchantNotificationLogs"),
);

const MerchantNotifications: FunctionComponent = () => (
  <DashboardLayout bgWhite>
    <MerchantNotificationsComponent />
  </DashboardLayout>
);

export default MerchantNotifications;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
