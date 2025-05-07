import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const CreditCardImagesComponent = dynamic(
  () =>
    import(
      "../../../components/dashboard/storeCredit/CreditCardImagesSettings"
    ),
  { ssr: false },
);

const CreditCardImages: FC<any> & PageLayout = () => (
  <DashboardLayout bgWhite>
    <CreditCardImagesComponent />
  </DashboardLayout>
);

export default CreditCardImages;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
