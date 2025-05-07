import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const GoogleReviewComponent = dynamic(
  () => import("../../../components/dashboard/settings/GoogleReview"),
  { ssr: false },
);

const GoogleReview: FC & PageLayout = () => <GoogleReviewComponent />;

GoogleReview.PageLayout = SettingsLayout;

export default GoogleReview;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
