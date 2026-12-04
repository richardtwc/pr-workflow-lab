import { PrismaPg } from "@prisma/adapter-pg";
import { config as loadEnv } from "dotenv";

import {
  PrismaClient,
  Priority,
  TaskStatus,
} from "../src/generated/prisma/client";

loadEnv({ path: ".env.local" });
loadEnv();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const clerkId = process.env.SEED_CLERK_USER_ID?.trim();

  if (!clerkId) {
    console.log(
      "SEED_CLERK_USER_ID is not set; skipping demo data. Set it to your Clerk user id to seed a project.",
    );
    return;
  }

  const email =
    process.env.SEED_USER_EMAIL?.trim() || `${clerkId}@taskflow.local`;

  const user = await prisma.user.upsert({
    where: { clerkId },
    update: { email },
    create: {
      clerkId,
      email,
      name: "TaskFlow demo user",
    },
  });

  const project = await prisma.project.upsert({
    where: {
      ownerId_name: {
        ownerId: user.id,
        name: "TaskFlow demo",
      },
    },
    update: {},
    create: {
      name: "TaskFlow demo",
      description: "A seeded project for exploring the task board.",
      ownerId: user.id,
    },
  });

  const existingTasks = await prisma.task.count({
    where: { projectId: project.id },
  });

  if (existingTasks === 0) {
    await prisma.task.createMany({
      data: [
        {
          title: "Review the PR workflow",
          description: "Read AGENTS.md and docs/workflow.md.",
          priority: Priority.HIGH,
          status: TaskStatus.DONE,
          projectId: project.id,
          createdById: user.id,
        },
        {
          title: "Add a project of your own",
          description: "Use the dashboard create-project flow.",
          priority: Priority.MEDIUM,
          status: TaskStatus.IN_PROGRESS,
          projectId: project.id,
          createdById: user.id,
        },
        {
          title: "Move a task across the board",
          description: "Try the optimistic Zustand update and rollback.",
          priority: Priority.LOW,
          status: TaskStatus.TODO,
          projectId: project.id,
          createdById: user.id,
        },
      ],
    });
  }

  console.log(`Seeded "${project.name}" for ${user.email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
