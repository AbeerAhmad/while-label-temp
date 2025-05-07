import type { FunctionComponent } from "react";
import React from "react";

import SignupComponent from "../components/Signup";

const FreeDemo: FunctionComponent = () => <SignupComponent freeDemo />;

export default FreeDemo;

export const getServerSideProps = () => {
  return {
    props: {},
  };
};
