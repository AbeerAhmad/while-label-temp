import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const LocationsDetailComponent = dynamic(
  () => import("../../../components/dashboard/locations/LocationsDetail"),
  { ssr: false },
);
const LocationsDetail: FC<any> & PageLayout = () => {
  const { data: store } = useGetActiveStore();

  return (
    <DashboardLayout bgWhite={true}>
      <LocationsDetailComponent store={store} />
    </DashboardLayout>
  );
};

export default LocationsDetail;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
