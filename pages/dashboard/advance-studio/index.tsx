import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";
const AdvanceStudio = dynamic(
  () => import("../../../components/AdvanceStudio/AdvanceStudio"),
  { ssr: false },
);
const Studio: FC<any> & PageLayout = () => <AdvanceStudio />;
export default Studio;
export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
