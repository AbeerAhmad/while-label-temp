import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const CategoriesComponent = dynamic(
  () => import("../../../components/dashboard/categories/Categories"),
  { ssr: false },
);

const Categories: FC<any> & PageLayout = () => <CategoriesComponent />;

Categories.PageLayout = DashboardLayout;

export default Categories;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
