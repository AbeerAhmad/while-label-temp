import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const AppCustomizationComponent = dynamic(
  () => import("../../components/dashboard/appCustomization/AppCustomization"),
  { ssr: false },
);

const AppCustomization: FC<any> & PageLayout = () => (
  <AppCustomizationComponent />
);

AppCustomization.PageLayout = DashboardLayout;

export default AppCustomization;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
