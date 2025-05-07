import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const FeesAndTipsComponent = dynamic(
  () => import("../../../components/dashboard/settings/Fees&Tips"),
  { ssr: false },
);

const FeesAndTips: FC & PageLayout = () => <FeesAndTipsComponent />;

FeesAndTips.PageLayout = SettingsLayout;

export default FeesAndTips;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
