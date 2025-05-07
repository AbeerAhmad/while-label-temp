import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const BusinessHoursAdminComponent = dynamic(
  () => import("../../../../components/admin/BusinessHoursAdmin"),
  { ssr: false },
);

const BusinessHoursAdmin: FC<any> & PageLayout = () => (
  <BusinessHoursAdminComponent />
);

BusinessHoursAdmin.PageLayout = AdminSettingsLayout;

export default BusinessHoursAdmin;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
