import type { FC } from "react";
import React, { useState } from "react";

import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { PageLayout } from "@/types";

import Input from "../v2/Input";

const DownloadLinks: FC & PageLayout = () => {
  const { data: store } = useGetActiveStore();
  const [downloadLinks] = useState(store?.download_links ?? null);

  return (
    <div>
      <div className="bg-white py-3.5 pl-12 pr-2 shadow-sm md:bg-pd-gray-200 md:pl-0 md:pr-8 md:shadow-none">
        <h3 className="text-lg font-medium sm:text-xl sm:font-bold">
          Download Links
        </h3>
      </div>

      {downloadLinks ? (
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-sm">App store and play store download links.</p>
          </div>
          <Input
            isDisabled
            label="Apple App Store"
            placeholder={downloadLinks.ios ?? ""}
          />
          <Input
            isDisabled
            label="Google Play Store"
            placeholder={downloadLinks.android ?? ""}
          />
        </div>
      ) : (
        <div className="text-sm">
          <span>Your download links are not available at the moment.</span>
        </div>
      )}
    </div>
  );
};

export default DownloadLinks;
