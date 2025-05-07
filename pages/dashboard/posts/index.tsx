import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import DashboardLayout from "../../../components/layouts/DashboardLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const PostComponent = dynamic(
  () => import("../../../components/dashboard/posts/index"),
  { ssr: false },
);

const Home: FC & PageLayout = () => <PostComponent />;

Home.PageLayout = DashboardLayout;

export default Home;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
