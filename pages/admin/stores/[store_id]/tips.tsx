import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminStoreSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const TipsSettings = dynamic(
  () => import("../../../../components/admin/TipSettings"),
  { ssr: false },
);

const Tips: FC<any> & PageLayout = () => {
  return <TipsSettings />;
};

Tips.PageLayout = AdminStoreSettingsLayout;

export default Tips;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
