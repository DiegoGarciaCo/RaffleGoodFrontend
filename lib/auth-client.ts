import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";

export const authClient = createAuthClient({
    baseURL: "http://192.168.4.140:8081", // Base URL of your Auth backend.
    plugins: [
        expoClient({
            scheme: "raffles",
            storagePrefix: "raffles-auth",
            storage: SecureStore,
        })
    ]
});
