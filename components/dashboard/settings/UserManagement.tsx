import { Link, Tooltip } from "@nextui-org/react";
import { format, formatDistanceToNow } from "date-fns";
import { Formik, FormikHelpers } from "formik";
import Image from "next/image";
import React, { FC, useState } from "react";
import { RxDotFilled } from "react-icons/rx";

import {
  DEBOUNCE_TIME,
  USER_ACCESS_LEVEL,
  USER_PRIVILEGES,
} from "@/config/constants";
import {
  useCreateMerchant,
  useDeleteMerchant,
  useResendInviteToMerchant,
  useUpdateMerchant,
} from "@/hooks/mutations/userManagement/useUserManagementMutation";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useGetCurrentUser } from "@/hooks/queries/user/useCurrentUser";
import { useGetAllMerchants } from "@/hooks/queries/userManagement/useUserManagementQuery";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import Sentry from "@/lib/sentry";
import { User, UserAccessLevelType } from "@/types";
import { getErrorMessage } from "@/utils";
import { formatPhoneNumber } from "@/utils/formatPhoneNumber";
import {
  isAdmin,
  isManager,
  isOwner,
  isOwnerOrAdmin,
  isOwnerOrAdminOrGeneralManager,
  isOwnerOrManager,
  isUserEditable,
} from "@/utils/users";
import { UserManagementSchema } from "@/validations";

import InfoBanner from "../../InfoBanner";
import Accordion from "../../v2/Accordion";
import Button from "../../v2/Button";
import Checkbox from "../../v2/Checkbox";
import Chip from "../../v2/Chip";
import ConfirmationModal from "../../v2/ConfirmationModal";
import Input from "../../v2/Input";
import Modal from "../../v2/Modal";
import SearchBar from "../../v2/SearchBar";
import Select from "../../v2/Select";

type UserManagementType = {
  firstName: string;
  lastName: string;
  email: string;
  role: UserAccessLevelType;
  phone: string;
  permissions: {
    location: {
      all_locations: boolean;
      location_ids: string[] | null;
    };
  };
};

const initialState: UserManagementType = {
  firstName: "",
  lastName: "",
  email: "",
  role: "manager",
  phone: "",
  permissions: {
    location: {
      all_locations: false,
      location_ids: [] as string[] | null,
    },
  },
};

const generalManagerData = {
  key: "general_manager",
  value: "general_manager",
  label: "General manager",
};

const ownerData = { key: "owner", value: "owner", label: "Owner" };
const managerData = { key: "manager", value: "manager", label: "Manager" };
const employeeData = { key: "employee", value: "employee", label: "employee" };

const selectData = {
  admin: [ownerData, generalManagerData, managerData, employeeData],
  owner: [ownerData, generalManagerData, managerData, employeeData],
  general_manager: [generalManagerData, managerData, employeeData],
  manager: [managerData, employeeData],
  employee: [employeeData],
};

const merchantChipColor = {
  owner: { bg: "bg-[#AEE9D1]", dot: "bg-[#007F5F]" },
  general_manager: { bg: "bg-[#FFEA8A]", dot: "bg-[#916A00]" },
  manager: { bg: "bg-[#A4E8F2]", dot: "bg-[#00A0AC]" },
  employee: { bg: "bg-[#FFD79D]", dot: "bg-[#B98900]" },
};

const UserManagement: FC = () => {
  const { data: user = null } = useGetCurrentUser();

  const [initialValues, setInitialValues] =
    useState<UserManagementType>(initialState);
  const [loading, setLoading] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const { data: merchants, isError, error, isLoading } = useGetAllMerchants();
  const createMerchant = useCreateMerchant();
  const [locationFilter, setLocationFilter] = useState<string>("");
  const debouncedLocationSearch = useDebounce(locationFilter, DEBOUNCE_TIME);
  const { data } = useGetLocations(debouncedLocationSearch);
  const updatedMerchant = useUpdateMerchant();
  const deleteMerchant = useDeleteMerchant();
  const resendInviteToMerchant = useResendInviteToMerchant();

  const confirmationModalController = useModal<{ user_id: string }>();
  const addUserModalController = useModal();
  const toast = useToast();
  const skeleton = useSkeleton();

  const submitAddUser = async (
    values: UserManagementType,
    helpers: FormikHelpers<UserManagementType>,
  ) => {
    if (!user) {
      return toast.error("Invalid request");
    }
    const isAdminOrOwner = isOwnerOrAdmin(user);

    if (
      (!editingUser && isAdminOrOwner) ||
      (editingUser &&
        (isAdminOrOwner ||
          USER_PRIVILEGES[user?.access_level]?.includes(values.role)))
    ) {
      try {
        const payload = {
          first_name: values.firstName,
          last_name: values.lastName,
          access_level: values.role,
          email: values.email,
          phone: values?.phone ? values?.phone : undefined,
          ...(values.role === USER_ACCESS_LEVEL.MANAGER && {
            permissions: values.permissions,
          }),
        };

        if (editingUser) {
          await updatedMerchant.mutateAsync({
            ...payload,
            merchant_id: editingUser.user_id,
          });
        } else {
          await createMerchant.mutateAsync(payload);
        }
        helpers.resetForm();
        addUserModalController.closeModal();
        resetAddUserStates();
      } catch (err) {
        Sentry.captureException(err);
        toast.error(getErrorMessage(err));
      } finally {
        helpers.setSubmitting(false);
      }
    } else {
      toast.error("Insufficient permissions to add a user with this role");
    }
  };

  const handleDelete = async (userId: string) => {
    if (isOwnerOrAdmin(user)) {
      setLoading(true);
      await deleteMerchant.mutateAsync(userId);
      setLoading(false);
    } else {
      toast.error("Only store owner can delete a user");
    }
    confirmationModalController.closeModal();
  };

  const handleResendInvite = (userId: string) => {
    if (isOwnerOrManager(user) || isAdmin(user)) {
      resendInviteToMerchant.mutate(userId);
    } else {
      toast.error("Only store owner or manager can resend an invite");
    }
  };

  const resetAddUserStates = () => {
    setInitialValues(initialState);
  };

  const onOpenChangeAddUserAction = (isOpen: boolean) => {
    if (!isOpen) {
      resetAddUserStates();
    }
    setEditingUser(null);
    addUserModalController.onOpenChange();
  };

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="size-full bg-white pb-4 md:p-4">
      <div className="flex justify-between px-2 py-4 pl-13 shadow-sm md:items-center md:px-0 md:pt-0 md:shadow-none">
        <h1 className="text-xl font-medium ">User management</h1>
        <Button
          isDisabled={!isOwnerOrAdmin(user)}
          isLoading={loading}
          onPress={() => {
            setInitialValues(initialState);
            addUserModalController.openModal();
          }}
        >
          Add new
        </Button>
      </div>

      <div className="w-full md:py-2">
        <div className="w-full rounded-none bg-white md:rounded-xl">
          <Accordion title={"Users"}>
            <div>
              {isLoading
                ? skeleton.list({ className: "border-none shadow-none" })
                : merchants?.map((merchant: User, index) => {
                    return (
                      <div key={merchant?.user_id}>
                        <div className="flex items-center gap-5">
                          <div className="min-w-[25px]">
                            <Image
                              width={25}
                              height={0}
                              className="w-[25px]"
                              src="/svg/user-octagon.svg"
                              alt="users"
                            />
                          </div>
                          <div className="flex w-full flex-col justify-between gap-2 pb-2 pt-4">
                            <div className="flex flex-col gap-[5px] md:flex-row md:gap-4">
                              <div>
                                <div className="flex flex-wrap items-center gap-2 pb-2">
                                  {merchant?.first_name &&
                                    merchant?.last_name && (
                                      <p className="font-medium">
                                        {`${merchant?.first_name} ${merchant?.last_name}`}{" "}
                                      </p>
                                    )}
                                  {isManager(merchant) && (
                                    <Tooltip
                                      showArrow
                                      color="foreground"
                                      content={
                                        <div>
                                          {merchant?.permissions?.location
                                            ?.all_locations
                                            ? "All Locations"
                                            : `${
                                                merchant?.permissions?.location
                                                  ?.location_ids?.length ?? 0
                                              }
                                            Locations`}
                                        </div>
                                      }
                                    >
                                      <div>
                                        <Chip
                                          size="sm"
                                          className={`border-none text-sm capitalize`}
                                        >
                                          location permission
                                        </Chip>
                                      </div>
                                    </Tooltip>
                                  )}
                                </div>
                                <div className="item-start flex flex-col flex-wrap gap-2 md:flex-row md:items-center ">
                                  <p className="text-sm text-pd-gray-550">
                                    {merchant?.email}
                                  </p>
                                  <RxDotFilled
                                    className="hidden md:block"
                                    color="#BABEC3"
                                    size={"24px"}
                                  />
                                  {merchant?.phone ? (
                                    <>
                                      <p className="text-sm text-pd-gray-550">
                                        {formatPhoneNumber(
                                          String(merchant?.phone),
                                        )}
                                      </p>
                                      <RxDotFilled
                                        className="hidden md:block"
                                        color="#BABEC3"
                                        size={"24px"}
                                      />
                                    </>
                                  ) : (
                                    ""
                                  )}

                                  <Chip
                                    size="sm"
                                    startContent={
                                      !!merchant.access_level && (
                                        <span
                                          className={`ml-1 size-2 rounded-full ${
                                            merchantChipColor[
                                              merchant?.access_level
                                            ]?.dot
                                          }`}
                                        ></span>
                                      )
                                    }
                                    className={`border-none ${
                                      merchantChipColor[merchant?.access_level]
                                        ?.bg
                                    } text-sm capitalize`}
                                  >
                                    {merchant?.access_level?.replace(
                                      "_",
                                      " ",
                                    ) ?? "Employee"}
                                  </Chip>

                                  {!isOwner(merchant) && (
                                    <>
                                      <RxDotFilled
                                        className="hidden md:block"
                                        color="#BABEC3"
                                        size={"24px"}
                                      />
                                      <p className="text-sm text-pd-gray-550">
                                        {`Created on ${format(
                                          new Date(
                                            merchant?.created_at ?? null,
                                          ),
                                          "PPP",
                                        )}`}
                                      </p>
                                    </>
                                  )}

                                  {merchant?.last_logged_in_at && (
                                    <>
                                      <RxDotFilled
                                        className="hidden md:block"
                                        color="#BABEC3"
                                        size={"24px"}
                                      />
                                      <p className="text-sm text-pd-gray-550">
                                        {`Last logged in ${formatDistanceToNow(
                                          new Date(
                                            merchant?.last_logged_in_at ?? null,
                                          ),
                                          {
                                            includeSeconds: true,
                                            addSuffix: true,
                                          },
                                        )}`}
                                      </p>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-start gap-3 md:gap-3">
                              {merchant?.user_id === user?.user_id ||
                              isOwnerOrAdmin(user) ||
                              isUserEditable(user, merchant) ? (
                                <Link
                                  className=" cursor-pointer text-sm text-[#2C6ECB]"
                                  onPress={() => {
                                    setInitialValues({
                                      firstName: merchant?.first_name ?? "",
                                      lastName: merchant?.last_name ?? "",
                                      email: merchant?.email,
                                      phone: merchant?.phone
                                        ? merchant.phone
                                        : "",
                                      role: merchant?.access_level,
                                      permissions: {
                                        location: {
                                          all_locations:
                                            !!merchant?.permissions?.location
                                              ?.all_locations,
                                          location_ids:
                                            merchant?.permissions?.location
                                              ?.location_ids ?? [],
                                        },
                                      },
                                    });
                                    setEditingUser(merchant);
                                    addUserModalController.openModal();
                                  }}
                                >
                                  Edit
                                </Link>
                              ) : (
                                ""
                              )}
                              {((merchant.access_level !==
                                USER_ACCESS_LEVEL.OWNER &&
                                user?.user_id !== merchant.user_id &&
                                isOwnerOrManager(user)) ||
                                isAdmin(user)) && (
                                <>
                                  {!merchant.last_logged_in_at && (
                                    <Link
                                      className="cursor-pointer text-sm text-[#2C6ECB]"
                                      onPress={() =>
                                        handleResendInvite(merchant.user_id)
                                      }
                                    >
                                      Resend invite
                                    </Link>
                                  )}
                                  {isOwnerOrAdmin(user) && (
                                    <Link
                                      className="cursor-pointer text-sm text-pd-danger-700"
                                      onPress={() =>
                                        confirmationModalController.openModal({
                                          user_id: merchant.user_id,
                                        })
                                      }
                                    >
                                      Remove
                                    </Link>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        {index < merchants.length - 1 && <hr />}
                      </div>
                    );
                  })}
            </div>
          </Accordion>
        </div>
      </div>
      <Formik
        initialValues={initialValues}
        onSubmit={submitAddUser}
        validateOnChange={true}
        validationSchema={UserManagementSchema}
        enableReinitialize
      >
        {({
          isSubmitting,
          values,
          touched,
          errors,
          handleSubmit,
          handleChange,
          setFieldValue,
          handleBlur,
          dirty,
        }) => (
          <Modal
            onOpen={addUserModalController.openModal}
            isOpen={addUserModalController.isOpen}
            onOpenChange={onOpenChangeAddUserAction}
            onClose={addUserModalController.closeModal}
            placement="top"
            size="4xl"
            isDisabled={isSubmitting || !dirty}
            successButtonLoader={isSubmitting}
            title={editingUser ? "Edit user" : "Add new user"}
            baseClass="mx-0"
            scrollBehavior="inside"
            successButtonLabel={editingUser ? "Save" : "Send invite"}
            showOpenButton={false}
            showFooterDivider={true}
            handleSubmit={handleSubmit}
          >
            <div className="flex  flex-col gap-4">
              <div className="flex flex-col gap-4 md:flex-row">
                <Input
                  type="text"
                  name={`firstName`}
                  id={`firstName`}
                  placeholder="Enter first name"
                  label="First name"
                  value={values.firstName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.firstName && errors.firstName
                      ? errors.firstName
                      : ""
                  }
                />
                <Input
                  type="text"
                  name={`lastName`}
                  id={`lastName`}
                  placeholder="Enter last name"
                  label="Last name"
                  value={values.lastName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.lastName && errors.lastName ? errors.lastName : ""
                  }
                />

                <Select
                  id="role"
                  name="role"
                  label="Role"
                  aria-label="Role"
                  placeholder="Select"
                  labelClass="bottom-1"
                  data={
                    selectData[
                      isAdmin(user)
                        ? "admin"
                        : ((user?.access_level ??
                            USER_ACCESS_LEVEL.EMPLOYEE) as UserAccessLevelType)
                    ]
                  }
                  onChange={async (e) => {
                    await setFieldValue("role", e.target.value);
                  }}
                  disallowEmptySelection
                  errorMessage={touched.role && errors.role ? errors.role : ""}
                  value={values.role}
                  selectedKeys={[values?.role ?? "manager"]}
                  defaultSelectedKeys={["manager"]}
                />
              </div>
              <div className="flex flex-col gap-4 md:flex-row">
                <Input
                  type="text"
                  name="email"
                  id="email"
                  label="Email"
                  placeholder="Enter email address"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.email && errors.email ? errors.email : ""
                  }
                />
                <Input
                  type="tel"
                  name="phone"
                  id="phone"
                  label="Phone number (Optional)"
                  placeholder='e.g "+1 (888) 888-8888"'
                  value={values.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={
                    touched.phone && errors.phone ? errors.phone : ""
                  }
                />
              </div>
              {isOwnerOrAdminOrGeneralManager(user) &&
              values?.role === USER_ACCESS_LEVEL.MANAGER ? (
                <div>
                  <div className="pb-2">
                    <span className="text-[20px] font-medium">Locations</span>
                    <div>
                      {errors.permissions?.location?.location_ids ? (
                        <div className="pt-1 text-xs text-pd-danger-500">
                          {touched.permissions?.location?.location_ids &&
                            errors.permissions?.location?.location_ids}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <SearchBar
                    showSearchIcon
                    placeholder="Search store name"
                    handler={setLocationFilter}
                  />

                  <div className="flex flex-col gap-2 py-5">
                    {locationFilter.length < 1 && (
                      <Checkbox
                        isDisabled={false}
                        isSelected={values.permissions.location.all_locations}
                        onValueChange={async (checked) => {
                          await setFieldValue(
                            "permissions.location.all_locations",
                            checked,
                          );
                        }}
                        key={"select_all"}
                      >
                        All locations
                      </Checkbox>
                    )}
                    {data?.locations?.map((location, index) => (
                      <Checkbox
                        data-cy={`location_${index}`}
                        isDisabled={values.permissions.location.all_locations}
                        isSelected={
                          values.permissions.location.location_ids?.includes(
                            location?.location_id,
                          ) || values.permissions.location.all_locations
                        }
                        onValueChange={async () => {
                          if (
                            values.permissions.location.location_ids?.includes(
                              location?.location_id,
                            )
                          ) {
                            const idx =
                              values.permissions.location.location_ids?.findIndex(
                                (id) => id === location.location_id,
                              );
                            values.permissions.location.location_ids.splice(
                              idx,
                              1,
                            );
                            await setFieldValue(
                              "location_ids",
                              values.permissions.location.location_ids,
                            );
                          } else {
                            const val = [
                              ...(values.permissions.location.location_ids ??
                                []),
                              location.location_id,
                            ];
                            if (val.length === data?.locations?.length) {
                              await setFieldValue(
                                "permissions.location.all_locations",
                                true,
                              );
                            }
                            await setFieldValue(
                              "permissions.location.location_ids",
                              val,
                            );
                          }
                        }}
                        key={location.location_id}
                      >
                        {location.name}
                      </Checkbox>
                    ))}
                  </div>
                </div>
              ) : (
                <span className="py-2" />
              )}

              {!editingUser && (
                <div className="py-2">
                  <InfoBanner
                    iconColor="#B98900"
                    filled
                    message={
                      <p className="flex flex-col text-[#6D7175] md:flex-row">
                        <span className="text-[#B98900]">Password</span>
                        <span className="hidden px-1 md:block">-</span> User
                        password will be generated automatically and sent via
                        email
                      </p>
                    }
                  />
                </div>
              )}
            </div>
          </Modal>
        )}
      </Formik>
      <ConfirmationModal
        isDisabled={!isOwnerOrAdmin(user) || loading}
        isOpen={confirmationModalController.isOpen}
        onOpenChange={confirmationModalController.onOpenChange}
        onClose={confirmationModalController.closeModal}
        successButtonLoader={loading}
        title="Remove this user?"
        handleSubmit={() =>
          handleDelete(String(confirmationModalController.modalData?.user_id))
        }
      >
        <h1 className="py-4 text-sm">
          Are you sure you want to remove this user?
        </h1>
      </ConfirmationModal>
    </div>
  );
};

export default UserManagement;
