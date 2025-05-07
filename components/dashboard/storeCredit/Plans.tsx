import type { FC } from "react";
import React, { useState } from "react";

import CreatePlanForm from "@/components/forms/CreatePlanForm";
import Table from "@/components/v2/Table";
import { DISCOUNT_TYPE } from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useDeleteStoreCreditPlan,
  useUpdateStoreCreditPlan,
} from "@/hooks/mutations/storeCredit/useStoreCreditMutation";
import { useGetAllStoreCreditPlans } from "@/hooks/queries/storeCredit/useStoreCreditQuery";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { Plan } from "@/types/Plan";
import { centsToDollars, getErrorMessage, getFromLocalStorage } from "@/utils";

import Accordion from "../../v2/Accordion";
import Button from "../../v2/Button";
import ConfirmationModal from "../../v2/ConfirmationModal";
import Switch from "../../v2/Switch";

interface DataType extends Plan {
  amount_payable: string;
  action?: () => void;
}

const Plans: FC = () => {
  const [isEdit, setIsEdit] = useState<boolean>(false);

  const user = getFromLocalStorage<User>(sessionConfig.user);

  const createPlanModalController = useModal<{ plan?: Plan }>();
  const deletePlanModalController = useModal<{ plan_id: string }>();
  const promotePlanModalController = useModal<{ plan?: Plan }>();
  const createPlanSuccessModal = useModal();
  const updatePlanSuccessModal = useModal();
  const toast = useToast();
  const { hasPermission } = usePermissions(user);
  const skeleton = useSkeleton();

  const {
    data: plans,
    isPlaceholderData,
    isLoading,
    isError,
    error,
  } = useGetAllStoreCreditPlans();
  const deletePlan = useDeleteStoreCreditPlan();
  const updatePlan = useUpdateStoreCreditPlan();

  const createStoreCreditPermissions = hasPermission("storeCredit:create");
  const updateStoreCreditPermissions = hasPermission("storeCredit:update");

  const tableHead: { name: keyof DataType; displayName: string }[] = [
    { name: "name", displayName: "Name" },
    { name: "price", displayName: "Credit" },
    { name: "discount_amount", displayName: "Discount" },
    { name: "amount_payable", displayName: "Amount Payable" },
    { name: "promoted", displayName: "Promoted" },
    { name: "action", displayName: "" },
  ];

  const callback = () => {
    createPlanModalController.closeModal();
  };

  const handleDeletePlan = () => {
    if (!updateStoreCreditPermissions) {
      toast.error(`Insufficient permission to delete a store credit`);
      return;
    }
    deletePlan.mutate(deletePlanModalController.modalData?.plan_id, {
      onSettled: () => {
        deletePlanModalController.closeModal();
      },
    });
  };

  const promotePlan = (plan: any) => {
    if (!updateStoreCreditPermissions) {
      toast.error(`Insufficient permission to promote a store credit`);
      return;
    }
    updatePlan.mutate(
      { plan_id: plan?.plan_id, promoted: !plan?.promoted },
      {
        onSuccess: () => {
          promotePlanModalController.openModal();
        },
      },
    );
  };

  const transformedPlansData = (plans ?? [])?.map((plan) => {
    return {
      ...plan,
      name: plan.name,
      price: `$${plan.price / 100}`,
      discount_amount: (() => {
        if (!plan.discount_amount) {
          return "-";
        }
        const isPercent: boolean =
          plan.discount_type === DISCOUNT_TYPE.PERCENTAGE;
        return isPercent
          ? `${plan?.discount_amount}%`
          : centsToDollars(plan?.discount_amount);
      })(),
      amount_payable: (() => {
        const isPercent = plan.discount_type === DISCOUNT_TYPE.PERCENTAGE;
        const price = plan.price / 100;
        const discountAmount = (plan?.discount_amount as number) / 100;
        const percent = price - discountAmount * price;
        const amount = price - discountAmount;

        return `$${isPercent ? percent : amount}`;
      })(),
      discount_amount_display: (() => {
        if (!plan.discount_amount) {
          return "-";
        }
        const isPercent: boolean =
          plan.discount_type === DISCOUNT_TYPE.PERCENTAGE;
        return isPercent
          ? `${plan?.discount_amount}`
          : `${plan?.discount_amount / 100}`;
      })(),
      promoted: (
        <Switch
          isSelected={plan?.promoted as boolean}
          defaultSelected={plan?.promoted as boolean}
          isDisabled={!updateStoreCreditPermissions}
          onClick={() => promotePlan(plan)}
        />
      ),
      key: plan.plan_id,
    };
  });

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="w-full">
      <div className=" bg-white sm:p-0">
        <Accordion
          textValue="Plans"
          title={
            <div className="flex w-full flex-col  items-start justify-start gap-2 md:flex-row md:items-center md:justify-between md:gap-0">
              <h1 className="text-lg font-medium">Plans</h1>
              <Button
                className="rounded-md"
                isDisabled={!createStoreCreditPermissions}
                onClick={() => {
                  createPlanModalController.openModal();
                }}
                data-cy={"create_store_credit_plan"}
              >
                Create a Plan
              </Button>
            </div>
          }
        >
          <div className="flex flex-1 shrink flex-col gap-4">
            <h1 className="py-2 text-base font-light">
              Create notification templates designed for scheduled dispatch to
              your customers
            </h1>
          </div>
          {isLoading ? (
            skeleton.list()
          ) : (
            <Table
              baseClass="rounded-sm !p-0"
              columns={tableHead.map((heading) => {
                return {
                  key: heading.name,
                  label: heading.displayName,
                };
              })}
              rows={transformedPlansData}
              handleEditAction={(data) => {
                setIsEdit(true);
                createPlanModalController.openModal({ plan: data });
              }}
              isLoading={isPlaceholderData}
              isActionDisabled={!updateStoreCreditPermissions}
              handleDeleteAction={(data) =>
                deletePlanModalController.openModal({
                  plan_id: String(data.plan_id),
                })
              }
              editButtonCyKey={"edit_store_credit_plan_button"}
              deleteButtonCyKey={"delete_store_credit_plan_button"}
            />
          )}
        </Accordion>
      </div>

      <CreatePlanForm
        title={isEdit ? "Edit Plan" : "Create Plan"}
        controller={createPlanModalController}
        callback={callback}
        plan={
          isEdit
            ? (createPlanModalController.modalData?.plan as Plan)
            : undefined
        }
        isEdit={isEdit}
        setIsEdit={setIsEdit}
        isDisabled={
          isEdit ? !updateStoreCreditPermissions : !createStoreCreditPermissions
        }
        createPlanSuccessModal={createPlanSuccessModal}
        updatePlanSuccessModal={updatePlanSuccessModal}
      />

      <ConfirmationModal
        title="Delete Plan"
        successButtonLoader={deletePlan.isPending}
        isOpen={deletePlanModalController.isOpen}
        onClose={deletePlanModalController.closeModal}
        onOpenChange={deletePlanModalController.onOpenChange}
        handleSubmit={handleDeletePlan}
        confirmButtonCyLabel={"confirm_delete_store_credit_plan"}
      >
        <h1>Are you sure you want to delete this plan?</h1>
      </ConfirmationModal>
    </div>
  );
};

export default Plans;
