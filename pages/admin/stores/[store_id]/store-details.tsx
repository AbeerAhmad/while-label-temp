import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const StoreDetails = dynamic(
  () => import("../../../../components/admin/StoreSettings"),
  { ssr: false },
);

const StoreSetting: FC<any> & PageLayout = () => <StoreDetails />;

StoreSetting.PageLayout = AdminSettingsLayout;

export default StoreSetting;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
