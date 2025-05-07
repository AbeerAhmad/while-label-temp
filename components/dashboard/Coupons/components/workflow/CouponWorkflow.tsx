import { Link } from "@nextui-org/react";
import { FormikProps, useFormik } from "formik";
import React, { useState } from "react";
import * as Yup from "yup";

import PreviewBanner from "@/components/dashboard/banners/PreviewBanner";
import PreviewNotification from "@/components/dashboard/Notifications/PreviewNotification";
import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import Modal from "@/components/v2/Modal";
import CreateCoupon from "@/components/workflows/CreateCoupon";
import CreateNotification from "@/components/workflows/CreateNotification";
import CreateBanner from "@/components/workflows/CreatePopUpBanner";
import CreatePost from "@/components/workflows/CreatePost";
import { CONSUMER_NOTIFICATION_TYPES, DISCOUNT_TYPE } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useCreateConsumerNotification } from "@/hooks/mutations/consumerNotifications/useCustomerNotificationsMutation";
import { useCreateCoupon } from "@/hooks/mutations/coupon/useCouponMutations";
import { useCreateNotificationTemplate } from "@/hooks/mutations/notifications/useNotificationTemplateMutation";
import { useCreatePost } from "@/hooks/mutations/posts/usePostMutation";
import useGetNotificationGroups from "@/hooks/queries/notifications/useNotificationGroupsQuery";
import { useGetNotificationTemplates } from "@/hooks/queries/notifications/useNotificationTemplateQuery";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import {
  Coupon,
  CreateBannerType,
  CreateCustomerNotificationType,
  User,
  UserPermissionNameType,
} from "@/types";
import {
  ConsumerNotificationStyle,
  PreviewBannerController,
} from "@/types/ConsumerNotifications";
import { CreateCouponType } from "@/types/Coupon";
import { CreatePostFormType } from "@/types/Posts";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
import {
  handleBanner,
  handleDynamicNotificationTemplate,
  handleNotification,
  handlePost,
} from "@/utils/workflowHandlers";
import {
  CustomerNotificationsSchema,
  postsValidationSchema,
} from "@/validations";
import { textSchema } from "@/validations/common";
import { consumerNotificationSchema } from "@/validations/consumerNotification";

type CouponWorkflowProps = {
  controller: ModalHook;
};

enum CouponStep {
  Coupon = "coupon",
  Post = "post",
  Banner = "banner",
  Notification = "notification",
}

enum CouponSkipStep {
  Post = "post",
  Banner = "banner",
  Notification = "notification",
}

const CouponInitialData: CreateCouponType = {
  code: "",
  amount: 0,
  amount_type: DISCOUNT_TYPE.FIXED,
  starts_at: Date.now(),
  expires_at: null,
  never_expire: true,
  minimum_order_amount: 0,
  usage_limit: "no limit",
  is_birthday: false,
  all_locations: false,
  location_ids: [],
  apply_on_most_expensive_item: false,
  eligible_item_ids: [],
};

const PostInitialData: CreatePostFormType = {
  title: "",
  body: "",
  url: "",
  active: false,
  button_text: "",
  type: "item",
  media_url: "",
  defaultItemImage: false,
  item: null,
  starts_at: "",
  expires_at: null as Date | number | null,
  never_expire: true,
};

const BannerInitialData: CreateBannerType = {
  body: "",
  type: CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"],
  show_at: null,
  hide_at: null,
  is_editing: false,
  available_at_all_locations: false,
  available_at_location_ids: null,
  days_of_week: [],
  style_type: "icon",
  image: "",
  video: "",
  images: [],
};

const NotificationInitialData: CreateCustomerNotificationType = {
  start_date: undefined,
  title: "",
  body: "",
  selectedSendTo: "all_customers",
  selectedCustomerGroup: "",
};

const REGULAR_COUPON_STEPS = [
  CouponStep.Coupon,
  CouponStep.Post,
  CouponStep.Banner,
  CouponStep.Notification,
];

export const CouponWorkflow = ({ controller }: CouponWorkflowProps) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data: store } = useGetActiveStore();
  const { data: groups } = useGetNotificationGroups();
  const [loadingNext, setLoadingNext] = useState(false);
  const { data: templates } = useGetNotificationTemplates();
  const notificationTemplates = templates?.notification_templates ?? [];
  const BIRTHDAY_COUPON_STEPS = [
    CouponStep.Coupon,
    CouponStep.Post,
    ...(notificationTemplates?.length === 0 ? [CouponStep.Notification] : []),
  ];
  const createCouponSchema = Yup.object().shape({
    code: textSchema("Discount code").test(
      "couponExists",
      "This coupon code has already been used",
      async (value) => {
        if (value) {
          try {
            const { data } = await serverApi.get(
              `/stores/${String(
                storeId,
              )}/coupons/coupon_code/${value}?is_merchant=true`,
            );
            if (!data?.coupon) {
              return true;
            }

            return false;
          } catch (error) {
            // eslint-disable-next-line no-console
            console.log(error);
            return true;
          }
        }
        return true;
      },
    ),
    amount: Yup.number()
      .positive()
      .min(0)
      .test("isEmpty", "Please enter the amount", (value) => {
        if (value || value === null) {
          return true;
        }
        return false;
      })
      .when("amount_type", {
        is: DISCOUNT_TYPE.FIXED,
        then: Yup.number().positive().nullable(),
        otherwise: Yup.number().positive().max(100).nullable(),
      })
      .optional()
      .label("Discount"),
    amount_type: Yup.string()
      .oneOf(
        [DISCOUNT_TYPE.FIXED, DISCOUNT_TYPE.PERCENTAGE, null],
        "Invalid discount type.",
      )
      .nullable(),
    usage_limit: Yup.string().label("Usage limit").optional(),
    minimum_order_amount: Yup.number().min(0).nullable().optional(),

    starts_at: Yup.number()
      .required()
      .default(Date.now())
      .when("never_expire", {
        is: false, // Only apply the following test when never_expire is false
        then: Yup.number().test(
          "is-before-end-date",
          "Start date must be before end date",
          function (starts_at) {
            const expires_at = this.parent.expires_at;
            if (expires_at && starts_at) {
              return new Date(Number(starts_at)) < new Date(Number(expires_at));
            }
            return true;
          },
        ),
      }),
    never_expire: Yup.boolean().default(true),
    expires_at: Yup.number()
      .nullable()
      .when("never_expire", {
        is: true,
        then: Yup.number().nullable().optional(),
        otherwise: Yup.number().nullable().required("End date is required"),
      })
      .label("End date"),
    all_locations: Yup.boolean(),
    location_ids: Yup.array(Yup.string()).when("all_locations", {
      is: true,
      then: (validator) => validator.optional().nullable(),
      otherwise: (validator) =>
        validator.min(1, "Please select at least one location"),
    }),
    apply_on_most_expensive_item: Yup.boolean(),
    eligible_item_ids: Yup.array(Yup.string()),
  });

  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);

  const createPost = useCreatePost();
  const createCoupon = useCreateCoupon();
  const createConsumerNotification = useCreateConsumerNotification();
  const createNotificationTemplate = useCreateNotificationTemplate();

  const previewBannerController = useModal<PreviewBannerController>();
  const previewNotificationController = useModal<{
    title: string;
    body: string;
  }>();

  const [skippedSteps, setSkippedSteps] = useState<
    Record<CouponSkipStep, boolean>
  >({
    [CouponStep.Post]: false,
    [CouponStep.Banner]: false,
    [CouponStep.Notification]: false,
  });

  const toast = useToast();
  const [currentStep, setCurrentStep] = useState<CouponStep>(CouponStep.Coupon);

  const isSuccessButtonDisabled =
    createCoupon.isPending ||
    createPost.isPending ||
    createConsumerNotification.isPending;

  const couponFormik = useFormik({
    initialValues: CouponInitialData,
    validationSchema: createCouponSchema,
    enableReinitialize: true,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await handleCoupon(values);
    },
  });

  const postFormik = useFormik({
    initialValues: PostInitialData,
    validationSchema: postsValidationSchema,
    enableReinitialize: true,
    validateOnChange: true,
    onSubmit: async (values) => {
      await handlePost(values, createPost, store, toast);
    },
  });

  const bannerFormik = useFormik({
    initialValues: BannerInitialData,
    validationSchema: consumerNotificationSchema,
    enableReinitialize: true,
    validateOnChange: true,
    onSubmit: async (values) => {
      await handleBanner(values, createConsumerNotification, store, toast);
    },
  });

  const notificationFormik = useFormik({
    initialValues: NotificationInitialData,
    validationSchema: CustomerNotificationsSchema,
    enableReinitialize: true,
    validateOnChange: true,
    onSubmit: async (values) => {
      await handleNotification(values, store, groups, toast);
    },
  });

  const steps = couponFormik.values.is_birthday
    ? BIRTHDAY_COUPON_STEPS
    : REGULAR_COUPON_STEPS;

  const getModalTitle = () => {
    switch (currentStep) {
      case CouponStep.Coupon:
        return "Create a Coupon Code";
      case CouponStep.Post:
        return "Write a Post";
      case CouponStep.Banner:
        return "Schedule a Pop-up Banner";
      case CouponStep.Notification:
        return "Schedule a Push Notification";
      default:
        return "";
    }
  };

  const validateFormikForm = async (formik: FormikProps<any>) => {
    const errors = (await formik.validateForm()) as Record<string, string>;

    if (Object.keys(errors).length > 0) {
      const touched = Object.keys(errors).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {},
      );

      formik.setErrors(errors);
      await formik.setTouched(touched);
      return false;
    }

    return true;
  };

  const handleNext = async () => {
    const currentFormik = {
      [CouponStep.Coupon]: couponFormik,
      [CouponStep.Post]: postFormik,
      [CouponStep.Banner]: bannerFormik,
      [CouponStep.Notification]: notificationFormik,
    }[currentStep];

    if (!skippedSteps[currentStep as unknown as keyof typeof skippedSteps]) {
      if (!currentFormik.isValid) {
        return;
      }

      const isValid = await validateFormikForm(currentFormik);
      if (!isValid) {
        return;
      }
    }

    const currentStepIndex = steps.indexOf(currentStep);
    const nextStep = steps[currentStepIndex + 1];
    setCurrentStep(nextStep);
  };

  const handleBack = () => {
    const currentStepIndex = steps.indexOf(currentStep);
    const prevStep = steps[currentStepIndex - 1];
    setCurrentStep(prevStep);
  };

  const handleCoupon = async (values: typeof couponFormik.values) => {
    try {
      const payload: Coupon = {
        code: values.code,
        starts_at: values.starts_at,
        expires_at: values.never_expire ? null : (values.expires_at as Date),
        usage_limit:
          values.usage_limit === "no limit" ? 0 : Number(values.usage_limit),
        is_birthday: values?.is_birthday,
        ...(values.minimum_order_amount && {
          minimum_order_amount: values.minimum_order_amount * 100,
        }),
        amount_type: values.amount_type,
        amount:
          values.amount_type === DISCOUNT_TYPE.PERCENTAGE
            ? values.amount
            : values.amount * 100,
        all_locations: values.all_locations,
        location_ids: values.location_ids ?? [],
        apply_on_most_expensive_item: values.apply_on_most_expensive_item,
        ...(values.eligible_item_ids?.length && {
          eligible_item_ids: values.eligible_item_ids,
        }),
      };

      await createCoupon.mutateAsync(payload, {
        onSuccess: async (data) => {
          if (
            !skippedSteps[CouponStep.Notification] &&
            checkPermission("notification:create") &&
            store?.features_flag?.dynamic_notifications &&
            values.is_birthday &&
            notificationTemplates?.length === 0
          ) {
            if (notificationFormik.dirty) {
              const isValid = await validateFormikForm(notificationFormik);
              if (isValid) {
                const isCouponAttached =
                  notificationFormik?.values?.body?.includes("Use code");
                await handleDynamicNotificationTemplate(
                  notificationFormik?.values,
                  createNotificationTemplate,
                  store,
                  groups,
                  toast,
                  isCouponAttached ? (data?.coupon_id as string) : null,
                );
              }
            }
          }
        },
      });
      toast.success(
        values?.is_birthday ? "Birthday coupon created" : "New coupon created",
      );
    } catch (err) {
      // Sentry.captureException(err);
      toast.error(getErrorMessage(err));
    }
  };

  const checkPermission = (permission: UserPermissionNameType) => {
    if (!hasPermission(permission)) {
      toast.error(
        `Insufficient permission to create a ${permission.split(":")[0]}.`,
      );
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    await couponFormik.submitForm();

    const promises = [];

    if (!skippedSteps[CouponStep.Post] && checkPermission("posts:create")) {
      promises.push(postFormik.submitForm());
    }

    if (
      !skippedSteps[CouponStep.Banner] &&
      !couponFormik.values.is_birthday &&
      checkPermission("banner:create")
    ) {
      promises.push(bannerFormik.submitForm());
    }

    if (
      !skippedSteps[CouponStep.Notification] &&
      checkPermission("notification:create") &&
      store?.features_flag?.dynamic_notifications &&
      !couponFormik?.values.is_birthday
    ) {
      if (notificationFormik.dirty) {
        const isValid = await validateFormikForm(notificationFormik);
        if (isValid) {
          promises.push(notificationFormik.submitForm());
        }
      }
    }

    await Promise.all(promises);
    controller.closeModal();
  };
  return (
    <div className="w-full">
      <Modal
        onOpen={controller.openModal}
        isOpen={controller.isOpen}
        onOpenChange={controller.onOpenChange}
        onClose={controller.closeModal}
        showOpenButton={false}
        size="5xl"
        showFooterDivider
        isKeyboardDismissDisabled={false}
        isDismissable={false}
        scrollBehavior="inside"
        placement="top"
        title={
          <div className="flex flex-col items-center justify-between gap-4">
            <div className="flex space-x-2">
              {steps.map((step) => (
                <div
                  key={step}
                  className={`size-2 rounded-full ${
                    currentStep === step ? "w-5 bg-blue-500" : "bg-gray-300"
                  }`}
                />
              ))}
            </div>

            <Chip
              variant="dot"
              classNames={{
                dot: "bg-[#6D7175]",
              }}
              className="border-none bg-[#E4E5E7]"
            >
              Step {steps.indexOf(currentStep) + 1} of {steps.length}
            </Chip>
            <h1>{getModalTitle()}</h1>
          </div>
        }
        successButtonLabel={
          currentStep === steps[steps.length - 1] ? "Save" : "Next"
        }
        successButtonLoader={loadingNext || isSuccessButtonDisabled}
        handleSubmit={async () => {
          setLoadingNext(true);
          if (currentStep === steps[steps.length - 1]) {
            await handleSave();
          } else {
            await handleNext();
          }
          setLoadingNext(false);
        }}
        additionalFooterChild={
          <div className="flex w-full items-center justify-between">
            {currentStep !== CouponStep.Post &&
              currentStep !== CouponStep.Coupon && (
                <Link
                  onClick={() => {
                    if (currentStep === CouponStep.Notification) {
                      previewNotificationController.openModal({
                        title: notificationFormik.values.title,
                        body: notificationFormik.values.body,
                      });
                    } else if (currentStep === CouponStep.Banner) {
                      previewBannerController.openModal({
                        type: bannerFormik.values.type,
                        body: bannerFormik.values.body,
                        style_type: bannerFormik.values
                          .style_type as ConsumerNotificationStyle,
                        image: bannerFormik.values.image,
                        video: bannerFormik.values.video,
                        images: bannerFormik.values.images,
                      });
                    }
                  }}
                  className="cursor-pointer text-sm  capitalize text-[#2C6ECB]"
                >
                  Preview {currentStep}
                </Link>
              )}
            <>
              <div className="flex flex-1 items-center justify-end gap-2">
                {currentStep !== CouponStep.Coupon && (
                  <Button
                    variant="bordered"
                    color="default"
                    onClick={handleBack}
                  >
                    Back
                  </Button>
                )}
              </div>
            </>
          </div>
        }
        isDisabled={
          createCoupon.isPending ||
          createPost.isPending ||
          createConsumerNotification.isPending
        }
      >
        <div className="sm:px-16">
          {currentStep === CouponStep.Coupon && (
            <CreateCoupon formik={couponFormik} />
          )}
          {currentStep === CouponStep.Post && (
            <CreatePost
              formik={postFormik}
              skipped={skippedSteps[CouponStep.Post]}
              onSkipChange={(skip) => {
                setSkippedSteps((prev) => ({
                  ...prev,
                  [CouponStep.Post]: skip,
                }));
              }}
            />
          )}
          {currentStep === CouponStep.Banner && (
            <CreateBanner
              formik={bannerFormik}
              skipped={skippedSteps[CouponStep.Banner]}
              onSkipChange={(skip) => {
                setSkippedSteps((prev) => ({
                  ...prev,
                  [CouponStep.Banner]: skip,
                }));
              }}
            />
          )}
          {currentStep === CouponStep.Notification && (
            <CreateNotification
              formik={notificationFormik}
              couponValues={couponFormik.values}
              skipped={skippedSteps[CouponStep.Notification]}
              onSkipChange={(skip) => {
                setSkippedSteps((prev) => ({
                  ...prev,
                  [CouponStep.Notification]: skip,
                }));
              }}
            />
          )}
        </div>
      </Modal>

      {previewBannerController?.isOpen && (
        <PreviewBanner controller={previewBannerController} />
      )}

      {previewNotificationController?.isOpen && (
        <PreviewNotification controller={previewNotificationController} />
      )}
    </div>
  );
};
