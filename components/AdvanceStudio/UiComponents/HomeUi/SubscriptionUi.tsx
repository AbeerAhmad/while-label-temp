import { Button } from "@nextui-org/react";
import React from "react";

import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

export default function SubscriptionUi() {
  const { theme, appInfo } = useAdvanceLayout();

  return (
    <div>
      <Button
        style={{
          backgroundColor: String(appInfo?.primary_color),
        }}
        className="w-full rounded-[1.17rem] text-white"
      >
        {theme?.components?.subscription?.label_text}
      </Button>
    </div>
  );
}
