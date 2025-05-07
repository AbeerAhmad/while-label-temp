import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const DownloadLinksComponent = dynamic(
  () => import("../../../../components/admin/DownloadLinks"),
  { ssr: false },
);

const DownloadLinks: FC<any> & PageLayout = () => (
  <DownloadLinksComponent isAdmin />
);

DownloadLinks.PageLayout = AdminSettingsLayout;

export default DownloadLinks;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
