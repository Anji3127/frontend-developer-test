import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Plus, Trash, Edit2, Folder, File } from 'lucide-react';

// Types
interface TreeNode {
  id: string;
  name: string;
  children?: TreeNode[];
  hasChildren?: boolean; // For lazy loading simulation
}

const initialData: TreeNode[] = [
  { id: '1', name: 'Level A', hasChildren: true },
  { id: '2', name: 'Level B', children: [] },
];

export const TreeView: React.FC = () => {
  const [treeData, setTreeData] = useState<TreeNode[]>(initialData);

  // Helper to find and update a node recursively
  const updateNode = (nodes: TreeNode[], id: string, transform: (node: TreeNode) => TreeNode): TreeNode[] => {
    return nodes.map((node) => {
      if (node.id === id) return transform(node);
      if (node.children) {
        return { ...node, children: updateNode(node.children, id, transform) };
      }
      return node;
    });
  };

  // Helper to remove a node
  const removeNode = (nodes: TreeNode[], id: string): TreeNode[] => {
    return nodes
      .filter((node) => node.id !== id)
      .map((node) => ({
        ...node,
        children: node.children ? removeNode(node.children, id) : undefined,
      }));
  };

  const handleToggle = async (node: TreeNode) => {
    // Lazy Loading Logic [cite: 26, 28]
    if (node.hasChildren && !node.children) {
      // Simulate API call
      const fakeChildren: TreeNode[] = [
        { id: `${node.id}-1`, name: `Child of ${node.name}`, children: [] },
        { id: `${node.id}-2`, name: `Child of ${node.name} II`, children: [] }
      ];
      
      // Update state with new children
      setTreeData((prev) => 
        updateNode(prev, node.id, (n) => ({ ...n, children: fakeChildren }))
      );
    }
  };

  const handleAdd = (parentId: string) => {
    const name = prompt("Enter node name:"); // [cite: 18]
    if (!name) return;
    
    const newNode: TreeNode = { id: Date.now().toString(), name, children: [] };
    
    setTreeData((prev) => 
      updateNode(prev, parentId, (node) => ({
        ...node,
        children: [...(node.children || []), newNode]
      }))
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this node and its children?")) { // [cite: 21]
      setTreeData((prev) => removeNode(prev, id));
    }
  };

  const handleEdit = (id: string) => {
    const newName = prompt("Enter new name:"); // [cite: 31]
    if (newName) {
      setTreeData((prev) => updateNode(prev, id, (n) => ({ ...n, name: newName })));
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', border: '1px solid #ddd' }}>
      <h3>Tree View</h3>
      {treeData.map((node) => (
        <TreeNodeItem 
          key={node.id} 
          node={node} 
          onToggle={handleToggle}
          onAdd={handleAdd}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      ))}
    </div>
  );
};

// Recursive Component
const TreeNodeItem: React.FC<{
  node: TreeNode;
  onToggle: (node: TreeNode) => void;
  onAdd: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}> = ({ node, onToggle, onAdd, onDelete, onEdit }) => {
  const [expanded, setExpanded] = useState(false);

  const handleExpand = () => {
    setExpanded(!expanded);
    if (!expanded) onToggle(node); // Trigger lazy load if needed
  };

  return (
    <div style={{ marginLeft: '20px', marginTop: '5px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        {/* Expand Icon [cite: 15] */}
        <button onClick={handleExpand} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        
        <span onDoubleClick={() => onEdit(node.id)} style={{ cursor: 'pointer', fontWeight: 'bold' }}>
          {node.name}
        </span>

        {/* Action Buttons */}
        <button onClick={() => onAdd(node.id)} title="Add Child"><Plus size={14} /></button>
        <button onClick={() => onEdit(node.id)} title="Edit"><Edit2 size={14} /></button>
        <button onClick={() => onDelete(node.id)} title="Delete"><Trash size={14} color="red" /></button>
      </div>

      {expanded && node.children && (
        <div style={{ borderLeft: '1px dashed #ccc', marginLeft: '7px' }}>
          {node.children.map((child) => (
            <TreeNodeItem 
              key={child.id} 
              node={child} 
              onToggle={onToggle}
              onAdd={onAdd} 
              onDelete={onDelete} 
              onEdit={onEdit} 
            />
          ))}
        </div>
      )}
    </div>
  );
};