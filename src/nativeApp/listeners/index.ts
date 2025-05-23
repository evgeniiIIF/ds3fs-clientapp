import { networkSyncListener } from "./network-sync.listener";
import { updateAccessTokenListener } from "./update-access-token.listener";

export const initListeners = () => {
  networkSyncListener();
  updateAccessTokenListener();
};
