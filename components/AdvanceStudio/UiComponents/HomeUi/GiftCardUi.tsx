import React from "react";

import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

export default function GiftCardUi() {
  const { theme } = useAdvanceLayout();
  return (
    <div>
      <div className="text-xl font-medium">
        {theme?.components?.giftcard?.title}
      </div>
      <div className="font-normal">
        {theme?.components?.giftcard.sub_heading}
      </div>
    </div>
  );
}
