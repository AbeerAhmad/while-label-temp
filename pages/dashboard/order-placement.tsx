import dynamic from "next/dynamic";
import React, { FunctionComponent } from "react";

import DashboardLayout from "@/components/layouts/DashboardLayout";
import { withSessionSsr } from "@/lib/withSession";

const OrderPlacementComponent = dynamic(
  () => import("../../components/dashboard/OrderPlacement"),
);

const OrderPlacement: FunctionComponent = () => (
  <DashboardLayout bgWhite>
    <OrderPlacementComponent />
  </DashboardLayout>
);

export default OrderPlacement;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
