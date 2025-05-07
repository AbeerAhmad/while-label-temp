import { useRouter } from "next/router";
import React, { FC } from "react";
import { GrClose } from "react-icons/gr";

import SelectStoreComponent from "../../components/dashboard/SelectStore";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import sessionConfig from "../../config/session";
import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";

const SelectStore: FC & PageLayout = () => {
  const router = useRouter();
  return (
    <div>
      <div className="mb-6 flex items-center">
        <div className="flex items-center gap-9">
          <button onClick={router.back}>
            <GrClose />
          </button>

          <div className="flex gap-2">
            <h2 className="text-2xl font-semibold text-pd-gray-700">
              Switch store
            </h2>
          </div>
        </div>
      </div>
      <SelectStoreComponent />
    </div>
  );
};

SelectStore.PageLayout = DashboardLayout;

export default SelectStore;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];
  const isAdmin = req.session[sessionConfig.isAdmin];
  if (!isLoggedIn) {
    return {
      redirect: {
        destination: "/signin",
        permanent: false,
      },
    };
  }

  if (!isAdmin) {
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
