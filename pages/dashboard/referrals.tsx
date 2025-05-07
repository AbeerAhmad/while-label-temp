import dynamic from "next/dynamic";
import React, { FunctionComponent } from "react";

import DashboardLayout from "@/components/layouts/DashboardLayout";
import { withSessionSsr } from "@/lib/withSession";

const ReferralsComponent = dynamic(
  () => import("../../components/dashboard/referrals/Referrals"),
);

const Referrals: FunctionComponent = () => (
  <DashboardLayout bgWhite>
    <ReferralsComponent />
  </DashboardLayout>
);

export default Referrals;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
