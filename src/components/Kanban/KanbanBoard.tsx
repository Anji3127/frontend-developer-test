import React, { useState } from 'react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core'; 
import { Plus, X } from 'lucide-react';

// Types [cite: 85]
type TaskStatus = 'Todo' | 'InProgress' | 'Done';

interface Task {
  id: string;
  content: string;
  status: TaskStatus;
}

const initialTasks: Task[] = [
  { id: '1', content: 'Create project plan', status: 'Todo' }, // [cite: 94]
  { id: '2', content: 'Implement Auth', status: 'InProgress' },
  { id: '3', content: 'Organize Repo', status: 'Done' },
];

export const KanbanBoard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  // Add Card [cite: 71]
  const addTask = (status: TaskStatus) => {
    const content = prompt("Enter card title:");
    if (!content) return;
    const newTask: Task = { id: Date.now().toString(), content, status };
    setTasks([...tasks, newTask]);
  };

  // Delete Card [cite: 72]
  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  // Drag and Drop Logic 
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
  };

  return (
    <div style={{ padding: '20px' }}>
      <h3>Kanban Board</h3>
      <DndContext onDragEnd={handleDragEnd}>
        {/* Responsive Layout [cite: 80] */}
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <KanbanColumn id="Todo" title="Todo" tasks={tasks.filter(t => t.status === 'Todo')} onAdd={() => addTask('Todo')} onDelete={deleteTask} />
          <KanbanColumn id="InProgress" title="In Progress" tasks={tasks.filter(t => t.status === 'InProgress')} onAdd={() => addTask('InProgress')} onDelete={deleteTask} />
          <KanbanColumn id="Done" title="Done" tasks={tasks.filter(t => t.status === 'Done')} onAdd={() => addTask('Done')} onDelete={deleteTask} />
        </div>
      </DndContext>
    </div>
  );
};

// Column Component
const KanbanColumn: React.FC<{ id: string; title: string; tasks: Task[]; onAdd: () => void; onDelete: (id: string) => void }> = ({ id, title, tasks, onAdd, onDelete }) => {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div 
      ref={setNodeRef} 
      style={{ 
        background: '#f4f4f4', 
        padding: '16px', 
        borderRadius: '8px', 
        minWidth: '250px',
        flex: '1 1 250px' // Flex grow/shrink for responsiveness [cite: 80]
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h4 style={{ margin: 0 }}>{title}</h4>
        <button onClick={onAdd}><Plus size={16}/></button>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '200px' }}>
        {tasks.map((task) => (
          <KanbanCard key={task.id} task={task} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
};

// Card Component (Draggable)
const KanbanCard: React.FC<{ task: Task; onDelete: (id: string) => void }> = ({ task, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: 'white',
        padding: '10px',
        borderRadius: '4px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}
      {...listeners}
      {...attributes}
    >
      <span>{task.content}</span>
      {/* Delete Icon [cite: 72] */}
      <button onMouseDown={(e) => { e.stopPropagation(); onDelete(task.id); }} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
        <X size={14} color="red" />
      </button>
    </div>
  );
};