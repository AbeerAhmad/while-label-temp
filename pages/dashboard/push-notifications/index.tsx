import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const NotificationsComponent = dynamic(
  () => import("../../../components/dashboard/Notifications/Notifications"),
  { ssr: false },
);
const PushNotifications: FC<any> & PageLayout = () => {
  return (
    <DashboardLayout bgWhite>
      <NotificationsComponent />
    </DashboardLayout>
  );
};

export default PushNotifications;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
