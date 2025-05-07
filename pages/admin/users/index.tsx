import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminLayout from "../../../components/layouts/admin/AdminLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const UsersData = dynamic(
  () => import("../../../components/admin/users/Users"),
  {
    ssr: false,
  },
);

const Users: FC<any> & PageLayout = () => <UsersData />;

Users.PageLayout = AdminLayout;

export default Users;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
