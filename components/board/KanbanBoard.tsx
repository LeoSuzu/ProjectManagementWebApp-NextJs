"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";

export type BoardTask = {
  id: string;
  name: string;
  status: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  dueDate: string | null;
  order: number;
  labels: string[];
  projectId: string;
  projectName?: string;
  assignee: { id: string; name: string | null; email: string } | null;
};

const COLUMNS: { key: string; title: string; dot: string }[] = [
  { key: "BACKLOG", title: "Backlog", dot: "#94a3b8" },
  { key: "TODO", title: "To do", dot: "#22d3ee" },
  { key: "IN_PROGRESS", title: "In progress", dot: "#a78bfa" },
  { key: "IN_REVIEW", title: "In review", dot: "#fbbf24" },
  { key: "DONE", title: "Done", dot: "#34d399" },
];

function initials(name: string | null, email: string) {
  const src = name || email;
  return src
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function TaskCardInner({ task, showProject }: { task: BoardTask; showProject: boolean }) {
  const overdue =
    task.dueDate && task.status !== "DONE"
      ? new Date(task.dueDate) < new Date()
      : false;

  return (
    <>
      <div className="task-card-title">{task.name}</div>
      <div className="task-card-meta">
        <span className={`priority-chip priority-${task.priority}`}>
          {task.priority}
        </span>
        {task.labels.slice(0, 3).map((l) => (
          <span key={l} className="label-chip">
            {l}
          </span>
        ))}
        {task.dueDate ? (
          <span className={`due-chip ${overdue ? "overdue" : ""}`}>
            {overdue ? "⚠ " : "📅 "}
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        ) : null}
        {showProject && task.projectName ? (
          <span className="due-chip">· {task.projectName}</span>
        ) : null}
        {task.assignee ? (
          <span
            className="avatar-dot"
            title={task.assignee.name || task.assignee.email}
            style={{ marginLeft: "auto" }}
          >
            {initials(task.assignee.name, task.assignee.email)}
          </span>
        ) : null}
      </div>
    </>
  );
}

function SortableTaskCard({
  task,
  showProject,
}: {
  task: BoardTask;
  showProject: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id, data: { type: "task", task } });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : 1,
      }}
      className="task-card"
      {...attributes}
      {...listeners}
    >
      <TaskCardInner task={task} showProject={showProject} />
    </div>
  );
}

function Column({
  column,
  tasks,
  showProject,
  isOver,
}: {
  column: (typeof COLUMNS)[number];
  tasks: BoardTask[];
  showProject: boolean;
  isOver: boolean;
}) {
  const { setNodeRef } = useDroppable({
    id: column.key,
    data: { type: "column", status: column.key },
  });

  return (
    <div ref={setNodeRef} className={`board-col ${isOver ? "drag-over" : ""}`}>
      <div className="board-col-head">
        <span className="board-col-title">
          <span className="board-col-dot" style={{ background: column.dot }} />
          {column.title}
        </span>
        <span className="board-col-count">{tasks.length}</span>
      </div>
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        {tasks.map((task) => (
          <SortableTaskCard key={task.id} task={task} showProject={showProject} />
        ))}
      </SortableContext>
    </div>
  );
}

export default function KanbanBoard({
  initialTasks,
  showProject = false,
}: {
  initialTasks: BoardTask[];
  showProject?: boolean;
}) {
  const [tasks, setTasks] = useState<BoardTask[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<BoardTask | null>(null);
  const [overColumn, setOverColumn] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const byColumn = useMemo(() => {
    const map = new Map<string, BoardTask[]>();
    for (const col of COLUMNS) map.set(col.key, []);
    for (const t of [...tasks].sort((a, b) => a.order - b.order)) {
      map.get(t.status)?.push(t);
    }
    return map;
  }, [tasks]);

  function resolveTargetColumn(e: DragOverEvent | DragEndEvent): string | null {
    const over = e.over;
    if (!over) return null;
    const data = over.data.current as
      | { type: "column"; status: string }
      | { type: "task"; task: BoardTask }
      | undefined;
    if (!data) return null;
    return data.type === "column" ? data.status : data.task.status;
  }

  function handleDragStart(e: DragStartEvent) {
    const data = e.active.data.current as { task?: BoardTask } | undefined;
    setActiveTask(data?.task ?? null);
  }

  function handleDragOver(e: DragOverEvent) {
    setOverColumn(resolveTargetColumn(e));
  }

  async function handleDragEnd(e: DragEndEvent) {
    setOverColumn(null);
    const task = activeTask;
    setActiveTask(null);
    if (!task) return;

    const targetStatus = resolveTargetColumn(e);
    if (!targetStatus) return;

    // Compute new order: append after the last card of the target column
    // (or between neighbours when dropped on a card).
    const columnTasks = (byColumn.get(targetStatus) ?? []).filter(
      (t) => t.id !== task.id,
    );
    let newOrder: number;
    const overData = e.over?.data.current as
      | { type: "task"; task: BoardTask }
      | { type: "column" }
      | undefined;

    if (overData?.type === "task") {
      const overTask = (overData as { task: BoardTask }).task;
      const idx = columnTasks.findIndex((t) => t.id === overTask.id);
      const before = columnTasks[idx - 1];
      newOrder = before
        ? (before.order + overTask.order) / 2
        : overTask.order - 500;
    } else {
      const last = columnTasks[columnTasks.length - 1];
      newOrder = (last?.order ?? 0) + 1000;
    }

    if (task.status === targetStatus && task.order === newOrder) return;

    const previous = tasks;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id ? { ...t, status: targetStatus, order: newOrder } : t,
      ),
    );

    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: targetStatus, order: newOrder }),
    }).catch(() => null);

    if (!res || !res.ok) {
      setTasks(previous);
      toast.error("Could not move task. Reverted.");
    } else if (task.status !== targetStatus) {
      toast.success(
        `"${task.name}" → ${COLUMNS.find((c) => c.key === targetStatus)?.title}`,
      );
    }
  }

  return (
    <div className="board-wrap">
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setActiveTask(null);
          setOverColumn(null);
        }}
      >
        <div className="board">
          {COLUMNS.map((col) => (
            <Column
              key={col.key}
              column={col}
              tasks={byColumn.get(col.key) ?? []}
              showProject={showProject}
              isOver={overColumn === col.key}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? (
            <div className="task-card dragging">
              <TaskCardInner task={activeTask} showProject={showProject} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
