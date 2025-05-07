import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "@/components/layouts/DashboardLayout";

import { withSessionSsr } from "../../lib/withSession";

const BusinessHoursComponent = dynamic(
  () => import("../../components/dashboard/BusinessHours"),
  { ssr: false },
);

const BusinessHours: FC<any> = () => (
  <DashboardLayout bgWhite>
    <BusinessHoursComponent />
  </DashboardLayout>
);

export default BusinessHours;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
