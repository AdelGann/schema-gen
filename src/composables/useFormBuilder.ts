import { ref, computed } from 'vue';

export type NodeType = 'row' | 'column' | 'text' | 'textarea' | 'checkbox' | 'table';

export interface FormNode {
    id: string;
    type: NodeType;
    label?: string;
    name?: string;
    placeholder?: string;
    required?: boolean;
    children?: FormNode[];
    props: Record<string, any>;
    rows?: number;
    cols?: number;
    tableData?: string[][];
    labelKey?: string;
    collectionKey?: string;
    headersKey?: string;
    tableColumns?: { header: string; key: string }[];
}

export interface FormSchema {
    title: string;
    description: string;
    root: FormNode; // Root is usually a column or a wrapper
}

// Initial state: A single column container
const schema = ref<FormSchema>({
    title: 'Untitled Template',
    description: '',
    root: {
        id: 'root',
        type: 'column',
        children: [],
        props: { class: 'w-full h-full gap-4' }
    }
});

const selectedNodeId = ref<string | null>(null);

export function useFormBuilder() {

    // Helper to find a node by ID
    function findNode(root: FormNode, id: string): FormNode | null {
        if (root.id === id) return root;
        if (root.children) {
            for (const child of root.children) {
                const found = findNode(child, id);
                if (found) return found;
            }
        }
        return null;
    }

    // Helper to find parent of a node
    function findParent(root: FormNode, id: string): FormNode | null {
        if (!root.children) return null;
        for (const child of root.children) {
            if (child.id === id) return root;
            const found = findParent(child, id);
            if (found) return found;
        }
        return null;
    }

    const selectedNode = computed(() => {
        if (!selectedNodeId.value) return null;
        return findNode(schema.value.root, selectedNodeId.value);
    });

    function addNode(type: NodeType, parentId: string = 'root', extraData?: any) {
        const id = crypto.randomUUID();
        const newNode: FormNode = {
            id,
            type,
            props: {}
        };

        if (type === 'row') {
            newNode.children = [];
            newNode.props = { class: 'flex flex-row gap-4 w-full' };
            newNode.label = 'Fila';
        } else if (type === 'column') {
            newNode.children = [];
            newNode.props = { class: 'flex flex-col gap-4 w-full' };
            newNode.label = 'Columna';
        } else if (type === 'table') {
            newNode.rows = extraData?.rows || 3;
            newNode.cols = extraData?.cols || 3;
            newNode.props = { class: 'w-full border-collapse border border-gray-300' };
            newNode.label = 'Tabla';
            // Initialize empty table data
            newNode.tableData = Array(newNode.rows).fill('').map(() => Array(newNode.cols).fill(''));
        } else {
            // Fields
            const labels: Record<string, string> = {
                text: 'Texto',
                textarea: 'Área de Texto',
                checkbox: 'Casilla',
            };
            newNode.label = labels[type] || `Nuevo ${type}`;
            newNode.name = `campo_${id.slice(0, 8)}`;
            if (type === 'text' || type === 'textarea') {
                newNode.placeholder = 'Ingrese texto...';
            }
        }

        let parent = findNode(schema.value.root, parentId);

        // If parent is not found or is not a container (no children array), try to find its parent
        if (parent && !parent.children) {
            const realParent = findParent(schema.value.root, parentId);
            if (realParent) {
                parent = realParent;
            }
        }

        if (parent && parent.children) {
            parent.children.push(newNode);
            selectedNodeId.value = id;
        }
    }

    function removeNode(id: string) {
        if (id === 'root') return; // Cannot remove root
        const parent = findParent(schema.value.root, id);
        if (parent && parent.children) {
            const index = parent.children.findIndex(n => n.id === id);
            if (index !== -1) {
                parent.children.splice(index, 1);
                if (selectedNodeId.value === id) {
                    selectedNodeId.value = null;
                }
            }
        }
    }

    function selectNode(id: string) {
        selectedNodeId.value = id;
    }

    return {
        schema,
        selectedNodeId,
        selectedNode,
        addNode,
        removeNode,
        selectNode
    };
}
