import { Form, Formik } from "formik";
import React, { ChangeEvent, FC, useEffect, useRef, useState } from "react";
import { AiFillInstagram } from "react-icons/ai";
import { FaFacebookSquare } from "react-icons/fa";
import { FaGlobe, FaYoutube } from "react-icons/fa6";
import * as Yup from "yup";

import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import { ModalHook } from "@/types/UseModal";

enum SocialLinksTypes {
  WEBSITE = "website",
  X = "x",
  INSTAGRAM = "instagram",
  FACEBOOK = "facebook",
  YOUTUBE = "youtube",
}

type Props = {
  setSocialLinks: React.Dispatch<
    React.SetStateAction<
      {
        type: SocialLinksTypes;
        url: string;
      }[]
    >
  >;
  socialLinks: {
    type: SocialLinksTypes;
    url: string;
  }[];
  modalController: ModalHook;
};

export const SocialLinksSchema = Yup.object().shape({
  website: Yup.string().url(),
  facebook: Yup.string().url(),
  instagram: Yup.string().url(),
  x: Yup.string().url(),
  youtube: Yup.string().url(),
});

const SocialLinksModal: FC<Props> = ({
  setSocialLinks,
  socialLinks,
  modalController,
}) => {
  const [initialValues, setInitialValues] = useState({
    website: "",
    facebook: "",
    instagram: "",
    x: "",
    youtube: "",
  });
  const [triggerSubmit, setTriggerSubmit] = useState(false);
  const submitBtnRef = useRef<HTMLButtonElement>(null);

  const getSocialLinkValueByType = (type: SocialLinksTypes) => {
    return socialLinks.find((link) => link.type === type);
  };

  const socialLinksInputHandler = (values: typeof initialValues) => {
    const temp = [...socialLinks];

    Object.entries(values).forEach(([key, value]) => {
      if (!Object.values(SocialLinksTypes).includes(key as SocialLinksTypes)) {
        return;
      }

      const idx = temp.findIndex((link) => link.type === key);
      if (idx > -1) {
        if (value.length === 0) {
          temp.splice(idx, 1);
        } else {
          const link = getSocialLinkValueByType(key as SocialLinksTypes)!;
          link.url = value;
          temp.splice(idx, 1, link);
        }
      } else {
        if (value.length > 0) {
          const link = {
            url: value,
            type: key as SocialLinksTypes,
          };
          temp.push(link);
        }
      }
    });

    return temp;
  };

  useEffect(() => {
    if (modalController.isOpen) {
      const temp = { ...initialValues };
      socialLinks.forEach((link) => {
        temp[link.type] = link.url;
      });
      setInitialValues(temp);
    }
  }, []);

  useEffect(() => {
    if (triggerSubmit) {
      submitBtnRef?.current?.click();
    }
  }, [triggerSubmit]);

  const submitHandler = (values: typeof initialValues) => {
    const result = socialLinksInputHandler(values);
    setSocialLinks(result);
    modalController.closeModal();
  };

  return (
    <Modal
      onOpen={modalController.openModal}
      isOpen={modalController.isOpen}
      onOpenChange={modalController.onOpenChange}
      onClose={modalController.closeModal}
      showOpenButton={false}
      handleSubmit={() => {
        setTriggerSubmit(true);
      }}
      size="2xl"
      title="Website & Social Links"
    >
      <Formik
        initialValues={initialValues}
        onSubmit={submitHandler}
        validateOnChange={true}
        validationSchema={SocialLinksSchema}
        enableReinitialize
      >
        {({ values, errors, setFieldValue }) => (
          <Form>
            <div className="flex flex-col gap-[10px]">
              <div>
                <div className="flex gap-2">
                  <FaGlobe size={20} />
                  <span>Website</span>
                </div>
                <Input
                  value={values.website}
                  onChange={(evt: ChangeEvent<HTMLInputElement>) => {
                    void setFieldValue(
                      SocialLinksTypes.WEBSITE,
                      evt.target.value,
                    );
                  }}
                  errorMessage={
                    errors.website && values.website.length
                      ? errors.website
                      : null
                  }
                />
              </div>

              <div>
                <div className="flex gap-2">
                  <AiFillInstagram size={20} />
                  <span>Instagram</span>
                </div>
                <Input
                  value={values.instagram}
                  onChange={(evt: ChangeEvent<HTMLInputElement>) => {
                    void setFieldValue(
                      SocialLinksTypes.INSTAGRAM,
                      evt.target.value,
                    );
                  }}
                  errorMessage={
                    errors.instagram && values.instagram.length
                      ? errors.instagram
                      : null
                  }
                />
              </div>

              <div>
                <div className="flex gap-2">
                  <FaFacebookSquare size={20} />
                  <span>Facebook</span>
                </div>
                <Input
                  value={values.facebook}
                  onChange={(evt: ChangeEvent<HTMLInputElement>) => {
                    void setFieldValue(
                      SocialLinksTypes.FACEBOOK,
                      evt.target.value,
                    );
                  }}
                  errorMessage={
                    errors.facebook && values.facebook.length
                      ? errors.facebook
                      : null
                  }
                />
              </div>

              <div>
                <div className="flex gap-2">
                  <img src="/svg/x-icon.svg" alt="x icon" />
                  <span>X</span>
                </div>
                <Input
                  name="x"
                  value={values.x}
                  onChange={(evt: ChangeEvent<HTMLInputElement>) => {
                    void setFieldValue(SocialLinksTypes.X, evt.target.value);
                  }}
                  errorMessage={errors.x && values.x.length ? errors.x : null}
                />
              </div>

              <div>
                <div className="flex gap-2">
                  <FaYoutube size={20} />
                  <span>YouTube</span>
                </div>
                <Input
                  name="youtube"
                  value={values.youtube}
                  onChange={(evt: ChangeEvent<HTMLInputElement>) => {
                    void setFieldValue(
                      SocialLinksTypes.YOUTUBE,
                      evt.target.value,
                    );
                  }}
                  errorMessage={
                    errors.youtube && values.youtube.length
                      ? errors.youtube
                      : null
                  }
                />
              </div>
            </div>
            <button type="submit" hidden ref={submitBtnRef}></button>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default SocialLinksModal;
