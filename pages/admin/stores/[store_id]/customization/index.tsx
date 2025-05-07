import Link from "next/link";
import { useRouter } from "next/router";
import type { FC } from "react";
import React from "react";
import { MdKeyboardArrowRight } from "react-icons/md";

import AdminStoreSettingsLayout from "../../../../../components/layouts/admin/AdminStoreSettingsLayout";
import { withSessionSsr } from "../../../../../lib/withSession";
import { PageLayout } from "../../../../../types";
import { join } from "../../../../../utils";

const Customizations: FC & PageLayout = () => {
  const tabs = [
    {
      title: "General",
      subtext:
        "Upload your app logo, icon, splash screen logo, primary and splash screen color",
    },
    // { title: 'Button style', subtext: 'Set primary and splash screen colors for your app' },
    // { title: 'Fonts', subtext: 'Choose from a list of fonts that work for you' }
  ];

  const router = useRouter();

  return (
    <div>
      <header className={"pb-8"}>
        <div className="text-xl font-semibold">
          <span>Customization</span>
        </div>
      </header>
      <div>
        {tabs.map((tab, index) => (
          <Link
            href={`/admin/stores/${
              router.query.store_id as string
            }/customization/${join(tab.title)}`}
            key={index.toString()}
            className="flex cursor-pointer items-center justify-between py-2 text-gray-800 hover:bg-pd-gray-100"
          >
            <div className="flex flex-col gap-2">
              <span className="text-base font-semibold">{tab.title}</span>
              <span className="text-sm">{tab.subtext}</span>
            </div>

            <div>
              <MdKeyboardArrowRight size={13.2} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

Customizations.PageLayout = AdminStoreSettingsLayout;

export default Customizations;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
