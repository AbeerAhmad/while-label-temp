import {
  DragDropContext,
  Draggable,
  Droppable,
  DropResult,
} from "@hello-pangea/dnd";
import { Link } from "@nextui-org/react";
import classNames from "classnames";
import Image from "next/image";
import { useRouter } from "next/router";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { FaApple, FaGlobe, FaGooglePlay } from "react-icons/fa6";
import { GiHamburgerMenu } from "react-icons/gi";
import { MdClose } from "react-icons/md";
import { PiTextTFill } from "react-icons/pi";

import Title from "@/components/PageHeader";
import Button from "@/components/v2/Button";
import Spinner from "@/components/v2/Spinner";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import Sentry from "@/lib/sentry";
import { User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import InfoBanner from "../../../InfoBanner";
import AppStoreButton from "./AppStoreButton";
import CustomTextsModal from "./CustomTextModal";
import MobileNavPane from "./MobileNavPane";
import SocialLink from "./SocialLink";
import SocialLinksModal from "./SocialLinksModal";

type Props = {
  className?: string;
};

enum SocialLinksTypes {
  WEBSITE = "website",
  X = "x",
  INSTAGRAM = "instagram",
  FACEBOOK = "facebook",
  YOUTUBE = "youtube",
}

const EmailFooterBuilder: React.FC<Props> = ({ className = "" }) => {
  const router = useRouter();
  const socialLinksModalController = useModal();
  const customTextsModalController = useModal();

  const [sideBarToggle, setSideBarToggle] = useState(false);

  const { data: store, isLoading } = useGetActiveStore();

  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const updateEmailTemplatePermissions = hasPermission(
    "emailFooterTemplate:update",
  );
  const toast = useToast();

  const [selectedComponent, setSelectedComponent] = useState<{
    type: string;
    index: number;
  }>();
  const [appStoreButtons, setAppStoreButtons] = useState<Array<string>>([]);
  const [customTexts, setCustomTexts] = useState<Array<string>>([]);
  const [socialLinks, setSocialLinks] = useState<
    Array<{ type: SocialLinksTypes; url: string }>
  >([]);

  const updateStore = useUpdateStore();

  const closeBtnSVG = `
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M7.67656 1.22717H3.86747C2.21293 1.22717 1.22656 2.21354 1.22656 3.86808V7.67263C1.22656 9.33172 2.21293 10.3181 3.86747 10.3181H7.67202C9.32656 10.3181 10.3129 9.33172 10.3129 7.67717V3.86808C10.3175 2.21354 9.33111 1.22717 7.67656 1.22717ZM7.29929 6.81808C7.43111 6.9499 7.43111 7.16808 7.29929 7.2999C7.23111 7.36808 7.14474 7.3999 7.05838 7.3999C6.97202 7.3999 6.88565 7.36808 6.81747 7.2999L5.77202 6.25445L4.72656 7.2999C4.65838 7.36808 4.57202 7.3999 4.48565 7.3999C4.39929 7.3999 4.31293 7.36808 4.24474 7.2999C4.11293 7.16808 4.11293 6.9499 4.24474 6.81808L5.2902 5.77263L4.24474 4.72717C4.11293 4.59535 4.11293 4.37717 4.24474 4.24535C4.37656 4.11354 4.59474 4.11354 4.72656 4.24535L5.77202 5.29081L6.81747 4.24535C6.94929 4.11354 7.16747 4.11354 7.29929 4.24535C7.43111 4.37717 7.43111 4.59535 7.29929 4.72717L6.25384 5.77263L7.29929 6.81808Z" fill="#292D32"/>
  </svg>
  `;

  const onSave = async () => {
    const payload = {
      ...(appStoreButtons.length && { app_store_buttons: appStoreButtons }),
      ...(customTexts.length && { custom_texts: customTexts }),
      ...(socialLinks.length && { social_links: socialLinks }),
    };
    try {
      await updateStore.mutateAsync(
        { email_footer_template: payload },
        {
          onSuccess: () => {
            toast.success("Email footer template saved successfully");
          },
          onError: (err: any) => {
            Sentry.captureException(err);
          },
        },
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const getAppStoreButtons = useCallback(
    () =>
      appStoreButtons.map((btn, index) => {
        switch (btn) {
          case "ios":
            return (
              <td key={index.toString()} className="pr-2">
                <AppStoreButton
                  image_source="http://cdn.mcauto-images-production.sendgrid.net/29116e0b6db5bcf1/f4f82ead-2afc-4aea-9b84-e5ba452a9f20/270x81.png"
                  onClose={() =>
                    setAppStoreButtons(
                      appStoreButtons.filter((btn) => btn !== "ios"),
                    )
                  }
                  index={index}
                  selectedComponent={selectedComponent}
                  setSelectedComponent={() =>
                    setSelectedComponent({ type: "app_store_buttons", index })
                  }
                />
              </td>
            );
          case "android":
            return (
              <td key={index.toString()} className="pr-2">
                <AppStoreButton
                  image_source="http://cdn.mcauto-images-production.sendgrid.net/29116e0b6db5bcf1/b39f4508-4868-457f-8343-38e49a70fac8/270x81.png"
                  onClose={() =>
                    setAppStoreButtons(
                      appStoreButtons.filter((btn) => btn !== "android"),
                    )
                  }
                  index={index}
                  selectedComponent={selectedComponent}
                  setSelectedComponent={() =>
                    setSelectedComponent({ type: "app_store_buttons", index })
                  }
                />
              </td>
            );
          default:
            return null;
        }
      }),
    [appStoreButtons, selectedComponent],
  );

  const getSocialLinksButtons = useCallback(
    () =>
      socialLinks.map((link, index) => {
        switch (link.type) {
          case SocialLinksTypes.WEBSITE:
            return (
              <SocialLink
                key={index.toString()}
                index={index}
                label="Website"
                socialLinksLength={socialLinks.length}
                onClose={() =>
                  setSocialLinks((prev) => {
                    const temp = [...prev];
                    temp.splice(index, 1);
                    prev = temp;
                    return prev;
                  })
                }
                modalController={socialLinksModalController}
                selectedComponent={selectedComponent}
                setSelectedComponent={() =>
                  setSelectedComponent({ type: "social_links", index })
                }
              />
            );
          case SocialLinksTypes.FACEBOOK:
            return (
              <SocialLink
                key={index.toString()}
                index={index}
                label="Facebook"
                socialLinksLength={socialLinks.length}
                onClose={() =>
                  setSocialLinks((prev) => {
                    const temp = [...prev];
                    temp.splice(index, 1);
                    prev = temp;
                    return prev;
                  })
                }
                modalController={socialLinksModalController}
                selectedComponent={selectedComponent}
                setSelectedComponent={() =>
                  setSelectedComponent({ type: "social_links", index })
                }
              />
            );
          case SocialLinksTypes.INSTAGRAM:
            return (
              <SocialLink
                key={index.toString()}
                index={index}
                label="Instagram"
                socialLinksLength={socialLinks.length}
                onClose={() =>
                  setSocialLinks((prev) => {
                    const temp = [...prev];
                    temp.splice(index, 1);
                    prev = temp;
                    return prev;
                  })
                }
                modalController={socialLinksModalController}
                selectedComponent={selectedComponent}
                setSelectedComponent={() =>
                  setSelectedComponent({ type: "social_links", index })
                }
              />
            );
          case SocialLinksTypes.X:
            return (
              <SocialLink
                key={index.toString()}
                index={index}
                label="X"
                socialLinksLength={socialLinks.length}
                onClose={() =>
                  setSocialLinks((prev) => {
                    const temp = [...prev];
                    temp.splice(index, 1);
                    prev = temp;
                    return prev;
                  })
                }
                modalController={socialLinksModalController}
                selectedComponent={selectedComponent}
                setSelectedComponent={() =>
                  setSelectedComponent({ type: "social_links", index })
                }
              />
            );
          case SocialLinksTypes.YOUTUBE:
            return (
              <SocialLink
                key={index.toString()}
                index={index}
                label="YouTube"
                socialLinksLength={socialLinks.length}
                onClose={() =>
                  setSocialLinks((prev) => {
                    const temp = [...prev];
                    temp.splice(index, 1);
                    prev = temp;
                    return prev;
                  })
                }
                modalController={socialLinksModalController}
                selectedComponent={selectedComponent}
                setSelectedComponent={() =>
                  setSelectedComponent({ type: "social_links", index })
                }
              />
            );
          default:
            return null;
        }
      }),
    [socialLinks, selectedComponent],
  );

  const onDragEnd = (props: DropResult) => {
    if (!props.destination) return;
    switch (props.type) {
      case "custom_texts":
        setCustomTexts((prev) => {
          const temp = [...prev];
          temp.splice(Number(props?.source?.index), 1);
          temp.splice(
            Number(props?.destination?.index),
            0,
            customTexts[props.source.index],
          );
          prev = temp;
          return prev;
        });
        break;
      case "social_links":
        setSocialLinks((prev) => {
          const temp = [...prev];
          temp.splice(Number(props?.source?.index), 1);
          temp.splice(
            Number(props?.destination?.index),
            0,
            socialLinks[props.source.index],
          );
          prev = temp;
          return prev;
        });
        break;
      case "app_store_buttons":
        setAppStoreButtons((prev) => {
          const temp = [...prev];
          temp.splice(Number(props?.source?.index), 1);
          temp.splice(
            Number(props?.destination?.index),
            0,
            appStoreButtons[props.source.index],
          );
          prev = temp;
          return prev;
        });
        break;
      default:
        break;
    }
  };
  const isUnsavedChanges = useMemo(
    () =>
      JSON.stringify(appStoreButtons) !==
        JSON.stringify(store?.email_footer_template?.app_store_buttons) ||
      JSON.stringify(customTexts) !==
        JSON.stringify(store?.email_footer_template?.custom_texts) ||
      JSON.stringify(socialLinks) !==
        JSON.stringify(store?.email_footer_template?.social_links),
    [appStoreButtons, customTexts, socialLinks, store?.email_footer_template],
  );
  useEffect(() => {
    if (store?.email_footer_template) {
      if (store.email_footer_template?.app_store_buttons) {
        setAppStoreButtons(store.email_footer_template.app_store_buttons);
      }

      if (store.email_footer_template?.custom_texts) {
        setCustomTexts(store.email_footer_template?.custom_texts);
      }

      if (store.email_footer_template?.social_links) {
        setSocialLinks(store.email_footer_template.social_links);
      }
    }
  }, [store]);

  const handleBeforeUnload = (event: BeforeUnloadEvent) => {
    if (isUnsavedChanges) {
      const confirmationMessage =
        "Are you sure you want to leave? Changes may not be saved.";
      event.returnValue = confirmationMessage;
      return confirmationMessage;
    }
  };
  useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [router, isUnsavedChanges]);
  if (isLoading) {
    return (
      <div className="flex min-h-[50dvh] w-full flex-col items-center justify-center">
        <Spinner loading size="lg" />
      </div>
    );
  }

  return (
    <>
      <div
        className={`fixed z-30 flex h-[76px] w-full items-center justify-between border-b border-gray-300 bg-white px-5 md:border-none md:drop-shadow-md ${className}`}
      >
        <div className="flex items-center gap-2">
          <Link
            className=" flex h-full cursor-pointer items-center gap-3 py-4 pl-3  md:w-[150px]"
            onClick={() => router.back()}
          >
            <div>
              <Image
                width={25}
                height={25}
                src={"/svg/back-button-exit.svg"}
                alt="exit"
              />
            </div>
            <h1 className="hidden text-black md:block">Back</h1>
          </Link>
          <Title
            content="Email Template Builder"
            className={classNames(
              "w-[200px] md:w-full inline-block whitespace-nowrap overflow-hidden overflow-ellipsis",
            )}
          />
        </div>
        <div className="flex items-center gap-3">
          <Button
            data-cy="save_email_template"
            onClick={onSave}
            isLoading={updateStore.isPending}
            isDisabled={!updateEmailTemplatePermissions || !isUnsavedChanges}
          >
            <span>Save</span>
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-10">
        <div className="col-span-10 mt-[76px] md:col-span-7">
          <div className="flex items-center justify-end bg-[#FFFFFF] p-5 md:hidden">
            <div
              className="cursor-pointer"
              onClick={() => setSideBarToggle(!sideBarToggle)}
              role="presentation"
            >
              <GiHamburgerMenu size={24} />
            </div>
          </div>
          <div className="flex w-full justify-center overflow-y-scroll">
            <div className="w-[306px] rounded-[20px] bg-[#F6F6F7] px-4 py-[24.2px] md:w-[648px] md:p-10">
              <div className="flex w-full justify-center">
                <span>YOUR LOGO</span>
              </div>

              <div className="mt-10">
                <div>
                  <img
                    className=""
                    src="/svg/email-template-skeleton.svg"
                    alt="Template skeleton"
                  />
                </div>

                <div>
                  <div>
                    <table
                      className="mx-0 my-auto mt-15 w-full table-fixed border-t border-[#DEE2E9] py-[16px] pb-[14px] pt-[17px] text-[7.26px] text-[#6D7175] md:text-xs"
                      cellPadding="0"
                      cellSpacing="0"
                    >
                      <DragDropContext onDragEnd={onDragEnd}>
                        <tbody>
                          <Droppable
                            droppableId="app_store_buttons_droppable"
                            type="app_store_buttons"
                            direction="horizontal"
                          >
                            {(provided, snapshot) => (
                              <tr
                                className="border-b"
                                ref={provided.innerRef}
                                style={{
                                  border: snapshot.isDraggingOver
                                    ? "1px solid #0171EA"
                                    : "",
                                }}
                                {...provided.droppableProps}
                              >
                                <td>
                                  <table>
                                    <tbody>
                                      <tr>{getAppStoreButtons()}</tr>
                                    </tbody>
                                  </table>
                                </td>
                                {provided.placeholder}
                              </tr>
                            )}
                          </Droppable>
                          <tr>
                            <Droppable
                              droppableId="social_links_droppable"
                              type="social_links"
                              direction="horizontal"
                            >
                              {(provided, snapshot) => (
                                <td
                                  colSpan={2}
                                  className="pt-4"
                                  ref={provided.innerRef}
                                  style={{
                                    width: "max-content",
                                    border: snapshot.isDraggingOver
                                      ? "1px solid #0171EA"
                                      : "",
                                  }}
                                  {...provided.droppableProps}
                                >
                                  <div className="flex">
                                    {getSocialLinksButtons()}
                                  </div>
                                  {provided.placeholder}
                                </td>
                              )}
                            </Droppable>
                          </tr>
                          <tr>
                            <Droppable
                              droppableId="custom_texts_droppable"
                              type="custom_texts"
                            >
                              {(provided, snapshot) => (
                                <td colSpan={2}>
                                  <table
                                    className="w-full table-fixed"
                                    ref={provided.innerRef}
                                    style={{
                                      border: snapshot.isDraggingOver
                                        ? "1px solid #0171EA"
                                        : "",
                                    }}
                                    {...provided.droppableProps}
                                  >
                                    <tbody className="w-full">
                                      {customTexts.map((text, index) => (
                                        <Fragment key={index.toString()}>
                                          <Draggable
                                            draggableId={`draggable-${index}`}
                                            index={index}
                                          >
                                            {(draggableProvided) => (
                                              <tr
                                                ref={draggableProvided.innerRef}
                                                {...draggableProvided.draggableProps}
                                                {...draggableProvided.dragHandleProps}
                                                className="hidden md:inline-block"
                                              >
                                                <td
                                                  colSpan={2}
                                                  className="flex pt-4"
                                                >
                                                  <div className="flex w-full items-center gap-2 text-clip">
                                                    <div
                                                      role="presentation"
                                                      className="max-w-max"
                                                      onClick={() =>
                                                        customTextsModalController.openModal(
                                                          {
                                                            index,
                                                          },
                                                        )
                                                      }
                                                      dangerouslySetInnerHTML={{
                                                        __html: text,
                                                      }}
                                                    />
                                                    <div
                                                      role="presentation"
                                                      className="hidden size-[20px] cursor-pointer rounded-full bg-white p-[4.545px] md:inline-block"
                                                      onClick={() =>
                                                        setCustomTexts(
                                                          (prev) => {
                                                            const temp = [
                                                              ...prev,
                                                            ];
                                                            temp.splice(
                                                              index,
                                                              1,
                                                            );
                                                            prev = temp;
                                                            return prev;
                                                          },
                                                        )
                                                      }
                                                      dangerouslySetInnerHTML={{
                                                        __html: closeBtnSVG,
                                                      }}
                                                    />
                                                  </div>
                                                </td>
                                              </tr>
                                            )}
                                          </Draggable>
                                          <tr
                                            className={`inline-block md:hidden`}
                                            onClick={() =>
                                              setSelectedComponent({
                                                type: "custom_texts",
                                                index,
                                              })
                                            }
                                          >
                                            <td
                                              colSpan={2}
                                              className={`flex pt-4  ${
                                                selectedComponent?.type ===
                                                  "custom_texts" &&
                                                selectedComponent.index ===
                                                  index
                                                  ? "border border-blue-500"
                                                  : ""
                                              }`}
                                            >
                                              <div className="flex w-full items-center gap-2 text-clip">
                                                <div
                                                  role="presentation"
                                                  className="max-w-max"
                                                  onClick={() => null}
                                                  dangerouslySetInnerHTML={{
                                                    __html: text,
                                                  }}
                                                />
                                              </div>
                                            </td>
                                          </tr>
                                        </Fragment>
                                      ))}
                                      {provided.placeholder}
                                    </tbody>
                                  </table>
                                </td>
                              )}
                            </Droppable>
                          </tr>
                        </tbody>
                      </DragDropContext>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {selectedComponent && (
          <MobileNavPane
            customTexts={customTexts}
            appStoreButtons={appStoreButtons}
            socialLinks={socialLinks}
            setAppStoreButtons={setAppStoreButtons}
            setCustomTexts={setCustomTexts}
            setSocialLinks={setSocialLinks}
            setSelectedComponent={setSelectedComponent}
            index={selectedComponent.index}
            type={selectedComponent.type}
            socialLinksModalController={socialLinksModalController}
            customTextsModalController={customTextsModalController}
          />
        )}
        {/* Side layout */}
        <div
          className={classNames(
            "absolute md:relative z-20 px-0  flex w-[100%] bg-black/30 md:bg-[#FFFFFF] md:drop-shadow-md md:col-span-3 md:pt-[20px] mt-[76px] h-screen border-l",
            {
              "hidden md:block": !sideBarToggle,
            },
          )}
        >
          <div className="flex w-full flex-1">
            {sideBarToggle ? (
              <div
                className="mt-[0.8rem] flex w-[10%] items-baseline justify-center md:hidden"
                onClick={() => setSideBarToggle(!sideBarToggle)}
                role="presentation"
              >
                <MdClose color="white" size={25} />
              </div>
            ) : null}
            <div className="flex h-full w-[90%] flex-col bg-[#FFFFFF] px-5 sm:border-r-0 md:w-full">
              <div>
                <span className="font-sans text-[20px] font-semibold">
                  Footer Sections
                </span>
              </div>
              <p>
                Make quick edits to footer sections on emails sent to your
                customer.
              </p>

              <InfoBanner
                filled
                className="my-[30px] bg-[#EBF9FC] p-5 text-sm font-normal"
                message="Customization is limited to the footer section of the email template."
              />

              <div>
                <span className="font-sans text-[16px] font-semibold">
                  Customize Elements
                </span>
              </div>

              <div className="mb-[30px] mt-2">
                <p>
                  Add content to your email template in order to make it truly
                  yours. To edit, just select or drag & drop the block in the
                  preview.
                </p>
              </div>

              <div className="flex flex-col gap-[10px]">
                <div
                  className="flex cursor-pointer gap-5 rounded p-5 shadow-sm"
                  role="presentation"
                  onClick={() => {
                    if (appStoreButtons.includes("android")) {
                      setSideBarToggle(false);
                      return;
                    }
                    setAppStoreButtons(
                      [...appStoreButtons, "android"].filter(Boolean),
                    );
                    setSideBarToggle(false);
                  }}
                >
                  <FaGooglePlay size={24} />
                  <span>Google Play Download Button</span>
                </div>
                <div
                  className="flex cursor-pointer gap-5 rounded p-5 shadow-sm"
                  role="presentation"
                  onClick={() => {
                    if (appStoreButtons.includes("ios")) {
                      setSideBarToggle(false);
                      return;
                    }
                    setAppStoreButtons(
                      [...appStoreButtons, "ios"].filter(Boolean),
                    );
                    setSideBarToggle(false);
                  }}
                >
                  <FaApple size={24} />
                  <span>Apple Store Download Button</span>
                </div>
                <div
                  className="flex cursor-pointer gap-5 rounded p-5 shadow-sm"
                  role="presentation"
                  onClick={() => {
                    socialLinksModalController.openModal();
                    setSideBarToggle(false);
                  }}
                >
                  <FaGlobe size={24} />
                  <span>Website & Social Links</span>
                </div>
                <div
                  className="flex cursor-pointer gap-5 rounded p-5 shadow-sm"
                  role="presentation"
                  onClick={() => {
                    customTextsModalController.openModal();
                    setSideBarToggle(false);
                  }}
                >
                  <PiTextTFill size={24} />
                  <span>Custom Text</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {socialLinksModalController.isOpen && (
        <SocialLinksModal
          socialLinks={socialLinks}
          setSocialLinks={setSocialLinks}
          modalController={socialLinksModalController}
        />
      )}

      {customTextsModalController.isOpen && (
        <CustomTextsModal
          modalController={customTextsModalController}
          customTexts={customTexts}
          setCustomTexts={setCustomTexts}
        />
      )}
    </>
  );
};

export default EmailFooterBuilder;
