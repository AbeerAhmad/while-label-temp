import { Divider } from "@nextui-org/react";
import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DeployApp from "@/components/admin/DeployApp";

import AdminSettingsLayout from "../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../lib/withSession";
import { PageLayout } from "../../../../types";

const MinAppVersionComponent = dynamic(
  () => import("../../../../components/admin/MinAppVersion"),
  { ssr: false },
);

const AppVersion: FC<any> & PageLayout = () => (
  <div className="flex flex-col gap-5">
    <MinAppVersionComponent />
    <Divider />
    <DeployApp />
  </div>
);

AppVersion.PageLayout = AdminSettingsLayout;

export default AppVersion;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
