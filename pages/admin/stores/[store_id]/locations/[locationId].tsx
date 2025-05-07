import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import type { FC } from "react";
import React from "react";

import AdminLayout from "../../../../../components/layouts/admin/AdminLayout";
import sessionConfig from "../../../../../config/session";
import { withSessionSsr } from "../../../../../lib/withSession";
import { PageLayout, Store } from "../../../../../types";
import { getFromLocalStorage } from "../../../../../utils";

const LocationHoursDetailComponent = dynamic(
  () => import("../../../../../components/dashboard/locations/LocationsDetail"),
  { ssr: false },
);

const LocationHoursDetail: FC & PageLayout = () => {
  const router = useRouter();
  const stores = getFromLocalStorage<Store[]>(sessionConfig.stores);
  const store = stores?.find(
    (s) => s.store_id === router.query.store_id,
  ) as Store;

  return <LocationHoursDetailComponent store={store} />;
};

LocationHoursDetail.PageLayout = AdminLayout;

export default LocationHoursDetail;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
