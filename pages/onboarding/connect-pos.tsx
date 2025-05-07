import type { FunctionComponent } from "react";
import React from "react";

import ConnectPosComponent from "@/components/ConnectPos";
import sessionConfig from "@/config/session";
import { withSessionSsr } from "@/lib/withSession";

const ConnectPos: FunctionComponent = () => <ConnectPosComponent />;

export default ConnectPos;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const storeHasAccess = req.session[sessionConfig.storeHasAccess];
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];

  if (!isLoggedIn) {
    return {
      redirect: {
        destination: "/signin",
        permanent: false,
      },
    };
  }
  if (storeHasAccess) {
    return {
      redirect: {
        destination: "/dashboard",
        permanent: false,
      },
    };
  }
  return {
    props: {},
  };
});
