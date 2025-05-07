import { Button as NextButton, DropdownItem, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import React, { FC, ReactNode, useEffect, useState } from "react";
import { BiCaretDown, BiSortAlt2 } from "react-icons/bi";
import { HiCake } from "react-icons/hi";

import { RefreshIcon } from "@/components/svg/RefreshIcon";
import { DEBOUNCE_TIME, DISCOUNT_TYPE, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useDeleteCoupon,
  useUpdateCoupon,
} from "@/hooks/mutations/coupon/useCouponMutations";
import { useGetCoupons } from "@/hooks/queries/coupon/useCouponQuery";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { Coupon, User } from "@/types";
import { centsToDollars, getFromLocalStorage } from "@/utils";

import Button from "../../v2/Button";
import Chip from "../../v2/Chip";
import ConfirmationModal from "../../v2/ConfirmationModal";
import Dropdown from "../../v2/Dropdown";
import FilterableSelect from "../../v2/FilterableSelect";
import Modal from "../../v2/Modal";
import SearchBar from "../../v2/SearchBar";
import Table from "../../v2/Table";
import { CouponWorkflow } from "./components/workflow/CouponWorkflow";
import CouponInfo from "./CouponInfo";
import CreateCoupon from "./CreateCoupon";

type couponsTableType = {
  key: string;
  code: string;
  discount: string;
  status: ReactNode;
  type: ReactNode;
  menu: ReactNode;
};

const couponsTableColumns = [
  {
    key: "code",
    label: "Code",
  },
  {
    key: "discount",
    label: "Discount",
  },
  {
    key: "status",
    label: "Status",
  },
  {
    key: "type",
    label: "Type",
  },
  {
    key: "menu",
    label: "",
  },
];

const filterData = [
  {
    key: "active",
    value: "Active",
    label: "Active",
  },
  {
    key: "deactivated",
    value: "Deactivated",
    label: "Deactivated",
  },
  {
    key: "expired",
    value: "Expired",
    label: "Expired",
  },
];
type statusFilterKey = "active" | "deactivated" | "expired";
type typeFilterKey = "birthday" | "regular";
const typeFilterData = [
  {
    key: "birthday",
    value: "Birthday",
    label: "Birthday",
  },
  {
    key: "regular",
    value: "Regular",
    label: "Regular",
  },
];
const Coupons: FC = () => {
  const queryClient = useQueryClient();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const [couponsTableData, setCouponsTableData] = useState<couponsTableType[]>(
    [],
  );

  const [couponNameFilter, setCouponNameFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<statusFilterKey>();
  const [typeFilter, setTypeFilter] = useState<typeFilterKey>();
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [orderBy, setOrderBy] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);

  const { hasPermission, canUserMutate } = usePermissions(user);
  const skeleton = useSkeleton();
  const toast = useToast();
  const couponInfoController = useModal<{ coupon: Coupon }>();
  const couponDeactivateController = useModal<{ coupon: Coupon }>();
  const editCouponController = useModal<{
    coupon?: Coupon;
    isEdit: boolean;
  }>();
  const createCouponController = useModal();
  const debouncedCouponSearch = useDebounce(couponNameFilter, DEBOUNCE_TIME);
  const createCouponsPermissions = hasPermission("coupons:create");
  const updateCouponsPermissions = hasPermission("coupons:update");

  const {
    data: couponsList,
    isLoading: loading,
    isPlaceholderData,
    isFetching,
  } = useGetCoupons(
    debouncedCouponSearch,
    orderBy,
    statusFilter,
    typeFilter,
    page,
  );
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();
  const coupons = couponsList?.coupons || [];
  const getCouponStatus = (coupon: Coupon | undefined) => {
    const hasExpired =
      coupon?.expires_at && new Date(coupon?.expires_at).getTime() < Date.now();

    if (hasExpired) return { status: "expired", color: "bg-[#FED3D1]" };
    if (coupon?.active) return { status: "active", color: "bg-[#AEE9D1]" };
    if (!coupon?.active)
      return { status: "deactivated", color: "bg-[#FFD79D]" };
  };

  const deactivateCoupon = (coupon: Coupon) => {
    if (!updateCouponsPermissions) {
      toast.error(`Insufficient permission to update a coupons`);
      return;
    }
    if (!coupon?.coupon_id) {
      toast.error(`Coupon id is missing`);
      return;
    }
    if (coupon?.is_birthday) {
      deleteCoupon.mutate(coupon?.coupon_id, {
        onSuccess: () => {
          toast.success("Birthday coupon deleted");
          couponDeactivateController.closeModal();
        },
      });
    } else {
      updateCoupon.mutate(
        {
          coupon_id: coupon?.coupon_id,
          active: !coupon?.active,
        },
        {
          onSuccess: () => {
            toast.success("Coupon updated successfully");
            couponDeactivateController.closeModal();
          },
        },
      );
    }
  };

  useEffect(() => {
    if (coupons) {
      const tableData: couponsTableType[] = coupons.map(
        (coupon: Coupon, index: number) => {
          const couponStatus = getCouponStatus(coupon);
          return {
            key: coupon?.coupon_id ?? "",
            code: coupon.code,
            discount:
              coupon.amount_type === DISCOUNT_TYPE.PERCENTAGE
                ? `${String(coupon.amount)}%`
                : centsToDollars(coupon.amount),
            status: (
              <Chip
                size="sm"
                color="default"
                className={` capitalize ${String(couponStatus?.color)} text-xs`}
              >
                {couponStatus?.status}
              </Chip>
            ),
            type: coupon?.is_birthday ? (
              <Chip
                size="md"
                className={` capitalize ${String(
                  couponStatus?.color,
                )} rounded-md bg-[#E4E5E7] text-xs`}
                startContent={<HiCake size={20} />}
              >
                Birthday
              </Chip>
            ) : (
              <p>Regular</p>
            ),
            menu: (
              <div className="flex items-center justify-end ">
                <Dropdown triggerDataCy={`coupon_menu_${index}`}>
                  <DropdownItem
                    onPress={() => {
                      couponInfoController.openModal({ coupon });
                    }}
                  >
                    Info
                  </DropdownItem>
                  <DropdownItem
                    isReadOnly={!updateCouponsPermissions}
                    onPress={() => {
                      if (
                        !canUserMutate(
                          coupon.location_ids ?? [],
                          coupon.all_locations,
                        ) &&
                        !coupon.is_birthday
                      ) {
                        return toast.error(
                          "Insufficient location permission scope",
                        );
                      }
                      editCouponController.openModal({
                        coupon,
                        isEdit: true,
                      });
                    }}
                    data-cy={"edit_coupon"}
                  >
                    Edit
                  </DropdownItem>
                  <DropdownItem
                    isReadOnly={!updateCouponsPermissions}
                    className={`${
                      coupon.active ? "text-[#D72C0D]" : "text-[#44a17c]"
                    } `}
                    onPress={() => {
                      if (
                        !canUserMutate(
                          coupon.location_ids ?? [],
                          coupon.all_locations,
                        ) &&
                        !coupon.is_birthday
                      ) {
                        return toast.error(
                          "Insufficient location permission scope",
                        );
                      }
                      couponDeactivateController.openModal({ coupon });
                    }}
                    data-cy={"coupon_visibiity"}
                  >
                    {coupon.active
                      ? coupon.is_birthday
                        ? "Delete"
                        : "Deactivate"
                      : "Activate"}
                  </DropdownItem>
                </Dropdown>
              </div>
            ),
          };
        },
      );
      setCouponsTableData(tableData);
    }
  }, [coupons]);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between pb-4">
        <div className="flex w-full items-center gap-2">
          <div className="flex w-full justify-between">
            <h1 className="text-xl font-medium">Coupons</h1>
            <Dropdown
              menuTriggerClass=""
              useMenuIcon={false}
              customTrigger={
                <NextButton radius="sm" color="primary">
                  Create <BiCaretDown size={18} />
                </NextButton>
              }
            >
              <DropdownItem
                isReadOnly={!updateCouponsPermissions}
                onPress={() => {
                  editCouponController.openModal({
                    isEdit: false,
                  });
                }}
              >
                Coupon
              </DropdownItem>
              <DropdownItem
                isReadOnly={!createCouponsPermissions}
                onPress={() => createCouponController.openModal()}
              >
                Coupon Campaign
              </DropdownItem>
            </Dropdown>
          </div>
        </div>
      </div>
      <div className="rounded-md bg-white pt-2">
        <div className=" flex w-full flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <div className="flex flex-1 items-center gap-2">
            <div>
              <FilterableSelect
                triggerClass="shadow-none bg-[#F2F7FE] text-pd-blue-500 border-none "
                buttonLabel="Status"
                selectionMode="single"
                showSearchBar={false}
                placement="bottom"
                aria-label="coupon status"
                data={filterData}
                onSelectionChange={(keys: string[]) => {
                  setStatusFilter(keys[0] as statusFilterKey);
                }}
              />
            </div>
            <div>
              <FilterableSelect
                triggerClass="shadow-none bg-[#F2F7FE] text-pd-blue-500 border-none "
                buttonLabel="Type"
                selectionMode="single"
                showSearchBar={false}
                placement="bottom"
                aria-label="coupon type"
                data={typeFilterData}
                onSelectionChange={(keys: string[]) => {
                  setTypeFilter(keys[0] as typeFilterKey);
                }}
              />
            </div>
          </div>

          <div className="flex flex-1 items-center  gap-2 lg:max-w-fit">
            <SearchBar
              placeholder="Search coupon"
              setActionButton={setShowSearchBar}
              actionButton={showSearchBar}
              showActionButton={true}
              handler={setCouponNameFilter}
            />

            <Tooltip color="foreground" showArrow content="Refresh">
              <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
                <Button
                  onClick={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ["coupons"],
                    });
                  }}
                  isLoading={isFetching}
                  isDisabled={isFetching}
                  variant="bordered"
                  size="md"
                  className="min-w-12 gap-0 rounded-md  px-1 text-black"
                  color="default"
                  isIconOnly
                >
                  <RefreshIcon />
                </Button>
              </div>
            </Tooltip>
            <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
              <Button
                variant="bordered"
                color="default"
                size="md"
                className="min-w-12 gap-0 rounded-md  px-1 text-black"
                onClick={() => {
                  if (orderBy === "desc") {
                    setOrderBy("asc");
                  } else {
                    setOrderBy("desc");
                  }
                }}
              >
                <BiSortAlt2 color="#5C5F62" size={22} />
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          skeleton.list()
        ) : (
          <Table
            className="overflow-x-auto"
            removeWrapper
            baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
            thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
            columns={couponsTableColumns}
            rows={couponsTableData}
            showPagination={true}
            isLoading={isPlaceholderData}
            paginationAction={setPage}
            limit={LIMIT}
            total={couponsList?.total}
          />
        )}
      </div>
      {createCouponController.isOpen && (
        <CouponWorkflow controller={createCouponController} />
      )}
      {editCouponController.isOpen && (
        <CreateCoupon controller={editCouponController} />
      )}
      <Modal
        onOpen={couponInfoController.openModal}
        isOpen={couponInfoController.isOpen}
        onOpenChange={couponInfoController.onOpenChange}
        onClose={couponInfoController.closeModal}
        showOpenButton={false}
        showSuccessButton={false}
        scrollBehavior="inside"
        placement="top"
        bodyClass="p-0"
        headerClass="w-full p-0 bg-[#F0F0F0] rounded-xl"
        title={
          <div className="flex w-full items-center justify-center">
            <Image
              src={"/svg/coupon-info.svg"}
              alt="bag"
              width={250}
              height={100}
            />
          </div>
        }
        handleSubmit={couponInfoController.closeModal}
      >
        <CouponInfo
          coupon={couponInfoController.modalData?.coupon}
          couponStatus={getCouponStatus(couponInfoController.modalData?.coupon)}
        />
      </Modal>

      <ConfirmationModal
        onOpen={couponDeactivateController.openModal}
        isOpen={couponDeactivateController.isOpen}
        onClose={couponDeactivateController.closeModal}
        onOpenChange={couponDeactivateController.onOpenChange}
        title={
          couponDeactivateController.modalData?.coupon?.is_birthday
            ? "Delete coupon?"
            : "Deactivate coupon?"
        }
        successButtonLoader={updateCoupon?.isPending || deleteCoupon?.isPending}
        handleSubmit={() => {
          const coupon = couponDeactivateController.modalData?.coupon;
          if (coupon) {
            void deactivateCoupon(coupon);
          }
        }}
        confirmButtonCyLabel="confirm_coupon_visibility"
      >
        <h1 className="py-4 text-sm">
          Are you sure you want to{" "}
          {couponDeactivateController.modalData?.coupon?.active
            ? "deactivate "
            : "active "}{" "}
          <span className="font-semibold">
            {couponDeactivateController.modalData?.coupon.code}
          </span>{" "}
          coupon?
        </h1>
      </ConfirmationModal>
    </div>
  );
};

export default Coupons;
