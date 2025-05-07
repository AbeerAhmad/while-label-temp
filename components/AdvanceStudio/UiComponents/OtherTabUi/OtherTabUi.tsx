import React from "react";

import { SidebarTab } from "../../../../types/AdvanceStudioTypes";
import FloatingButtonUi from "./FloatingButtonUi";
import FulfillmentUi from "./FulfillmentUi";
import LoaderUi from "./LoaderUi";
interface Props {
  currentTab: SidebarTab;
}
export default function OtherTabUi({ currentTab }: Props) {
  return (
    <div className="relative flex flex-col items-center justify-center">
      {currentTab === "FLOATING_BUTTON" && <FloatingButtonUi />}
      {currentTab === "LOADER" && <LoaderUi />}
      {currentTab === "FULFILLMENT_INSTRUCTION" && <FulfillmentUi />}
    </div>
  );
}
