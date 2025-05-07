import { useSearchParams } from "next/navigation";
import type { FC } from "react";
import React, { useEffect } from "react";

import { ADVANCE_LAYOUT_THEME, defaultLanguage } from "@/config/constants";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

import AppTemplates from "./AppTemplates";
import PaymentBanner from "./PaymentBanner";

const AppCustomization: FC = () => {
  const { data: store } = useGetActiveStore();

  const searchParams = useSearchParams();
  const isPaymentCallback = searchParams.get("payment");

  const { initialaizeTheme } = useAdvanceLayout();

  useEffect(() => {
    if (store) {
      initialaizeTheme(
        store?.theme ?? ADVANCE_LAYOUT_THEME,
        {
          logo_url: store?.logo_url ?? "",
          primary_color: store?.primary_color ?? "",
        },
        store?.language ?? defaultLanguage,
      );
    }
  }, [store]);

  return (
    <div className="flex flex-col gap-4 p-4">
      {isPaymentCallback && (
        <PaymentBanner isPaymentCallback={isPaymentCallback} />
      )}
      <div className="size-full">
        <div className="mb-2 flex items-center justify-between md:h-10 md:bg-transparent">
          <h3 className="text-lg font-medium md:text-xl">App customization</h3>
        </div>
        <AppTemplates />
      </div>
    </div>
  );
};

export default AppCustomization;
