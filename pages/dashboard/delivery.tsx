import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const DeliveryFeeComponent = dynamic(
  () => import("../../components/dashboard/delivery/Delivery"),
  { ssr: false },
);

const Delivery: FC<any> & PageLayout = () => <DeliveryFeeComponent />;

Delivery.PageLayout = DashboardLayout;

export default Delivery;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
