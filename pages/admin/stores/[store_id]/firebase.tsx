import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const Firebase = dynamic(
  () => import("../../../../components/admin/Firebase"),
  { ssr: false },
);

const FirebaseSetting: FC<any> & PageLayout = () => <Firebase />;

FirebaseSetting.PageLayout = AdminSettingsLayout;

export default FirebaseSetting;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
