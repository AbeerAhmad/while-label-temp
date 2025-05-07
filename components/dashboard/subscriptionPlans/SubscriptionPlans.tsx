import { DropdownItem, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import React, { FC, ReactNode, useEffect, useMemo, useState } from "react";
import { BiInfoCircle } from "react-icons/bi";

import FeatureToggle from "@/components/FeatureToggle";
import CreateSubscriptionPlanForm from "@/components/forms/CreateSubscriptionPlan";
import PageHeader from "@/components/PageHeader";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Button from "@/components/v2/Button";
import Card from "@/components/v2/Card";
import Chip from "@/components/v2/Chip";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Dropdown from "@/components/v2/Dropdown";
import FilterableSelect from "@/components/v2/FilterableSelect";
import Switch from "@/components/v2/Switch";
import Table from "@/components/v2/Table";
import { FEATURE_FLAGS, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useDeleteSubscriptionPlan,
  useUpdateSubscriptionPlan,
} from "@/hooks/mutations/subscriptionPlans/useSubscriptionPlansMutation";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useGetAllSubscriptionPlans } from "@/hooks/queries/subscriptionPlans/useSubscriptionPlansQuery";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { SubscriptionPlan } from "@/types/SubscriptionPlan";
import { centsToDollars, getErrorMessage, getFromLocalStorage } from "@/utils";

const SUBSCRIPTIONS_PERMISSIONS = [
  "SUBSCRIPTIONS_READ",
  "SUBSCRIPTIONS_WRITE",
  "INVOICES_WRITE",
  "INVOICES_READ",
  "ITEMS_WRITE",
];

type SubscriptionPlanTableType = {
  key: string;
  plan: string;
  frequency: ReactNode;
  price: string;
  no_of_items: string;
  promote: ReactNode;
  status: ReactNode;
  menu: ReactNode;
};
const SubscriptionTableColumns = [
  {
    key: "plan",
    label: "Plan",
  },
  {
    key: "frequency",
    label: "Frequency",
  },
  {
    key: "price",
    label: "Price",
  },
  {
    key: "no_of_items",
    label: "No. of Items",
  },
  {
    key: "promote",
    label: "Promote",
  },
  {
    key: "status",
    label: "Status",
  },
  {
    key: "menu",
    label: "",
  },
];

const StatusSelectFilterData = [
  {
    key: "all_status",
    label: "All status",
    value: "All status",
  },
  {
    key: "active",
    label: "Active",
    value: "Active",
  },
  {
    key: "deactivated",
    label: <p className="text-[#D72C0D]">Deactivated</p>,
    value: "Deactivated",
  },
];

const SubscriptionPlans: FC = () => {
  const queryClient = useQueryClient();
  const createSubscriptionPlanModalController = useModal<{
    subscription_plan?: SubscriptionPlan;
    isEditing: boolean;
  }>();

  const updateStatusModalController = useModal<{
    subscription_plan?: SubscriptionPlan;
    actionText: string;
    payload: { [key: string]: any };
  }>();

  const deleteSubscriptionPlanController = useModal<{
    subscription_plan: SubscriptionPlan;
  }>();

  const skeleton = useSkeleton();

  const { data: store } = useGetActiveStore();
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all_status");
  const { data, isLoading, isError, error, isPlaceholderData, isFetching } =
    useGetAllSubscriptionPlans(page, statusFilter);

  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [subscriptionPlansTableData, setSubscriptionPlansTableData] =
    useState<SubscriptionPlanTableType[]>();

  const updateSubscriptionPlan = useUpdateSubscriptionPlan();
  const deleteSubscriptionPlan = useDeleteSubscriptionPlan();

  const toast = useToast();
  const { hasPermission, canUserMutate } = usePermissions(user);

  const createSubscriptionPlansPermissions = hasPermission(
    "subscriptionPlans:create",
  );
  const updateSubscriptionPlansPermissions = hasPermission(
    "subscriptionPlans:update",
  );

  const updateSubscriptionPlanStatus = () => {
    if (!updateSubscriptionPlansPermissions) {
      toast.error(`Insufficient permission to update subscription plans`);
      return;
    }
    if (!updateStatusModalController.modalData?.payload) {
      return;
    }
    const subscriptionPlan =
      updateStatusModalController.modalData.subscription_plan;
    if (!subscriptionPlan) {
      return;
    }

    if (
      !canUserMutate(
        subscriptionPlan.available_at_location_ids ?? [],
        subscriptionPlan.available_at_all_locations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }

    updateSubscriptionPlan.mutate(
      {
        subscription_plan_id: updateStatusModalController.modalData
          .subscription_plan?.subscription_plan_id as string,
        ...updateStatusModalController.modalData?.payload,
      },
      {
        onSuccess: () => {
          toast.success("Subscription plan updated");
          updateStatusModalController.closeModal();
        },
      },
    );
  };

  const deleteSubscriptionPlanHandler = () => {
    if (!updateSubscriptionPlansPermissions) {
      toast.error(`Insufficient permission to delete subscription plans`);
      return;
    }
    const subscriptionPlan =
      deleteSubscriptionPlanController.modalData?.subscription_plan;

    if (!subscriptionPlan) {
      return;
    }

    if (
      !canUserMutate(
        subscriptionPlan.available_at_location_ids ?? [],
        subscriptionPlan.available_at_all_locations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }

    deleteSubscriptionPlan.mutate(subscriptionPlan?.subscription_plan_id, {
      onSuccess: () => {
        toast.success("Subscription plan deleted");
        deleteSubscriptionPlanController.closeModal();
      },
    });
  };

  const getStatusText = (status: boolean) =>
    status ? "Deactivate" : "Activate";

  const callback = (isEditing = false) => {
    createSubscriptionPlanModalController.closeModal();
    toast.success(
      `${
        isEditing ? "Subscription plan updated" : "Subscription plan created"
      }`,
    );
    setStatusFilter("all_status");
  };

  const missingPermissions = useMemo(
    () =>
      SUBSCRIPTIONS_PERMISSIONS.filter(
        (scope) => !store?.permissions?.includes(scope),
      ),
    [store],
  );

  useEffect(() => {
    if (data?.subscription_plans) {
      const tableData: SubscriptionPlanTableType[] =
        data.subscription_plans?.map((plan) => {
          const phaseIndex =
            plan?.data.subscriptionPlanVariations[0]
              .subscriptionPlanVariationData.phases.length > 1
              ? 1
              : 0;
          return {
            key: plan.subscription_plan_id,
            plan: plan.data.name,
            frequency: (
              <p className="capitalize">
                {String(
                  plan.data.subscriptionPlanVariations[0].subscriptionPlanVariationData.phases[0].cadence
                    .toLowerCase()
                    .replaceAll("_", " "),
                )}
              </p>
            ),
            price: String(
              centsToDollars(
                Number(
                  plan?.data.subscriptionPlanVariations[0]
                    .subscriptionPlanVariationData.phases[phaseIndex].pricing
                    .priceMoney.amount,
                ),
              ),
            ),
            no_of_items: String(
              (plan.rules?.[0]?.items?.length ?? 0) +
                (plan.rules?.[1]?.items?.length ?? 0),
            ),
            promote: (
              <Switch
                isDisabled={!updateSubscriptionPlansPermissions}
                isSelected={plan?.promoted}
                onValueChange={() =>
                  updateStatusModalController.openModal({
                    subscription_plan: plan,
                    actionText: plan?.promoted ? "Demote" : "Promote",
                    payload: {
                      promoted: !plan.promoted,
                      name: plan.data.name,
                    },
                  })
                }
              />
            ),
            status: (
              <Chip
                className={`${plan.active ? "bg-[#AEE9D1]" : "bg-[#FED3D1]"}`}
              >
                {plan.active ? "Active" : "Deactivated"}
              </Chip>
            ),
            menu: (
              <div className="flex w-full justify-end pr-2">
                <Dropdown
                  disabledKeys={
                    !updateSubscriptionPlansPermissions
                      ? ["edit", "delete", "activate_deactivate"]
                      : []
                  }
                  triggerDataCy={`subscription_plan_menu_${plan.data.name.replaceAll(
                    " ",
                    "_",
                  )}`}
                >
                  <DropdownItem
                    key={"edit"}
                    data-cy="edit_subscription_plan"
                    onPress={() => {
                      if (
                        !canUserMutate(
                          plan.available_at_location_ids,
                          plan.available_at_all_locations,
                        )
                      ) {
                        return toast.error(
                          "Insufficient location permission scope",
                        );
                      }
                      createSubscriptionPlanModalController.openModal({
                        subscription_plan: plan,
                        isEditing: true,
                      });
                    }}
                  >
                    Edit
                  </DropdownItem>
                  <DropdownItem
                    key={"activate_deactivate"}
                    data-cy="activate_deactivate_subscription_plan"
                    className={`${
                      plan?.active ? "text-[#D72C0D]" : "text-[#44a17c]"
                    }`}
                    onPress={() => {
                      updateStatusModalController.openModal({
                        subscription_plan: plan,
                        actionText: getStatusText(!!plan?.active),
                        payload: {
                          active: !plan?.active,
                          name: plan?.data?.name,
                        },
                      });
                    }}
                  >
                    {plan?.active ? "Deactivate" : "Activate"}
                  </DropdownItem>
                  <DropdownItem
                    key={"delete"}
                    data-cy="delete_subscription_plan"
                    className={`text-[#D72C0D]`}
                    onPress={() => {
                      deleteSubscriptionPlanController.openModal({
                        subscription_plan: plan,
                      });
                    }}
                  >
                    Delete
                  </DropdownItem>
                </Dropdown>
              </div>
            ),
          };
        });
      setSubscriptionPlansTableData(tableData);
    }
  }, [data]);

  if (!store) {
    return null;
  }

  if (isLoading) {
    return <div className="p-4">{skeleton.list()}</div>;
  }

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  if (missingPermissions.length) {
    return (
      <div className="p-4">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PageHeader content="Subscription plans" />
          </div>
        </div>
        <div className="mt-10 flex w-full justify-center text-center">
          <div className="flex flex-col">
            <div className="mt-5 flex gap-2">
              <BiInfoCircle color="" size={24} />
              <span className="">
                You&apos;re missing some permissions required to use this
                feature. Go to{" "}
                <Link
                  href={"/dashboard/settings/security-&-permission"}
                  className="font-semibold underline"
                >
                  settings &gt; permissions
                </Link>{" "}
                to update your permissions.
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className=" flex items-center justify-between pb-4 ">
        <div className="flex items-center gap-2 ">
          <PageHeader content="Subscription plans" />
        </div>

        {data?.subscription_plans && data?.subscription_plans?.length > 0 && (
          <Button
            data-cy={"create_subscription_plan_button"}
            isDisabled={!createSubscriptionPlansPermissions}
            onClick={() =>
              createSubscriptionPlanModalController.openModal({
                subscription_plan: undefined,
                isEditing: false,
              })
            }
          >
            <span>Create subscription plan</span>
          </Button>
        )}
      </div>
      <FeatureToggle
        displayFeatureName="subscription"
        featureFlag={FEATURE_FLAGS.Subscriptions}
        permissionKey="featureFlag:update"
      />
      {!data?.subscription_plans ||
      (data?.subscription_plans?.length < 1 &&
        statusFilter === "all_status") ? (
        <Card>
          <div className="flex w-full justify-center py-4 text-center">
            <div className="flex w-[25rem] flex-col">
              <span className="font-medium sm:text-lg md:text-xl">
                Create your first plan
              </span>
              <p className="pt-4 text-sm text-pd-gray-550">
                Create a consistent stream of revenue for your business by
                providing options such as memberships or monthly services.
              </p>
              <div className="pt-5">
                <Button
                  isDisabled={!createSubscriptionPlansPermissions}
                  onClick={() =>
                    createSubscriptionPlanModalController.openModal({
                      subscription_plan: undefined,
                      isEditing: false,
                    })
                  }
                >
                  Create a plan
                </Button>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <div className="rounded-md bg-white">
          <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
            <div className="w-fit">
              <FilterableSelect
                className="w-60"
                triggerClass="shadow-none bg-[#F2F7FE] text-pd-blue-500 border-none "
                buttonLabel="Select status"
                selectionMode="single"
                showSearchBar={false}
                placement="bottom"
                aria-label="Subscription plan status filter"
                data={StatusSelectFilterData}
                parentSelectedKeys={[statusFilter]}
                onSelectionChange={(keys: string[]) => {
                  keys[0]
                    ? setStatusFilter(keys[0])
                    : setStatusFilter("all_status");
                }}
                defaultSelectedKeys={[statusFilter]}
              />
            </div>
            <Tooltip color="foreground" showArrow content="Refresh">
              <div>
                <Button
                  onClick={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ["subscription_plans"],
                    });
                  }}
                  isLoading={isFetching}
                  isDisabled={isFetching}
                  variant="bordered"
                  color="default"
                  className="min-w-12 gap-0 rounded-md  px-1 text-black"
                  size="md"
                  isIconOnly
                >
                  <RefreshIcon />
                </Button>
              </div>
            </Tooltip>
          </div>

          <Table
            className="overflow-x-auto"
            removeWrapper
            baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
            thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
            columns={SubscriptionTableColumns}
            rows={subscriptionPlansTableData ?? []}
            showPagination={true}
            isLoading={isPlaceholderData}
            tableRowDataCyKey={"subscription_plan_table_row"}
            paginationAction={setPage}
            limit={LIMIT}
            total={data.total}
          />
        </div>
      )}

      {createSubscriptionPlanModalController.isOpen && (
        <CreateSubscriptionPlanForm
          callback={callback}
          close={createSubscriptionPlanModalController.closeModal}
          controller={createSubscriptionPlanModalController}
        />
      )}

      <ConfirmationModal
        isDisabled={
          !updateSubscriptionPlansPermissions ||
          updateSubscriptionPlan.isPending
        }
        confirmButtonCyLabel="confirm_update_subscription_plan_status_button"
        isOpen={updateStatusModalController.isOpen}
        onOpenChange={updateStatusModalController.onOpenChange}
        onClose={updateStatusModalController.closeModal}
        title={`${String(
          updateStatusModalController.modalData?.actionText,
        )} Subscription plan`}
        handleSubmit={updateSubscriptionPlanStatus}
        successButtonLoader={updateSubscriptionPlan.isPending}
      >
        {`Are you sure you want to ${String(
          updateStatusModalController.modalData?.actionText,
        )} this subscription plan?`}
      </ConfirmationModal>

      <ConfirmationModal
        isDisabled={
          !updateSubscriptionPlansPermissions ||
          deleteSubscriptionPlan.isPending
        }
        isOpen={deleteSubscriptionPlanController.isOpen}
        onOpenChange={deleteSubscriptionPlanController.onOpenChange}
        onClose={deleteSubscriptionPlanController.closeModal}
        title={`Delete subscription plan`}
        confirmButtonCyLabel="confirm_delete_subscription_plan_button"
        handleSubmit={deleteSubscriptionPlanHandler}
        successButtonLoader={deleteSubscriptionPlan.isPending}
      >
        {`Are you sure you want to delete this subscription plan?`}
      </ConfirmationModal>
    </div>
  );
};

export default SubscriptionPlans;
