import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const StoreCreditImagesComponent = dynamic(
  () =>
    import("../../../components/dashboard/storeCredit/StoreCreditTransactions"),
  { ssr: false },
);

const StoreCreditTransactions: FC<any> & PageLayout = () => (
  <StoreCreditImagesComponent />
);

StoreCreditTransactions.PageLayout = DashboardLayout;

export default StoreCreditTransactions;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
