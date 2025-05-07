import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const GiftCardImagesComponent = dynamic(
  () => import("../../../components/dashboard/giftCards/GifCardImagesSettings"),
  { ssr: false },
);

const GiftCardImages: FC<any> & PageLayout = () => <GiftCardImagesComponent />;

GiftCardImages.PageLayout = DashboardLayout;

export default GiftCardImages;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
