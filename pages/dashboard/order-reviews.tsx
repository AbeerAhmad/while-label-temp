import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const OrderReviews = dynamic(
  () => import("../../components/dashboard/OrderReviews"),
  { ssr: false },
);
const Reviews: FC<any> & PageLayout = () => {
  return (
    <DashboardLayout bgWhite>
      <OrderReviews />
    </DashboardLayout>
  );
};

export default Reviews;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
