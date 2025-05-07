import { CircularProgress, Divider } from "@nextui-org/react";
import React, {
  FC,
  Fragment,
  ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";
import { FaPause, FaPlay } from "react-icons/fa6";
import { PiMusicNoteFill } from "react-icons/pi";

import Button from "@/components/v2/Button";
import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import SelectLocations from "@/components/v2/SelectLocations";
import Switch from "@/components/v2/Switch";
import sessionConfig from "@/config/session";
import { subscribeToTopics, unsubscribeToTopics } from "@/firebase";
import { useUpdateUser } from "@/hooks/mutations/users/useUserMutation";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useGetCurrentUser } from "@/hooks/queries/user/useCurrentUser";
import useFcmToken from "@/hooks/useFcmToken";
import {
  getErrorMessage,
  getFromLocalStorage,
  getTopicsToUpdate,
} from "@/utils";

import useToast from "../../../hooks/v2/useToast";
import Accordion from "../../v2/Accordion";

const OrderAlerts: FC = (): ReactElement => {
  const activeStoreId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const updateUser = useUpdateUser();
  const { data: user } = useGetCurrentUser();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const { data: locations } = useGetLocations();

  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [soundPreference, setSoundPreference] = useState<string | null>(
    user?.notifications_preference?.sound_preference ?? null,
  );
  const [alertForNewOrder, setAlertForNewOrder] = useState(
    user?.notifications_preference?.alert_for_new_order,
  );
  const [useSoundNotification, setUseSoundNotification] = useState(
    user?.notifications_preference?.use_sound,
  );

  const { token } = useFcmToken();

  const musicPlaylist = [
    "Chime Cascade",
    "Digital Drift",
    "Echo Waves",
    "Morning Breeze",
    "Pulse Beat",
  ];

  const handleSubmit = async () => {
    if (selectedLocations.length === 0 && alertForNewOrder) {
      toast.error("Please select at least one location.");
      return;
    }
    try {
      setLoading(true);
      const isAllLocations =
        selectedLocations.length === locations?.locations?.length;
      const isCurrentlyAllLocations =
        user?.notifications_preference?.notify_all_locations;

      await updateUser.mutateAsync({
        user_id: user?.user_id as string,
        notifications_preference: {
          alert_for_new_order: !!alertForNewOrder,
          use_sound: !!useSoundNotification,
          sound_preference: soundPreference,
          notify_all_locations: isAllLocations,
          notify_location_ids: isAllLocations ? [] : selectedLocations,
        },
      });

      if (token) {
        const currentTopics =
          user?.notifications_preference?.notify_location_ids?.map(
            (locationId) => `${activeStoreId}_location_${locationId}`,
          ) || [];

        const newTopics = selectedLocations.map(
          (location) => `${activeStoreId}_location_${location}`,
        );

        const { topicsToSubscribe, topicsToUnsubscribe } = getTopicsToUpdate(
          !!isCurrentlyAllLocations,
          isAllLocations,
          currentTopics,
          newTopics,
          activeStoreId as string,
        );

        let unsubscribePromise: Promise<void> = Promise.resolve();
        let subscribePromise: Promise<void> = Promise.resolve();

        if (topicsToSubscribe.length > 0) {
          unsubscribePromise = subscribeToTopics(token, topicsToSubscribe);
        }
        if (topicsToUnsubscribe.length > 0) {
          subscribePromise = unsubscribeToTopics(topicsToUnsubscribe);
        }

        await Promise.all([unsubscribePromise, subscribePromise]);
      }

      setLoading(false);
      toast.success("User preferences updated successfully");
    } catch (error) {
      toast.error(`Error updating user preferences: ${getErrorMessage(error)}`);
    }
  };

  const playAudio = (audioName: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeEventListener("timeupdate", handleTimeUpdate);
      audioRef.current.removeEventListener("ended", handleAudioEnded);
    }

    if (currentAudio === audioName) {
      if (isPlaying) {
        setIsPlaying(false);
      } else {
        void audioRef.current?.play();
        setIsPlaying(true);
      }
    } else {
      const audio = new Audio(
        `/audio/${audioName.toLowerCase().replace(" ", "-")}.mp3`,
      );
      audioRef.current = audio;
      void audio.play();
      setCurrentAudio(audioName);
      setIsPlaying(true);
      audio.addEventListener("timeupdate", handleTimeUpdate);
      audio.addEventListener("ended", handleAudioEnded);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const progress =
        (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(progress);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setProgress(0);
    setCurrentAudio(null);
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener("timeupdate", handleTimeUpdate);
        audioRef.current.removeEventListener("ended", handleAudioEnded);
      }
    };
  }, []);

  useEffect(() => {
    if (user?.notifications_preference) {
      setSoundPreference(
        user?.notifications_preference?.sound_preference ?? null,
      );
      setAlertForNewOrder(user?.notifications_preference?.alert_for_new_order);
      setUseSoundNotification(user?.notifications_preference?.use_sound);
      const selectedLocations = user.notifications_preference
        .notify_all_locations
        ? (locations?.locations.map(
            (location) => location.external_location_id,
          ) ?? [])
        : (user?.notifications_preference?.notify_location_ids ?? []);
      setSelectedLocations(selectedLocations);
    }
  }, [user, locations]);

  return (
    <div className="bg-white pb-4 md:p-4">
      <div className="flex flex-row items-center py-4 pl-13 shadow-sm  md:pl-0 md:pt-0 md:shadow-none">
        <h3 className="text-xl font-medium ">Order Alerts</h3>
      </div>
      <div className="mb-[50px] flex flex-col gap-5">
        <Accordion
          showOpenAccordion={true}
          contentClass="p-0"
          baseClass="!py-1"
          title={"Alert Setting"}
          triggerClass="items-start"
        >
          <Divider />

          <div className="w-full px-4 pb-2 pt-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h4>Alert me for each new order from Per Diem.</h4>
                <Switch
                  isSelected={alertForNewOrder}
                  onValueChange={(value) => setAlertForNewOrder(value)}
                />
              </div>
              <Divider />
              <div className="flex items-center justify-between">
                <h4>Use a sound to notify me.</h4>
                <Switch
                  isSelected={useSoundNotification}
                  onValueChange={(value) => setUseSoundNotification(value)}
                />
              </div>
            </div>

            {useSoundNotification && (
              <div className="pt-4">
                <h2 className="pb-4 font-medium">Choose a sound</h2>
                <div>
                  <div className="flex items-center justify-between">
                    <RadioGroup
                      value={soundPreference}
                      onChange={(e) => setSoundPreference(e.target.value)}
                      className="flex w-full flex-col gap-[10px]"
                    >
                      {musicPlaylist.map((audioName, index) => (
                        <Fragment key={audioName}>
                          <div className="flex w-full items-center justify-between pr-2">
                            <Radio
                              value={`${audioName.toLowerCase().replace(" ", "-")}`}
                              classNames={{
                                base: "py-3",
                                labelWrapper: "w-full",
                              }}
                              className="flex max-w-full !items-center gap-[10px]"
                            >
                              <div className="flex w-full items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="flex size-12 items-center justify-center rounded-md bg-[#F0F0F0]">
                                    <PiMusicNoteFill size={18} />
                                  </div>
                                  <h3 className="text-sm font-normal">
                                    {audioName}
                                  </h3>
                                </div>
                              </div>
                            </Radio>
                            <div>
                              <Button
                                variant="light"
                                className="shadow-md"
                                radius="full"
                                color="default"
                                isIconOnly
                                onClick={() => playAudio(audioName)}
                              >
                                <div className="relative flex items-center justify-center">
                                  {currentAudio === audioName ? (
                                    <>
                                      <CircularProgress
                                        size="lg"
                                        value={progress}
                                        color="primary"
                                        className="flex items-center justify-center"
                                      />
                                      <div className="absolute">
                                        {isPlaying ? (
                                          <FaPause size={18} />
                                        ) : (
                                          <FaPlay size={18} />
                                        )}
                                      </div>
                                    </>
                                  ) : (
                                    <FaPlay size={18} />
                                  )}
                                </div>
                              </Button>
                            </div>
                          </div>
                          {index !== musicPlaylist.length - 1 && <Divider />}
                        </Fragment>
                      ))}
                    </RadioGroup>
                  </div>
                </div>
              </div>
            )}
            {alertForNewOrder && (
              <SelectLocations
                error={""}
                locationIdKey="external_location_id"
                selectedLocations={selectedLocations}
                onSelect={(value) => {
                  setSelectedLocations(value);
                }}
              />
            )}
          </div>
          <div className="flex flex-col gap-3 pb-3">
            <Divider />
            <div className="flex items-center justify-end px-4">
              <Button
                isLoading={updateUser.isPending || loading}
                isDisabled={updateUser.isPending || loading}
                onPress={handleSubmit}
              >
                Save
              </Button>
            </div>
          </div>
        </Accordion>
      </div>
    </div>
  );
};

export default OrderAlerts;
