import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const SyncPosComponent = dynamic(
  () => import("../../../components/dashboard/settings/SyncPos"),
  { ssr: false },
);

const SyncPos: FC<any> & PageLayout = () => {
  return <SyncPosComponent />;
};

SyncPos.PageLayout = SettingsLayout;

export default SyncPos;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
