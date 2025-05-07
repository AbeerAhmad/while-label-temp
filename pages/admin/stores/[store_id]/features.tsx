import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const FeatureFlags = dynamic(
  () => import("../../../../components/admin/FeatureFlags"),
  { ssr: false },
);

const FeatureFlagsSettings: FC<any> & PageLayout = () => <FeatureFlags />;

FeatureFlagsSettings.PageLayout = AdminSettingsLayout;

export default FeatureFlagsSettings;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
