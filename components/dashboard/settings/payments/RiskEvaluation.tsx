import React, { FC, useEffect, useState } from "react";

import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import { RiskEvaluationType } from "@/types/Store";

type Props = {
  triggerSubmit: boolean;
  riskEvaluation: RiskEvaluationType;
  setRiskEvaluation: React.Dispatch<
    React.SetStateAction<RiskEvaluationType | undefined>
  >;
};

const RiskEvaluation: FC<Props> = ({ riskEvaluation, setRiskEvaluation }) => {
  const [selectedRiskEvaluation, setSelectedRiskEvaluation] =
    useState<RiskEvaluationType>(["HIGH"]);

  useEffect(() => {
    if (riskEvaluation) {
      setSelectedRiskEvaluation(riskEvaluation);
    }
  }, [riskEvaluation]);

  return (
    <div className="rounded-lg border px-5 pt-5">
      <h1 className="text-lg font-medium">Risk evaluation</h1>

      <div className="pt-5">
        <h1 className="text-sm font-medium">Block transactions</h1>
        <div className="pb-6 pt-3">
          <RadioGroup
            value={selectedRiskEvaluation.join(",")}
            onValueChange={(value) => {
              setSelectedRiskEvaluation(value.split(",") as RiskEvaluationType);
              setRiskEvaluation(value.split(",") as RiskEvaluationType);
            }}
            // isDisabled={!updateDeliveryFeePermission}
          >
            <div className="flex flex-col items-start justify-between gap-5 lg:flex-row">
              <Radio
                value="HIGH"
                wrapperClass="mt-[0.1rem]"
                labelClass="font-normal text-sm"
                description="All transactions with high risk status will be blocked"
              >
                High risk only (Recommended)
              </Radio>
              <Radio
                value="HIGH,MODERATE"
                wrapperClass="mt-[0.1rem]"
                labelClass="font-normal text-sm"
                description="All transactions with both moderate and high risk status will be blocked"
              >
                Moderate & High risk
              </Radio>
            </div>
          </RadioGroup>
        </div>
      </div>
    </div>
  );
};

export default RiskEvaluation;
