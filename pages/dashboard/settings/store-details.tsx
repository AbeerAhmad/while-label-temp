import dynamic from "next/dynamic";
import type { FC } from "react";
import React from "react";

import SettingsLayout from "../../../components/layouts/SettingsLayout";
import { withSessionSsr } from "../../../lib/withSession";
import { PageLayout } from "../../../types";

const StoreDetailComponent = dynamic(
  () => import("../../../components/dashboard/settings/BusinessInformation"),
  { ssr: false },
);

const StoreDetails: FC<any> & PageLayout = () => {
  return (
    <div className="w-full bg-white">
      <div className="flex flex-col gap-0 md:gap-4 md:p-4">
        <div className="flex flex-col gap-4 py-4 pl-13 shadow-sm md:py-0 md:pl-0 md:shadow-none">
          <h3 className="text-xl font-medium ">Store Details</h3>
        </div>
        <StoreDetailComponent />
      </div>
    </div>
  );
};

StoreDetails.PageLayout = SettingsLayout;

export default StoreDetails;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
