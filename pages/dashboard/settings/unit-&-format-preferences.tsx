import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const UnitAndFormatPreferencesComponent = dynamic(
  () =>
    import("../../../components/dashboard/settings/UnitAndFormatPreferences"),
  { ssr: false },
);

const UnitAndFormatPreferences: FC & PageLayout = () => (
  <UnitAndFormatPreferencesComponent />
);

UnitAndFormatPreferences.PageLayout = SettingsLayout;

export default UnitAndFormatPreferences;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
