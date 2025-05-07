import React, { FC } from "react";

import { FEATURE_FLAGS } from "@/config/constants";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { UserPermissionNameType } from "@/types";

import FeatureAccordion from "./FeatureAccordion";

type FeatureData = {
  key: string;
  label: string;
  permissionKey: UserPermissionNameType;
};

const AppFeatures: FC = () => {
  const { data: store } = useGetActiveStore();

  const userAuthFeatures: FeatureData[] = [
    {
      key: FEATURE_FLAGS["Social authentication"],
      label: "Allow Social login.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Google Login"],
      label: "Allow Google login.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Require email on authentication"],
      label: "Require email on authentication",
      permissionKey: "featureFlag:update",
    },
  ];

  const orderPreferenceFeatures: FeatureData[] = [
    {
      key: FEATURE_FLAGS["Product reminder"],
      label: "Enable product reminder notifications.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Order note"],
      label: "Allow order notes.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Bad Review Alert"],
      label: "Allow bad review alert.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Show item tags"],
      label: "Show item tags.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Apply Square Discounts"],
      label: "Apply Square discounts.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Hide tax on checkout"],
      label: "Hide tax on checkout",
      permissionKey: "featureFlag:update",
    },
  ];

  const customizationPreferenceFeatures: FeatureData[] = [
    {
      key: FEATURE_FLAGS.Onboarding,
      label: "Onboarding screens.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Show birthday (Input Text)"],
      label: "Allow birthday input by customer.",
      permissionKey: "featureFlag:update",
    },
    {
      key: FEATURE_FLAGS["Customer support emailing"],
      label: "Allow customer support emailing.",
      permissionKey: "featureFlag:update",
    },
  ];

  const getInitialFlags = (features: FeatureData[]) => {
    const initialFlags: { [key: string]: boolean } = {};
    features.forEach((feature) => {
      initialFlags[feature.key] = store?.features_flag?.[feature.key] || false;
    });
    return initialFlags;
  };

  return (
    <div className="bg-white pb-4 md:p-4">
      <div className="flex flex-row items-center py-4 pl-13 shadow-sm  md:pl-0 md:pt-0 md:shadow-none">
        <h3 className="text-base font-medium sm:text-lg ">App Features</h3>
      </div>
      <div className="flex flex-col gap-4">
        <FeatureAccordion
          title="User Authentication Preference"
          features={userAuthFeatures}
          initialFlags={getInitialFlags(userAuthFeatures)}
        />
        <FeatureAccordion
          title="Order Preference"
          features={orderPreferenceFeatures}
          initialFlags={getInitialFlags(orderPreferenceFeatures)}
        />
        <FeatureAccordion
          title="Customization Preference"
          features={customizationPreferenceFeatures}
          initialFlags={getInitialFlags(customizationPreferenceFeatures)}
        />
      </div>
    </div>
  );
};

export default AppFeatures;
