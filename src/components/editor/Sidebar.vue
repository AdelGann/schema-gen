<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { useFormBuilder } from '@/composables/useFormBuilder';
import { Type, AlignLeft, CheckSquare, Layout, Columns } from 'lucide-vue-next';
import TableSelector from './TableSelector.vue';
import draggable from 'vuedraggable';

const { addNode, selectedNodeId } = useFormBuilder();

function handleAdd(type: any, extraData?: any) {
  addNode(type, selectedNodeId.value || 'root', extraData);
}

function handleTableSelect(rows: number, cols: number) {
  handleAdd('table', { rows, cols });
}

const layoutComponents = [
  { type: 'row', label: 'Row', icon: Layout },
  { type: 'column', label: 'Column', icon: Columns },
];

const contentComponents = [
  { type: 'text', label: 'Text Input', icon: Type },
  { type: 'textarea', label: 'Textarea', icon: AlignLeft },
  { type: 'checkbox', label: 'Checkbox', icon: CheckSquare },
];

function cloneComponent(item: any) {
  return {
    type: item.type,
    isNew: true // Flag to identify new items
  };
}
</script>

<template>
  <div class="p-4 flex flex-col gap-6">
    <div>
      <h3 class="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-2">Diseño</h3>
      <draggable
        :list="layoutComponents"
        :group="{ name: 'g1', pull: 'clone', put: false }"
        :clone="cloneComponent"
        item-key="type"
        class="grid grid-cols-1 gap-2"
      >
        <template #item="{ element }">
          <Button
            variant="outline"
            class="justify-start gap-2 w-full cursor-grab active:cursor-grabbing"
            @click="handleAdd(element.type)"
          >
            <component :is="element.icon" class="w-4 h-4" />
            {{ element.label }}
          </Button>
        </template>
      </draggable>
      <div class="mt-2">
         <TableSelector @select="handleTableSelect" />
      </div>
    </div>

    <div>
      <h3 class="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-2">Contenido</h3>
      <draggable
        :list="contentComponents"
        :group="{ name: 'g1', pull: 'clone', put: false }"
        :clone="cloneComponent"
        item-key="type"
        class="grid grid-cols-1 gap-2"
      >
        <template #item="{ element }">
          <Button
            variant="outline"
            class="justify-start gap-2 w-full cursor-grab active:cursor-grabbing"
            @click="handleAdd(element.type)"
          >
            <component :is="element.icon" class="w-4 h-4" />
            {{ element.label }}
          </Button>
        </template>
      </draggable>
    </div>
    
    <div class="text-xs text-muted-foreground mt-auto">
      <p>Arrastra elementos al lienzo o haz clic para añadir al contenedor seleccionado.</p>
    </div>
  </div>
</template>


