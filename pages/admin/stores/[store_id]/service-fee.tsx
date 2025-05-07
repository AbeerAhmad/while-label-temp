import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const ServiceFeeSetting = dynamic(
  () => import("../../../../components/admin/ServiceFeeSetting"),
  { ssr: false },
);

const ServiceFee: FC & PageLayout = () => <ServiceFeeSetting />;

ServiceFee.PageLayout = AdminSettingsLayout;

export default ServiceFee;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
