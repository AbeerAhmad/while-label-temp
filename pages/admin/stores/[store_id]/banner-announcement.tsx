import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const BannerAnnouncementComponent = dynamic(
  () => import("../../../../components/admin/NotificationBanner"),
  { ssr: false },
);

const BannerAnnouncement: FC<any> & PageLayout = () => (
  <BannerAnnouncementComponent />
);

BannerAnnouncement.PageLayout = AdminSettingsLayout;

export default BannerAnnouncement;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
