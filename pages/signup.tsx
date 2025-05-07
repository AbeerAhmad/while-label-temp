import type { FunctionComponent } from "react";
import React from "react";

import SignupComponent from "../components/Signup";
import sessionConfig from "../config/session";
import { withSessionSsr } from "../lib/withSession";

const Signup: FunctionComponent = () => <SignupComponent />;

export default Signup;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];
  if (isLoggedIn) {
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
