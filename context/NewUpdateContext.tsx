import { createContext, useEffect } from "react";
import * as Updates from "expo-updates";
import { router } from "expo-router";

const NewUpdateContext = createContext<null>(null);

export const NewUpdateProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { isUpdateAvailable } = Updates.useUpdates();

  useEffect(() => {
    console.log(isUpdateAvailable ? "Update available" : "No update available");

    if (isUpdateAvailable) {
      return router.replace("/new-update");
    }
  }, [isUpdateAvailable]);

  return (
    <NewUpdateContext.Provider value={null}>
      {children}
    </NewUpdateContext.Provider>
  );
};

export default NewUpdateProvider;
