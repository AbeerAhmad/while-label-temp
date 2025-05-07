import dynamic from "next/dynamic";
import React, { FC } from "react";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const SubscriptionPlansComponent = dynamic(
  () =>
    import("../../components/dashboard/subscriptionPlans/SubscriptionPlans"),
  { ssr: false },
);

const SubscriptionPlans: FC<any> & PageLayout = () => {
  return <SubscriptionPlansComponent />;
};
SubscriptionPlans.PageLayout = DashboardLayout;

export default SubscriptionPlans;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
