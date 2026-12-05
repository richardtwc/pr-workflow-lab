import { z } from "zod";

export const taskStatuses = ["TODO", "IN_PROGRESS", "DONE"] as const;
export const taskPriorities = ["LOW", "MEDIUM", "HIGH"] as const;

export const taskStatusSchema = z.enum(taskStatuses);
export const taskPrioritySchema = z.enum(taskPriorities);

export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type TaskPriority = z.infer<typeof taskPrioritySchema>;

export const taskIdSchema = z.string().min(1).max(64);

const taskTitle = z
  .string()
  .trim()
  .min(1, "Title is required.")
  .max(120, "Title must be 120 characters or fewer.");

const taskDescription = z
  .string()
  .trim()
  .max(1000, "Description must be 1000 characters or fewer.")
  .nullable()
  .optional();

const taskDueDate = z.coerce.date().nullable().optional();

const taskFields = {
  title: taskTitle,
  description: taskDescription,
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  dueDate: taskDueDate,
};

export const createTaskSchema = z
  .object({
    ...taskFields,
    status: taskStatusSchema.default("TODO"),
    priority: taskPrioritySchema.default("MEDIUM"),
  })
  .strict();

export const updateTaskSchema = z
  .object(taskFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

export const taskFilterSchema = z
  .object({
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    q: z.string().trim().max(120).optional(),
  })
  .strict();

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskFilters = z.infer<typeof taskFilterSchema>;
