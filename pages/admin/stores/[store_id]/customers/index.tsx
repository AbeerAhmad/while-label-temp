import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminLayout from "../../../../../components/layouts/admin/AdminLayout";
import { withSessionSsr } from "../../../../../lib/withSession";
import { PageLayout } from "../../../../../types";

const CustomersData = dynamic(
  () => import("../../../../../components/admin/Customers"),
  { ssr: false },
);

const Customers: FC<any> & PageLayout = () => <CustomersData />;

Customers.PageLayout = AdminLayout;

export default Customers;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
