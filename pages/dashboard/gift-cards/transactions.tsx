import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const GiftCardImagesComponent = dynamic(
  () => import("../../../components/dashboard/giftCards/GiftCardTransactions"),
  { ssr: false },
);

const GiftTransactions: FC<any> & PageLayout = () => (
  <GiftCardImagesComponent />
);

GiftTransactions.PageLayout = DashboardLayout;

export default GiftTransactions;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
