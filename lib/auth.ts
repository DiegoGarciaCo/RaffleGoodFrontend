import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { expo } from "@better-auth/expo";

// Configure pool for Neon's auto-suspend behavior
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 1,
    idleTimeoutMillis: 60000, // Close idle connections after 1 min
    connectionTimeoutMillis: 30000, // 30 second timeout for wakeup
    query_timeout: 30000, // 30 second query timeout
    // Allow time for Neon to wake up
    application_name: 'raffles',
});

// Add error handler
pool.on('error', (err) => {
    console.error('Unexpected database pool error', err);
});

export const auth = betterAuth({
    trustedOrigins: [
        "raffles://",

        // Development mode - Expo's exp:// scheme with local IP ranges
        ...(process.env.NODE_ENV === "development" ? [
            "exp://",                      // Trust all Expo URLs (prefix matching)
            "exp://**",                    // Trust all Expo URLs (wildcard matching)
            "exp://192.168.*.*:*/**",      // Trust 192.168.x.x IP range with any port and path
        ] : [])
    ],
    database: pool,
    advanced: {
        database: {
            generateId: false,
        },
    },
    user: {
        modelName: "users",
        changeEmail: {
            enabled: true,
        }
    },
    account: {
        modelName: "accounts",
    },
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
        resetPasswordTokenExpirationMinutes: 30,
        requireEmailVerification: true,
    },
    emailVerification: {
        autoSignInAfterVerification: true,
        sendOnSignUp: true,
    },
    session: {
        cookieCache: {
            enabled: true,
            maxAge: 60 * 60 * 24,
        },
    },
    plugins: [expo()],
});
