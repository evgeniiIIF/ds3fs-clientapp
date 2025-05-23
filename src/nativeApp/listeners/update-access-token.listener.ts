import { bridge } from "@nativeApp/utils/MessageBridge";
import { keyCloakService } from "../../auth/keyCloak.service";

export const updateAccessTokenListener = () => {
  bridge.on("UPDATE_TOKEN", async (message) => {
    console.log(message);

    await keyCloakService.checkAuth();
    const newToken = keyCloakService.token;

    console.log(newToken);
    bridge.send({ type: "TOKEN_IS_UPDATED", payload: newToken });
  });
};
