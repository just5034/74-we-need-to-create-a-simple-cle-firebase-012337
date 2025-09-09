import { z } from "zod";

export const reportSchema = z.object({
  issueType: z.string().min(1, { message: "Please select an issue type." }),
  location: z.string().min(10, { message: "Please provide a detailed location of at least 10 characters." }),
  description: z.string().min(20, { message: "Please describe the issue in at least 20 characters." }),
  name: z.string().optional(),
  contact: z.string().optional(),
});
