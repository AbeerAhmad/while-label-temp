import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import type { FC } from "react";
import React from "react";

import AdminLayout from "@/components/layouts/admin/AdminLayout";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import { withSessionSsr } from "@/lib/withSession";
import { PageLayout, Store } from "@/types";

const OrdersData = dynamic(
  () => import("../../../../components/dashboard/orders/Orders"),
  { ssr: false },
);

const Orders: FC<any> & PageLayout = () => {
  const router = useRouter();
  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );
  return <OrdersData store={store as Store} />;
};

Orders.PageLayout = AdminLayout;

export default Orders;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
