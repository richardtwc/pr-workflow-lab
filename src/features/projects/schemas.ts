import { z } from "zod";

const projectName = z
  .string()
  .trim()
  .min(1, "Name is required.")
  .max(80, "Name must be 80 characters or fewer.");

const projectDescription = z
  .string()
  .trim()
  .max(500, "Description must be 500 characters or fewer.")
  .nullable()
  .optional();

export const projectIdSchema = z.string().min(1).max(64);

export const createProjectSchema = z
  .object({
    name: projectName,
    description: projectDescription,
  })
  .strict();

export const updateProjectSchema = z
  .object({
    name: projectName.optional(),
    description: projectDescription,
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
