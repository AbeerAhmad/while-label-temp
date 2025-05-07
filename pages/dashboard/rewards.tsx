import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const RewardsSettingsComponent = dynamic(
  () => import("../../components/dashboard/Rewards/RewardsSettings"),
  { ssr: false },
);

const Rewards: FC & PageLayout = () => <RewardsSettingsComponent />;

Rewards.PageLayout = DashboardLayout;

export default Rewards;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
