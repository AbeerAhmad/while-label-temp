import type { FC } from "react";
import React, { useEffect, useState } from "react";
import { LoyaltyProgram } from "square";

import FeatureToggle from "@/components/FeatureToggle";
import { FEATURE_FLAGS } from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import InAppPointsMultiplier from "./inAppPointsMultiplier";
import IncentivesSettings from "./IncentivesSettings";
import LoyaltySettings from "./LoyaltySettings";
import ReferralSettings from "./referrals/ReferralSettings";
import RouletteSettings from "./RouletteSettings";
import StreakSettings from "./StreakSettings";

const RewardsSettings: FC = () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data: store } = useGetActiveStore();

  const [program, setProgram] = useState<LoyaltyProgram>();
  const [loading, setLoading] = useState(true);

  const skeleton = useSkeleton();
  const toast = useToast();

  useEffect(() => {
    void (async () => {
      try {
        setLoading(true);
        const { data } = await serverApi.get(
          `/stores/${String(storeId)}/loyalty`,
        );

        if (data?.loyalty_program) {
          setProgram(data?.loyalty_program as LoyaltyProgram);
        }
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="p-4">
      <div className="flex flex-col gap-3 pb-4">
        <span className="text-[1.25rem] font-bold">Rewards</span>
      </div>

      <FeatureToggle
        displayFeatureName="rewards"
        featureFlag={FEATURE_FLAGS["Loyalty"]}
        permissionKey="featureFlag:update"
      />

      {loading ? (
        <div className="flex flex-col gap-10">{skeleton.list()}</div>
      ) : (
        <div className="flex flex-col gap-6">
          <LoyaltySettings loyaltyProgram={program!} />
          <IncentivesSettings loyaltyProgram={program!} />
          {store?.features_flag?.referrals && <ReferralSettings />}
          <InAppPointsMultiplier />
          <RouletteSettings />
          <StreakSettings />
        </div>
      )}
    </div>
  );
};

export default RewardsSettings;
