import dynamic from "next/dynamic";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import sessionConfig from "../../../config/session";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const SecurityAndPermissionComponent = dynamic(
  () =>
    import(
      "../../../components/dashboard/settings/securityAndPermission/Security&Permission"
    ),
);

const SecurityAndPermission: PageLayout = () => (
  <div className="w-full bg-white md:p-4">
    <div className="flex flex-col gap-4 bg-white px-2 py-4 pl-13 shadow-sm  md:px-0 md:pt-0 md:shadow-none">
      <h3 className="text-xl font-medium">Security & Permission</h3>
    </div>
    <SecurityAndPermissionComponent />
  </div>
);

SecurityAndPermission.PageLayout = SettingsLayout;

export default SecurityAndPermission;

export const getServerSideProps = withSessionSsr(async ({ req }) => {
  delete req.session[sessionConfig.refreshPermission];
  await req.session.save();
  return {
    props: {},
  };
});
