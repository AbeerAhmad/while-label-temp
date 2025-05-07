import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const AppFeaturesComponent = dynamic(
  () =>
    import("../../../components/dashboard/settings/appFeatures/AppFeatures"),
  { ssr: false },
);

const AppFeatures: FC & PageLayout = () => <AppFeaturesComponent />;

AppFeatures.PageLayout = SettingsLayout;

export default AppFeatures;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
