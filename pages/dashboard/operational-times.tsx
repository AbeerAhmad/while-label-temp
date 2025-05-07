import dynamic from "next/dynamic";
import React, { FunctionComponent } from "react";

import DashboardLayout from "@/components/layouts/DashboardLayout";
import { withSessionSsr } from "@/lib/withSession";

const OperationalTimesComponent = dynamic(
  () => import("../../components/dashboard/operationalTimes/OperationalTimes"),
);

const OperationalTimesSettings: FunctionComponent = () => (
  <DashboardLayout bgWhite>
    <OperationalTimesComponent />
  </DashboardLayout>
);

export default OperationalTimesSettings;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
