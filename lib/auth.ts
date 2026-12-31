import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongoURI = process.env.MONGODB_URI;
const databaseName = process.env.DATABASE;

if (!mongoURI) {
  throw new Error("MONGODB_URI is not configured.");
}

const client = new MongoClient(mongoURI);
const db = client.db(databaseName);

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

export const auth = betterAuth({
  // Environment (BETTER_AUTH_SECRET / BETTER_AUTH_URL)
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  // Database
  database: mongodbAdapter(db, {
    client,
  }),

  plugins: [jwt()],

  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },

  // Enabled Methods
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  // Optional Google OAuth (enabled automatically when credentials are configured)
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),

  // User Data Fields
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "patient",
        input: true,
      },

      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },

      // Managed by the verified Express /users/me endpoint, not Better Auth input endpoints.
      phone: {
        type: "string",
        required: false,
        input: false,
      },

      bio: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },

  // Public sign-up can create patient or operator accounts only.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === "operator" ? "operator" : "patient",
          },
        }),
      },
    },
  },
});
