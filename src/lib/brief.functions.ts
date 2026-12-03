import { createServerFn } from "@tanstack/react-start";

import { analyzeBriefRequest } from "./brief.server";
import { briefInputSchema } from "./brief-validation";

export const analyzeBrief = createServerFn({ method: "POST" })
  .inputValidator((input) => briefInputSchema.parse(input))
  .handler(async ({ data }) => analyzeBriefRequest(data.request));