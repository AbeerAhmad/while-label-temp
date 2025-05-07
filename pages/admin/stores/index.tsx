import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminLayout from "../../../components/layouts/admin/AdminLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const StoresData = dynamic(() => import("../../../components/admin/Stores"), {
  ssr: false,
});

const Stores: FC<any> & PageLayout = () => <StoresData />;

Stores.PageLayout = AdminLayout;

export default Stores;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
