import { useRouter } from "next/router";
import React, { FC, useCallback, useEffect, useState } from "react";

import Button from "./v2/Button";

type Props = {
  isDirty: boolean;
  handleSave: () => void;
};

const UnSavedBanner: FC<Props> = ({ isDirty, handleSave }) => {
  const [nextRouterPath, setNextRouterPath] = useState<string | null>();
  const [showUnsavedBanner, setShowUnsavedBanner] = useState(false);
  const router = useRouter();

  const onRouteChangeStart = useCallback(
    (nextPath: string) => {
      if (!isDirty) {
        return;
      }

      setShowUnsavedBanner(true);
      window.scrollTo(0, 0);
      setNextRouterPath(nextPath);

      throw "Abort route change. Please ignore this error.";
    },
    [isDirty],
  );

  const onSave = () => {
    setNextRouterPath(null);
    handleSave();
    setShowUnsavedBanner(false);
  };

  const onConfirmRouteChange = async () => {
    removeListener();
    if (nextRouterPath) {
      await router.push(nextRouterPath);
      setShowUnsavedBanner(false);
    }
  };

  const removeListener = () => {
    router.events.off("routeChangeStart", onRouteChangeStart);
  };

  useEffect(() => {
    router.events.on("routeChangeStart", onRouteChangeStart);

    return removeListener;
  }, [onRouteChangeStart]);

  useEffect(() => {
    if (!isDirty && showUnsavedBanner) {
      setShowUnsavedBanner(false);
    }
  }, [isDirty]);

  return showUnsavedBanner ? (
    <div
      role="alert"
      aria-live="assertive"
      className="flex h-16 w-full items-center  rounded-lg bg-black"
    >
      <div className="flex w-full items-center justify-between px-4">
        <h1 className="text-white">Unsaved changes</h1>
        <div className="flex items-center gap-2 ">
          <Button
            variant="bordered"
            className="border-white text-white"
            onClick={onConfirmRouteChange}
            size="sm"
          >
            Discard
          </Button>
          <Button onClick={onSave} size="sm">
            Save
          </Button>
        </div>
      </div>
    </div>
  ) : null;
};

export default UnSavedBanner;
