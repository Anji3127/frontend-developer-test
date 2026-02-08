import { useState } from 'react';
import { TreeView } from './components/TreeView/TreeView';
import { KanbanBoard } from './components/Kanban/KanbanBoard';

function App() {
  const [view, setView] = useState<'tree' | 'kanban'>('tree');

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <nav style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button onClick={() => setView('tree')} disabled={view === 'tree'}>Question 1: Tree View</button>
        <button onClick={() => setView('kanban')} disabled={view === 'kanban'}>Question 2: Kanban</button>
      </nav>
      
      <hr />
      
      {view === 'tree' ? <TreeView /> : <KanbanBoard />}
    </div>
  );
}

export default App;