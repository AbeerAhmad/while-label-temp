import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import AdminLayout from "@/components/layouts/admin/AdminLayout";
import { withSessionSsr } from "@/lib/withSession";
import { PageLayout } from "@/types";

const GiftCardsComponent = dynamic(
  () => import("../../../components/admin/GiftCards"),
  {
    ssr: false,
  },
);

const GiftCards: FC & PageLayout = () => <GiftCardsComponent />;

GiftCards.PageLayout = AdminLayout;

export default GiftCards;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
