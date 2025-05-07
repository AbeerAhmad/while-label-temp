import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const ItemsComponent = dynamic(
  () => import("../../../components/dashboard/products/Items"),
  { ssr: false },
);
const Items: FC<any> & PageLayout = () => <ItemsComponent />;

Items.PageLayout = DashboardLayout;

export default Items;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
