import React, { FC, Fragment, ReactNode } from "react";
import { Select, SelectItem } from "@nextui-org/select";
import Image from "next/image";
import { Form, Formik, FormikHelpers } from "formik";
import TextArea from "./v2/TextArea";
import useGetAi from "@/hooks/mutations/ai/useGetAi";

import Modal from "./v2/Modal";
import Button from "./v2/Button";
import { ModalHook } from "@/types/UseModal";
import { Divider } from "@nextui-org/react";
import { AiValues, LengthEnum, ToneEnum } from "@/types/Aimodal";
import Sentry from "@/lib/sentry";
import useToast from "@/hooks/v2/useToast";
import { getErrorMessage } from "@/utils";
type ModalProps = {
  controller: ModalHook;
  onPromptChange: (prompt: string) => void;
};

const AiModal: FC<ModalProps> = ({ controller, onPromptChange }) => {
  const Length = ["Short", "Medium", "Long"];
  const tone = ["Professional", "Engaging", "Concise"];
  const initialValues: AiValues = {
    prompt: "",
    length: LengthEnum.Short,
    tone: ToneEnum.Professional,
  };
  const toast = useToast();
  type MessageResponse = {
    id: string;
    type: string;
    role: string;
    model: string;
    content: {
      type: string;
      text: string;
    }[];
    stop_reason: string;
    stop_sequence: null;
    usage: {
      input_tokens: number;
      output_tokens: number;
    };
  };
  const { mutateAsync } = useGetAi();
  const submit = async (value: AiValues) => {
    try {
      const data: MessageResponse = await mutateAsync(value);

      if (onPromptChange) {
        onPromptChange(data.content[0].text);
        controller.closeModal;
      }
    } catch (error) {
      Sentry.captureException(error);
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Formik initialValues={initialValues} onSubmit={submit} enableReinitialize>
      {({
        values,
        handleChange,
        handleBlur,
        touched,
        errors,
        handleSubmit,
        isSubmitting,
        setFieldValue,
      }) => (
        <Modal
          onOpen={controller.openModal}
          isOpen={controller.isOpen}
          onOpenChange={controller.onOpenChange}
          onClose={controller.closeModal}
          title={"Generate"}
          successButtonLoader={isSubmitting}
          isDisabled={isSubmitting}
          size={"3xl"}
          handleSubmit={handleSubmit}
          showOpenButton={false}
          placement={"top"}
          scrollBehavior="inside"
          isDismissable={false}
          showSuccessButton={false}
          footerClass="flex justify-between"
          successDataCy="submit_banner"
        >
          <Form onSubmit={handleSubmit}>
            <Fragment>
              <div className="flex-col flex gap-4 py-3">
                <TextArea
                  type="text"
                  name="prompt"
                  label="Prompt"
                  radius="sm"
                  placeholder="Describe what you want"
                  labelPlacement="outside"
                  value={values.prompt}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  errorMessage={touched?.prompt && errors?.prompt}
                />
                <div className="flex justify-between flex-wrap gap-2 sm:gap-3">
                  <Select
                    label="Length"
                    name="length"
                    labelPlacement="outside"
                    variant="bordered"
                    radius="sm"
                    className="max-w-xs"
                    defaultSelectedKeys={[initialValues.length]}
                    selectedKeys={[values.length]}
                    onChange={(e) => setFieldValue("length", e.target.value)}
                    errorMessage={touched?.length && errors?.length}
                  >
                    {Length.map((length) => (
                      <SelectItem key={length} value={length}>
                        {length}
                      </SelectItem>
                    ))}
                  </Select>

                  <Select
                    label="Tone"
                    name="tone"
                    className="max-w-xs"
                    variant="bordered"
                    radius="sm"
                    labelPlacement="outside"
                    defaultSelectedKeys={[initialValues.tone]}
                    selectedKeys={[values.tone]}
                    onChange={(e) => setFieldValue("tone", e.target.value)}
                    errorMessage={touched?.tone && errors?.tone}
                  >
                    {tone.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </Select>

                  <Divider />
                  <div className=" flex  justify-end w-full gap-3">
                    <Button
                      type="button"
                      color="default"
                      variant="bordered"
                      radius="sm"
                      onClick={controller.closeModal}
                    >
                      cancel
                    </Button>
                    <Button
                      type="submit"
                      color="primary"
                      isDisabled={isSubmitting}
                      isLoading={isSubmitting}
                      className="bg-gradient-to-r from-[#FFFA8C] to-[#0171EA] via-[#923ED5] text-white rounded-md px-3 py-1.5 border-none cursor-pointer flex items-center justify-center"
                    >
                      <div className="flex items-center gap-1">
                        <Image
                          src="/svg/wand.svg"
                          alt="icon"
                          width={24}
                          height={24}
                        />
                        <p>Generate</p>
                      </div>
                    </Button>
                  </div>
                </div>
              </div>
            </Fragment>
          </Form>
        </Modal>
      )}
    </Formik>
  );
};

export default AiModal;
