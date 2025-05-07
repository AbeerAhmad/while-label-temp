import dynamic from "next/dynamic";
import React, { FC } from "react";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const CouponsComponent = dynamic(
  () => import("../../components/dashboard/Coupons/Coupons"),
  { ssr: false },
);

const Coupons: FC<any> & PageLayout = () => <CouponsComponent />;

Coupons.PageLayout = DashboardLayout;

export default Coupons;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
