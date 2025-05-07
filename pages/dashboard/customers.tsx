import dynamic from "next/dynamic";
import React, { FC } from "react";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const CustomersData = dynamic(
  () => import("../../components/dashboard/customer/Customers"),
  { ssr: false },
);

const Customers: FC<any> & PageLayout = () => <CustomersData />;

Customers.PageLayout = DashboardLayout;

export default Customers;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
