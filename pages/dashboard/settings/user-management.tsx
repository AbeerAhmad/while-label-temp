import dynamic from "next/dynamic";
import React, { FC } from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const UserManagementComponent = dynamic(
  () => import("../../../components/dashboard/settings/UserManagement"),
  { ssr: false },
);

const UserManagement: FC<any> & PageLayout = () => {
  return <UserManagementComponent />;
};

UserManagement.PageLayout = SettingsLayout;

export default UserManagement;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
