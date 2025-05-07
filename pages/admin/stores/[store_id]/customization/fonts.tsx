import React, { FC } from "react";

import AdminStoreSettingsLayout from "../../../../../components/layouts/admin/AdminStoreSettingsLayout";
import CustomizationLayout from "../../../../../components/layouts/CustomizationLayout";
import { PageLayout } from "../../../../../types";

const Fonts: FC & PageLayout = () => {
  return <CustomizationLayout heading="Fonts"></CustomizationLayout>;
};

Fonts.PageLayout = AdminStoreSettingsLayout;

export default Fonts;
