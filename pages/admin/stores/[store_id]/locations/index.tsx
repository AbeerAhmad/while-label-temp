import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import type { FC } from "react";
import React from "react";

import AdminStoreSettingsLayout from "@/components/layouts/admin/AdminStoreSettingsLayout";

import sessionConfig from "../../../../../config/session";
import { withSessionSsr } from "../../../../../lib/withSession";
import { PageLayout, Store } from "../../../../../types";
import { getFromLocalStorage } from "../../../../../utils";

const LocationsComponent = dynamic(
  () => import("../../../../../components/admin/AdminLocations"),
  { ssr: false },
);
const Locations: FC<any> & PageLayout = () => {
  const router = useRouter();
  const stores = getFromLocalStorage<Store[]>(sessionConfig.stores);
  const store = stores?.find(
    (s) => s.store_id === router.query.store_id,
  ) as Store;

  return <LocationsComponent store={store} />;
};

Locations.PageLayout = AdminStoreSettingsLayout;

export default Locations;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
