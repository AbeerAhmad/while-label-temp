import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "@/components/layouts/DashboardLayout";
import { withSessionSsr } from "@/lib/withSession";
import { PageLayout } from "@/types";

const SmsComponent = dynamic(
  () => import("../../../components/dashboard/sms/Sms"),
  { ssr: false },
);

const Sms: FC & PageLayout = () => {
  return <SmsComponent />;
};

Sms.PageLayout = DashboardLayout;

export default Sms;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
