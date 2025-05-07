import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const CategorySchedulesComponent = dynamic(
  () =>
    import("../../../components/dashboard/categorySchedule/CategorySchedules"),
  { ssr: false },
);

const CategorySchedules: FC & PageLayout = () => <CategorySchedulesComponent />;

CategorySchedules.PageLayout = DashboardLayout;

export default CategorySchedules;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
