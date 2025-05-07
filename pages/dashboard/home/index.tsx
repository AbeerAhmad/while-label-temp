import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const AnalyticsComponent = dynamic(
  () => import("../../../components/dashboard/analytics/index"),
  { ssr: false },
);

const Home: FC & PageLayout = () => <AnalyticsComponent />;

Home.PageLayout = DashboardLayout;

export default Home;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
