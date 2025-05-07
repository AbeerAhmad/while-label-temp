import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const SMSComponent = dynamic(() => import("../../../../components/admin/SMS"), {
  ssr: false,
});

const SMS: FC<any> & PageLayout = () => <SMSComponent />;

SMS.PageLayout = AdminSettingsLayout;

export default SMS;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
