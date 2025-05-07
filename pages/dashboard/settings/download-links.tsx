import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const DownloadLinkComponent = dynamic(
  () => import("../../../components/dashboard/DownloadLinks"),
  { ssr: false },
);

const DownloadLinks: FC<any> & PageLayout = () => <DownloadLinkComponent />;

DownloadLinks.PageLayout = SettingsLayout;

export default DownloadLinks;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
