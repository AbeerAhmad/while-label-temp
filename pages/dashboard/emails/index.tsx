import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const EmailsComponent = dynamic(
  () => import("../../../components/dashboard/Emails/Emails"),
  { ssr: false },
);

const Emails: FC & PageLayout = () => {
  return <EmailsComponent />;
};

Emails.PageLayout = DashboardLayout;

export default Emails;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
