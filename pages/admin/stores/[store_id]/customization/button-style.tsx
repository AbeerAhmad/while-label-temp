import React, { FC } from "react";

import AdminStoreSettingsLayout from "../../../../../components/layouts/admin/AdminStoreSettingsLayout";
import CustomizationLayout from "../../../../../components/layouts/CustomizationLayout";
import { PageLayout } from "../../../../../types";

const ButtonStyle: FC & PageLayout = () => {
  return <CustomizationLayout heading="Buttons style"></CustomizationLayout>;
};

ButtonStyle.PageLayout = AdminStoreSettingsLayout;

export default ButtonStyle;
