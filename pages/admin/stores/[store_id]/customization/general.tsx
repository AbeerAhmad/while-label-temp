import dynamic from "next/dynamic";
import React, { FC } from "react";

import AdminStoreSettingsLayout from "@/components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "@/lib/withSession";
import { PageLayout } from "@/types";

const GeneralCustomizationComponent = dynamic(
  () => import("@/components/admin/GeneralAdminCustomization"),
  { ssr: false },
);

const General: FC & PageLayout = () => <GeneralCustomizationComponent />;

General.PageLayout = AdminStoreSettingsLayout;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});

export default General;
