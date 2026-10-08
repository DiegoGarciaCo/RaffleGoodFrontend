import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";

export const authClient = createAuthClient({
  // The standalone auth server on your Mac mini (port 3000) — NOT the Expo
  // dev server (8081). Use the mini's LAN IP so a physical device can reach it.
  baseURL: "http://192.168.0.204:3000",
  plugins: [
    expoClient({
      scheme: "raffles",
      storagePrefix: "raffles-auth",
      storage: SecureStore,
    }),
  ],
});
