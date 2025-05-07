import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout, Store } from "../../../types";

const OrdersData = dynamic(
  () => import("../../../components/dashboard/orders/Orders"),
  {
    ssr: false,
  },
);

const Orders: FC<any> & PageLayout = () => {
  const { data: store } = useGetActiveStore();

  return <OrdersData store={store as Store} isAdmin={false} />;
};

Orders.PageLayout = DashboardLayout;

export default Orders;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
