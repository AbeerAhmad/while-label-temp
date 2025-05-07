import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const AssignProductsComponent = dynamic(
  () => import("../../../components/dashboard/categories/AssignProducts"),
  { ssr: false },
);
const AssignProductsToCategory: FC<any> & PageLayout = () => {
  return (
    <DashboardLayout bgWhite={true}>
      <AssignProductsComponent />
    </DashboardLayout>
  );
};

export default AssignProductsToCategory;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
