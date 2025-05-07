import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const BannersComponent = dynamic(
  () => import("../../components/dashboard/banners/Banners"),
  { ssr: false },
);

const BannerAnnouncements: FC & PageLayout = () => <BannersComponent />;

BannerAnnouncements.PageLayout = DashboardLayout;

export default BannerAnnouncements;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
