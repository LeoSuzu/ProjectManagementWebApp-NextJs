import { prisma } from "@/lib/prisma";
import type {
  AutomationAction,
  AutomationTrigger,
  TaskPriority,
  TaskStatus,
} from "@/app/generated/prisma/enums";

// JobWizard automation engine.
// Fired from task API routes after a task is created or updated.
// Rules live in AutomationRule (per project): trigger + optional conditions
// -> action + actionParams. Every executed rule writes an ActivityLog entry;
// notify-actions additionally create Notification rows.

export type AutomationEvent = {
  trigger: AutomationTrigger;
  actorId: string | null;
  task: {
    id: string;
    name: string;
    status: TaskStatus;
    priority: TaskPriority;
    projectId: string;
    assignedToId: string | null;
  };
  /** Previous status when trigger is TASK_STATUS_CHANGED. */
  fromStatus?: TaskStatus;
};

type RuleConditions = {
  toStatus?: TaskStatus;
  fromStatus?: TaskStatus;
  priority?: TaskPriority;
};

type RuleActionParams = {
  status?: TaskStatus;
  priority?: TaskPriority;
  userId?: string;
  message?: string;
};

function conditionsMatch(conditions: RuleConditions | null, event: AutomationEvent) {
  if (!conditions) return true;
  if (conditions.toStatus && event.task.status !== conditions.toStatus) return false;
  if (conditions.fromStatus && event.fromStatus !== conditions.fromStatus) return false;
  if (conditions.priority && event.task.priority !== conditions.priority) return false;
  return true;
}

async function notify(userId: string, title: string, body: string, link: string) {
  await prisma.notification.create({
    data: { userId, title, body, link },
  });
}

async function logActivity(
  event: AutomationEvent,
  ruleName: string,
  message: string,
) {
  await prisma.activityLog.create({
    data: {
      projectId: event.task.projectId,
      taskId: event.task.id,
      actorId: event.actorId,
      type: "AUTOMATION",
      message: `[${ruleName}] ${message}`,
    },
  });
}

async function executeAction(
  action: AutomationAction,
  params: RuleActionParams,
  event: AutomationEvent,
  ruleName: string,
) {
  const taskLink = `/projects/${event.task.projectId}/board`;

  switch (action) {
    case "SET_STATUS": {
      if (!params.status || params.status === event.task.status) return;
      await prisma.task.update({
        where: { id: event.task.id },
        data: { status: params.status },
      });
      await logActivity(event, ruleName, `Status set to ${params.status}`);
      return;
    }
    case "SET_PRIORITY": {
      if (!params.priority || params.priority === event.task.priority) return;
      await prisma.task.update({
        where: { id: event.task.id },
        data: { priority: params.priority },
      });
      await logActivity(event, ruleName, `Priority set to ${params.priority}`);
      return;
    }
    case "ASSIGN_TO_USER": {
      if (!params.userId || params.userId === event.task.assignedToId) return;
      const user = await prisma.user.findUnique({
        where: { id: params.userId },
        select: { id: true },
      });
      if (!user) return;
      await prisma.task.update({
        where: { id: event.task.id },
        data: { assignedToId: params.userId },
      });
      await notify(
        params.userId,
        "Task assigned to you",
        `Automation assigned "${event.task.name}" to you.`,
        taskLink,
      );
      await logActivity(event, ruleName, `Task assigned via automation`);
      return;
    }
    case "NOTIFY_ASSIGNEE": {
      if (!event.task.assignedToId) return;
      await notify(
        event.task.assignedToId,
        params.message || "Task update",
        `"${event.task.name}" — ${params.message || "your task changed."}`,
        taskLink,
      );
      await logActivity(event, ruleName, "Assignee notified");
      return;
    }
    case "NOTIFY_USER": {
      if (!params.userId) return;
      await notify(
        params.userId,
        params.message || "Task update",
        `"${event.task.name}" — ${params.message || "task changed."}`,
        taskLink,
      );
      await logActivity(event, ruleName, "User notified");
      return;
    }
  }
}

/**
 * Run all enabled automation rules for the event's project + trigger.
 * Fire-and-forget safe: never throws (logs and continues), so API routes
 * can await it without wrapping in try/catch.
 */
export async function runAutomations(event: AutomationEvent) {
  try {
    const rules = await prisma.automationRule.findMany({
      where: {
        projectId: event.task.projectId,
        trigger: event.trigger,
        enabled: true,
      },
    });

    for (const rule of rules) {
      try {
        if (!conditionsMatch(rule.conditions as RuleConditions | null, event)) {
          continue;
        }
        await executeAction(
          rule.action,
          (rule.actionParams as RuleActionParams | null) ?? {},
          event,
          rule.name,
        );
      } catch (error) {
        console.error(`automation rule ${rule.id} failed`, error);
      }
    }
  } catch (error) {
    console.error("runAutomations failed", error);
  }
}

/** Write a plain (non-automation) activity entry. Never throws. */
export async function recordActivity(input: {
  projectId?: string | null;
  taskId?: string | null;
  actorId?: string | null;
  type: string;
  message: string;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        projectId: input.projectId ?? null,
        taskId: input.taskId ?? null,
        actorId: input.actorId ?? null,
        type: input.type,
        message: input.message,
      },
    });
  } catch (error) {
    console.error("recordActivity failed", error);
  }
}
