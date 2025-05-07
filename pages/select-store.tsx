import dynamic from "next/dynamic";
import React, { FC } from "react";

import sessionConfig from "../config/session";
import { withSessionSsr } from "../lib/withSession";

const SelectStoreComponent = dynamic(
  () => import("../components/dashboard/SelectStore"),
  { ssr: false },
);

const SelectStore: FC = () => <SelectStoreComponent />;

export default SelectStore;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];
  if (!isLoggedIn) {
    return {
      redirect: {
        destination: "/signin",
        permanent: false,
      },
    };
  }
  return {
    props: {},
  };
});
