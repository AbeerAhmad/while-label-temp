import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const IntegrationsComponent = dynamic(
  () => import("../../../components/dashboard/integrations/Integrations"),
  { ssr: false },
);

const Integrations: FC & PageLayout = () => {
  return <IntegrationsComponent />;
};

Integrations.PageLayout = DashboardLayout;

export default Integrations;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
