import env from "./env.config";

const otherHosts = env.ALLOWED_HOSTS?.split(",") || [];

const whitelist = ["https://unitrade.com"];

export const corsOptions = {
  origin: function originFn(
    origin: string | undefined,
    callback: (a: Error | null, b?: boolean) => void
  ) {
    if (
      !origin ||
      whitelist.indexOf(origin) !== -1 ||
      otherHosts.indexOf(origin) !== -1
    ) {
      callback(null, true);
    } else {
      const normalizedOrigin = origin.toLowerCase().replace(/\/$/, "");
      const allowed =
        whitelist
          .map((o) => o.toLowerCase().replace(/\/$/, ""))
          .includes(normalizedOrigin) ||
        otherHosts
          .map((o) => o.toLowerCase().replace(/\/$/, ""))
          .includes(normalizedOrigin);

      if (allowed) {
        callback(null, true);
      } else {
        console.error(`Blocked by CORS: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      }
    }
  },
  preflightContinue: true,
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "x-client-type",
    "Cache-Control",
  ],
  maxAge: 300,
};
