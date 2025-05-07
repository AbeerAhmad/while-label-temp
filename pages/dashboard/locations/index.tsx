import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const LocationsComponent = dynamic(
  () => import("../../../components/dashboard/locations/Locations"),
  { ssr: false },
);
const Locations: FC<any> & PageLayout = () => {
  const { data: store } = useGetActiveStore();

  return <LocationsComponent store={store} />;
};

Locations.PageLayout = DashboardLayout;

export default Locations;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
