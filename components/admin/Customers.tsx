import { DropdownItem } from "@nextui-org/react";
import { useRouter } from "next/router";
import React, { ChangeEvent, FC, ReactNode, useEffect, useState } from "react";

import {
  useAdminUpdateCustomer,
  useAdminUpdateCustomerPoints,
} from "@/hooks/mutations/admin/customer/useCustomersMutation";
import { useGetAdminCustomers } from "@/hooks/queries/admin/customers/useAdminCustomerQuery";
import { useGetAllStores } from "@/hooks/queries/admin/store/useAdminGetAllStores";
import { useGetCurrentUser } from "@/hooks/queries/user/useCurrentUser";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";

import {
  DEBOUNCE_TIME,
  LIMIT,
  USERS_ALLOWED_TO_ADD_POINTS,
} from "../../config/constants";
import useDebounce from "../../hooks/useDebounce";
import { Customer } from "../../types";
import { getErrorMessage } from "../../utils";
import Chip from "../v2/Chip";
import ConfirmationModal from "../v2/ConfirmationModal";
import Dropdown from "../v2/Dropdown";
import InfoBanner from "../v2/InfoBanner";
import Input from "../v2/Input";
import Modal from "../v2/Modal";
import SearchBar from "../v2/SearchBar";
import Table from "../v2/Table";
import TextArea from "../v2/TextArea";
import AdminHeader from "./Header";

interface DataType extends Customer {
  name?: string;
  menu?: ReactNode;
  action?: () => void;
}

type customersTableType = {
  key: string;
  name: string;
  email: ReactNode;
  phone: string;
  active: ReactNode;
  blocked: ReactNode;
  created_at: ReactNode;
  menu: ReactNode;
};

type updateCustomerType = {
  blocked?: boolean;
  active?: boolean;
  store_id: string;
  customer_id: string;
};

const customersTableColumns = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone number" },
  { key: "active", label: "Status" },
  { key: "blocked", label: "Blocked Status" },
  { key: "created_at", label: "Date of registration" },
  { key: "menu", label: "" },
];

const CustomersData: FC = () => {
  const router = useRouter();
  const { data: storesData } = useGetAllStores();
  const store = storesData?.stores?.find(
    (s) => s.store_id === router.query.store_id,
  );

  const { data: user } = useGetCurrentUser();

  const [customersTableData, setCustomersTableData] = useState<
    customersTableType[]
  >([]);
  const skeleton = useSkeleton();
  const toast = useToast();
  const [customerNameFilter, setCustomerNameFilter] = useState("");
  const debouncedCustomerSearch = useDebounce(
    customerNameFilter,
    DEBOUNCE_TIME,
  );

  const [points, setPoints] = useState(1);
  const [reason, setReason] = useState("");
  const updateCustomerPoints = useAdminUpdateCustomerPoints();
  const [page, setPage] = useState(0);

  const { data, isLoading, isError, error, isPlaceholderData } =
    useGetAdminCustomers(debouncedCustomerSearch, page);

  const updateCustomer = useAdminUpdateCustomer();

  const updateCustomerController = useModal<{
    payload: updateCustomerType;
    action: string;
  }>();
  const pointsController = useModal<Customer>();

  const updateCustomerHandler = (payload: updateCustomerType) => {
    if (Object.entries(payload).length === 0) {
      updateCustomerController.closeModal();
      return;
    }
    updateCustomer.mutate(payload, {
      onSuccess: () => {
        updateCustomerController.closeModal();
      },
    });
  };

  useEffect(() => {
    if (data?.customers) {
      const tableData: customersTableType[] = data.customers.map(
        (customer: DataType) => {
          return {
            key: customer.customer_id,
            name: `${customer?.first_name} ${customer?.last_name}`,
            email: (
              <p className="w-full break-words"> {customer?.email || ""}</p>
            ),
            phone: customer?.phone,
            active: (
              <Chip
                className={`${
                  customer.active ? "bg-[#AEE9D1]" : "bg-[#FED3D1]"
                }`}
                size="sm"
              >
                {customer.active ? "Active" : "Deactivated"}
              </Chip>
            ),
            blocked: (
              <Chip
                className={`${
                  customer.blocked ? "bg-[#FED3D1]" : "bg-[#AEE9D1]"
                }`}
                size="sm"
              >
                {customer.blocked ? "Blocked" : "Active"}
              </Chip>
            ),
            created_at: (
              <p className="">
                {new Date(customer.created_at).toLocaleDateString() || ""}
              </p>
            ),

            menu: (
              <Dropdown>
                <DropdownItem
                  onPress={() => {
                    updateCustomerController.openModal({
                      action: customer.active ? "deactivate" : "activate",
                      payload: {
                        active: !customer.active,
                        customer_id: customer.customer_id,
                        store_id: customer.store_id,
                      },
                    });
                  }}
                >
                  {customer.active ? "Deactivate" : "Activate"}
                </DropdownItem>
                {USERS_ALLOWED_TO_ADD_POINTS.includes(user?.email || "") ? (
                  <DropdownItem
                    onPress={() => {
                      pointsController.openModal(customer);
                    }}
                  >
                    Add Points
                  </DropdownItem>
                ) : (
                  <DropdownItem className="hidden"></DropdownItem>
                )}
                <DropdownItem
                  onPress={() => {
                    updateCustomerController.openModal({
                      action: customer.blocked ? "unblock" : "block",
                      payload: {
                        blocked: !customer.blocked,
                        customer_id: customer.customer_id,
                        store_id: customer.store_id,
                      },
                    });
                  }}
                >
                  {customer.blocked ? "Unblock" : "Block"}
                </DropdownItem>
              </Dropdown>
            ),
          };
        },
      );
      setCustomersTableData(tableData);
    }
  }, [data]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div>
      <AdminHeader store={store} title="Customers" />
      <div className="mb-4 grid grid-cols-10 gap-3">
        <div className="relative col-span-8">
          <SearchBar
            showSearchIcon
            value={customerNameFilter}
            handler={setCustomerNameFilter}
            placeholder="Search customers by name or email"
          />
        </div>
      </div>

      {isLoading ? (
        skeleton.list()
      ) : (
        <Table
          className="overflow-x-auto"
          removeWrapper
          columns={customersTableColumns}
          rows={customersTableData}
          showPagination={true}
          baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
          thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
          isLoading={isPlaceholderData}
          tdClass="text-sm py-2  min-w-fit xl:max-w-[2rem]"
          paginationAction={setPage}
          limit={LIMIT}
          total={data?.total_customers}
        />
      )}

      {USERS_ALLOWED_TO_ADD_POINTS.includes(user?.email || "") &&
        pointsController.isOpen && (
          <Modal
            onClose={pointsController.closeModal}
            isOpen={pointsController.isOpen}
            onOpen={pointsController.openModal}
            onOpenChange={pointsController.onOpenChange}
            placement="top"
            title={`Add points to '${pointsController.modalData?.first_name ?? ""} ${pointsController.modalData?.last_name ?? ""}'`}
            size="2xl"
            showOpenButton={false}
            successButtonLoader={updateCustomerPoints.isPending}
            isDisabled={
              points <= 0 || !reason || updateCustomerPoints.isPending
            }
            showFooterDivider
            handleSubmit={() => {
              if (!points || !reason) {
                return toast.error("Please fill all the fields");
              }
              const payload = {
                customer_id: pointsController.modalData?.customer_id,
                store_id: pointsController.modalData?.store_id,
                points,
                reason,
              };

              updateCustomerPoints.mutate(payload, {
                onSuccess: () => {
                  toast.success("Points added successfully");
                  setPoints(1);
                  setReason("");
                },
                onSettled: () => {
                  pointsController.closeModal();
                },
              });
            }}
          >
            <div className="flex flex-col gap-2 py-3">
              <Input
                label="Number of points"
                type="number"
                placeholder="Enter points"
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setPoints(Number(e.target.value));
                }}
                value={points?.toString()}
              />
              <TextArea
                label="Reason"
                placeholder="Enter the reason.."
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setReason(e.target.value);
                }}
                value={reason}
              />
              <InfoBanner
                filled
                iconColor="#5E6366"
                headerClass="px-0 py-2"
                messageClass="text-[#5E6366]"
                message="Points can only be given if Square Loyalty is enabled."
                className="items-center rounded-lg bg-transparent shadow-none"
              />
            </div>
          </Modal>
        )}

      <ConfirmationModal
        isDisabled={!updateCustomerController}
        isOpen={updateCustomerController.isOpen}
        onOpenChange={updateCustomerController.onOpenChange}
        onClose={updateCustomerController.closeModal}
        title="Update customer?"
        successButtonLoader={updateCustomer.isPending}
        handleSubmit={() => {
          if (!updateCustomerController.modalData?.payload) return;

          updateCustomerHandler(updateCustomerController.modalData?.payload);
        }}
      >
        <div className="my-5">
          Are you sure you want to {updateCustomerController.modalData?.action}{" "}
          this customer?
        </div>
      </ConfirmationModal>
      <style>
        {`
        .animate {
          transform: translateY(-50%);
        }
        `}
      </style>
    </div>
  );
};

export default CustomersData;
