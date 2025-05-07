import { FormikProps, useFormik } from "formik";
import React, { useState } from "react";

import Button from "@/components/v2/Button";
import Chip from "@/components/v2/Chip";
import Modal from "@/components/v2/Modal";
import CreatePost from "@/components/workflows/CreatePost";
import { STREAK_REWARDS } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useCreatePost } from "@/hooks/mutations/posts/usePostMutation";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import {
  ConfigureStoreStreakType,
  User,
  UserPermissionNameType,
} from "@/types";
import { CreatePostFormType } from "@/types/Posts";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
import { handlePost } from "@/utils/workflowHandlers";
import { postsValidationSchema, streaksValidationSchema } from "@/validations";

import ConfigureStreak from "./ConfigureStreak";

type StreakWorkflowProps = {
  controller: ModalHook;
};

enum StreakStep {
  Streak = "streak",
  Post = "post",
}

const StreaksInitialData: ConfigureStoreStreakType = {
  name: "",
  no_of_days: 0,
  minimum_order_amount: 0,
  rewards_amount: 0,
  rewards_type: "amount",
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

const STREAK_STEPS = [StreakStep.Streak, StreakStep.Post];

export const StreakWorkflow = ({ controller }: StreakWorkflowProps) => {
  const { data: store } = useGetActiveStore();
  const [loadingNext, setLoadingNext] = useState(false);

  const updateStore = useUpdateStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const [isPostSkipped, setIsPostSkipped] = useState(false);
  const createPost = useCreatePost();

  const toast = useToast();
  const [currentStep, setCurrentStep] = useState<StreakStep>(StreakStep.Streak);

  const streakFormik = useFormik({
    initialValues: StreaksInitialData,
    validationSchema: streaksValidationSchema,
    enableReinitialize: true,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await handleStreak(values);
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

  const isSuccessButtonDisabled = updateStore.isPending || createPost.isPending;

  const steps = STREAK_STEPS;

  const getModalTitle = () => {
    switch (currentStep) {
      case StreakStep.Streak:
        return "Configure Streaks";
      case StreakStep.Post:
        return "Write a Post";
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
      [StreakStep.Streak]: streakFormik,
      [StreakStep.Post]: postFormik,
    }[currentStep];

    if (!currentFormik.isValid) {
      return;
    }

    const isValid = await validateFormikForm(currentFormik);
    if (!isValid) {
      return;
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

  const handleStreak = async (values: typeof streakFormik.values) => {
    try {
      await updateStore.mutateAsync({
        streak: {
          config: {
            ...values,
            minimum_order_amount: Number(values.minimum_order_amount) * 100,
            rewards_amount: Number(values.rewards_amount) * 100,
            rewards_type:
              values?.rewards_type === STREAK_REWARDS.AMOUNT
                ? STREAK_REWARDS.AMOUNT
                : STREAK_REWARDS.POINTS,
          },
        },
        features_flag: {
          streak: true,
        },
      });
    } catch (err) {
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
    await streakFormik.submitForm();
    toast.success("Streaks configured successfully");
    if (checkPermission("posts:create") && !isPostSkipped) {
      if (postFormik.dirty) {
        const isValid = await validateFormikForm(postFormik);
        if (isValid) {
          await postFormik.submitForm();
          toast.success("Post created successfully");
        }
      }
    }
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
            <h1 className="font-medium">{getModalTitle()}</h1>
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
          <div className="flex w-full items-center justify-end gap-2">
            {currentStep !== StreakStep.Streak && (
              <Button variant="bordered" color="default" onClick={handleBack}>
                Back
              </Button>
            )}
          </div>
        }
        isDisabled={isSuccessButtonDisabled}
      >
        <div className="sm:px-16">
          {currentStep === StreakStep.Streak && (
            <ConfigureStreak
              formik={streakFormik}
              terminology={store?.rewards?.terminology ?? "points"}
            />
          )}
          {currentStep === StreakStep.Post && (
            <CreatePost
              formik={postFormik}
              onSkipChange={(value) => {
                setIsPostSkipped(value);
              }}
              skipped={isPostSkipped}
              title="Would you like to write a post for this Streak challenge?"
            />
          )}
        </div>
      </Modal>
    </div>
  );
};
