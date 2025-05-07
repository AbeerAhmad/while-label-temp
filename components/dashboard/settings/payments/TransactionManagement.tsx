import React, { useEffect, useState } from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Spinner from "@/components/v2/Spinner";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { PurchaseLimits, RiskEvaluationType } from "@/types/Store";
import { getFromLocalStorage } from "@/utils";

import GiftCardPurchaseLimitSettings from "./GiftCardPurchaseLimit";
import RiskEvaluation from "./RiskEvaluation";
import StoreCreditPurchaseLimitSettings from "./StoreCreditPurchaseLimit";

export const PurchaseLimitIntervals = [24, 48, 72].map((interval) => ({
  key: `${interval}`,
  value: `${interval}`,
  label: `${interval} hours`,
}));

const TransactionManagement = () => {
  const user = getFromLocalStorage<User>(sessionConfig?.user);
  const { data: store, isLoading } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const toast = useToast();

  const [submitParams, setSubmitParams] = useState({
    triggerSubmit: false,
    isStoreCreditSettingsError: true,
    isGiftCardSettingsError: true,
  });
  const [riskEvaluation, setRiskEvaluation] = useState<RiskEvaluationType>();

  const [giftCardPurchaseLimit, setGiftCardPurchaseLimit] =
    useState<PurchaseLimits>();
  const [storeCreditPurchaseLimit, setStoreCreditPurchaseLimit] =
    useState<PurchaseLimits>();

  const { hasPermission } = usePermissions(user);

  const updateFraudulentTransactionsPermissions = hasPermission(
    "fraudulentTransactions:update",
  );

  const update = () => {
    updateStore.mutate(
      {
        ...(storeCreditPurchaseLimit && {
          store_credit_purchase_limit: {
            ...storeCreditPurchaseLimit,
            amount_limit_in_cents:
              +storeCreditPurchaseLimit?.amount_limit_in_cents,
          },
        }),
        ...(giftCardPurchaseLimit && {
          gift_card_purchase_limit: {
            ...giftCardPurchaseLimit,
            amount_limit_in_cents:
              +giftCardPurchaseLimit?.amount_limit_in_cents,
          },
        }),
        risk_evaluation: riskEvaluation,
      },
      {
        onSuccess: () => {
          toast.success("Settings updated successfully");
        },
        onError: () => {
          toast.error("An error occurred updating purchase limit settings.");
        },
      },
    );
  };

  useEffect(() => {
    if (submitParams.triggerSubmit) {
      if (
        !submitParams.isGiftCardSettingsError &&
        !submitParams.isStoreCreditSettingsError
      ) {
        update();
      }
      setSubmitParams({
        isGiftCardSettingsError: true,
        isStoreCreditSettingsError: true,
        triggerSubmit: false,
      });
    }
  }, [submitParams]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {store?.active && (
        <div>
          <div className="flex w-full flex-col gap-4 md:pt-2">
            <div className="border-1 md:rounded-xl">
              <Accordion
                contentClass="border-t border-pd-gray-300 !p-0 "
                className="!rounded-none !border-none !bg-white !p-0 md:!rounded-xl"
                title={<div className="">Transaction management</div>}
              >
                <div className="px-4 py-2">
                  <h4 className="py-3 text-sm">
                    Take control of how you manage fraudulent transactions.
                  </h4>

                  <div className="flex flex-col gap-4">
                    <RiskEvaluation
                      riskEvaluation={store.risk_evaluation}
                      triggerSubmit={submitParams.triggerSubmit}
                      setRiskEvaluation={setRiskEvaluation}
                    />
                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                      <GiftCardPurchaseLimitSettings
                        giftCardPurchaseLimit={store.gift_card_purchase_limit}
                        triggerSubmit={submitParams.triggerSubmit}
                        setSubmitParams={setSubmitParams}
                        setGiftCardPurchaseLimit={setGiftCardPurchaseLimit}
                      />
                      <StoreCreditPurchaseLimitSettings
                        storeCreditPurchaseLimit={
                          store.store_credit_purchase_limit
                        }
                        triggerSubmit={submitParams.triggerSubmit}
                        setSubmitParams={setSubmitParams}
                        setStoreCreditPurchaseLimit={
                          setStoreCreditPurchaseLimit
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-5 flex w-full justify-end border-t p-5">
                  <Button
                    isDisabled={
                      !updateFraudulentTransactionsPermissions ||
                      updateStore.isPending
                    }
                    isLoading={updateStore.isPending}
                    onClick={() => {
                      setSubmitParams({
                        ...submitParams,
                        triggerSubmit: true,
                      });
                    }}
                    size="md"
                  >
                    Save
                  </Button>
                </div>
              </Accordion>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionManagement;
