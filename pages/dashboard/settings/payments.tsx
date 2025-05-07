import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const PaymentsComponent = dynamic(
  () => import("../../../components/dashboard/settings/payments/Payments"),
  { ssr: false },
);

const Payments: FC & PageLayout = () => <PaymentsComponent />;

Payments.PageLayout = SettingsLayout;

export default Payments;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
