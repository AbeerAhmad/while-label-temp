import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useEffect } from "react";

import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const PushNotificationLogs = dynamic(
  () => import("../../../components/dashboard/Notifications/NotificationLogs"),
  { ssr: false },
);
const Logs: FC<any> & PageLayout = () => {
  const { data: store } = useGetActiveStore();
  const router = useRouter();

  const checkOrderReviewsAccess = async () => {
    if (!store?.features_flag?.dynamic_notifications) {
      await router.replace("/dashboard/notifications");
    }
  };

  useEffect(() => {
    if (store) {
      void checkOrderReviewsAccess();
    }
  }, [store]);

  return (
    <DashboardLayout bgWhite>
      <PushNotificationLogs />
    </DashboardLayout>
  );
};

export default Logs;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
