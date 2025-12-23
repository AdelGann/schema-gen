<script setup lang="ts">
import { type FormNode, useFormBuilder } from '@/composables/useFormBuilder';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import draggable from 'vuedraggable';

const props = defineProps<{
  node: FormNode;
}>();

const { selectedNodeId, selectNode } = useFormBuilder();

function handleClick(e: Event) {
  e.stopPropagation(); // Prevent bubbling to parent containers
  selectNode(props.node.id);
}

function handleChange(evt: any) {
  if (evt.added) {
    const element = evt.added.element;
    // If it's a new item from sidebar (marked with isNew), we need to initialize it properly
    // However, vuedraggable might have already inserted the cloned object.
    // We need to replace it with a proper FormNode if it's just a raw object from sidebar.
    
    if (element.isNew) {
      // It's a raw item from sidebar. We need to "hydrate" it into a full node.
      // But we can't easily replace it in-place inside the array without reactivity issues if we modify props.node.children directly here?
      // Actually v-model handles it. But we need to update the object properties.
      
      // Let's generate a proper node
      const id = crypto.randomUUID();
      const type = element.type;
      
      // Mutate the element in place to become a valid node
      element.id = id;
      delete element.isNew;
      element.props = {};
      
      if (type === 'row') {
        element.children = [];
        element.props = { class: 'flex flex-row gap-4 w-full' };
        element.label = 'Row';
      } else if (type === 'column') {
        element.children = [];
        element.props = { class: 'flex flex-col gap-4 w-full' };
        element.label = 'Column';
      } else if (type === 'table') {
         // Default table if dragged
        element.rows = 3;
        element.cols = 3;
        element.props = { class: 'w-full border-collapse border border-gray-300' };
        element.label = 'Tabla';
        element.tableData = Array(3).fill('').map(() => Array(3).fill(''));
      } else {
        // Fields
        element.label = `New ${type}`;
        element.name = `field_${id.slice(0, 8)}`;
        if (type === 'text' || type === 'textarea') {
          element.placeholder = 'Enter text...';
        }
      }
      
      selectNode(id);
    }
  }
}
</script>

<template>
  <div
    @click="handleClick"
    :class="cn(
      'transition-all cursor-pointer relative',
      node.type === 'row' || node.type === 'column' || node.type === 'table' ? 'min-h-[50px] p-4 border-2 border-dashed rounded-md' : 'p-2 rounded-md border-2 border-transparent',
      selectedNodeId === node.id ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border/50 hover:border-primary/30',
      node.props?.class // Apply custom classes from props
    )"
  >
    <!-- Label for containers to identify them -->
    <div v-if="(node.type === 'row' || node.type === 'column') && selectedNodeId === node.id" 
         class="absolute -top-3 left-2 bg-primary text-primary-foreground text-[10px] px-1 rounded">
      {{ node.type }}
    </div>

    <!-- Render Children for Containers -->
    <template v-if="node.children">
      <draggable 
        v-model="node.children" 
        item-key="id"
        :class="cn(
          'min-h-[50px] p-2 border border-dashed border-transparent hover:border-primary/20 rounded transition-colors',
          node.type === 'row' ? 'flex flex-row gap-4 w-full' : 'flex flex-col gap-4 w-full'
        )"
        :group="{ name: 'g1', put: true, pull: true }"
        animation="200"
        ghost-class="ghost"
        @change="handleChange"
      >
        <template #item="{ element }">
          <NodeRenderer :node="element" />
        </template>
      </draggable>
      
      <div v-if="node.children.length === 0" class="text-xs text-muted-foreground text-center w-full py-2 pointer-events-none">
        Empty {{ node.type }}
      </div>
    </template>

    <!-- Render Fields and Tables -->
    <div v-else class="space-y-2" :class="{ 'pointer-events-none': node.type !== 'table' }">
      <Label v-if="node.label">{{ node.label }} <span v-if="node.required" class="text-destructive">*</span></Label>
      
      <Input v-if="node.type === 'text'" :placeholder="node.placeholder" disabled />
      
      <Textarea v-else-if="node.type === 'textarea'" :placeholder="node.placeholder" disabled />
      
      <div v-else-if="node.type === 'checkbox'" class="flex items-center space-x-2">
        <Checkbox disabled />
        <label class="text-sm font-medium leading-none opacity-70">
          {{ node.label }}
        </label>
      </div>

      <div v-else-if="node.type === 'table'" class="w-full overflow-auto">
        <table :class="cn('w-full border-collapse border border-border', node.props?.class)">
          <thead v-if="node.collectionKey || node.headersKey">
            <tr v-if="node.headersKey">
               <!-- Dynamic Headers Visualization -->
               <th class="border border-border p-2 text-left bg-muted/50 font-semibold" v-text="'{{this}}'"></th>
               <th class="border border-border p-2 text-left bg-muted/50 font-semibold" v-text="'{{this}}'"></th>
               <th class="border border-border p-2 text-left bg-muted/50 font-semibold" v-text="'{{this}}'"></th>
            </tr>
            <tr v-else-if="node.tableColumns && node.tableColumns.length > 0">
              <th v-for="(col, index) in node.tableColumns" :key="index" class="border border-border p-2 text-left bg-muted/50 font-semibold">
                {{ col.header }}
              </th>
            </tr>
            <tr v-else>
               <th class="border border-border p-2 text-left bg-muted/50 font-semibold">Columna 1</th>
               <th class="border border-border p-2 text-left bg-muted/50 font-semibold">Columna 2</th>
               <th class="border border-border p-2 text-left bg-muted/50 font-semibold">Columna 3</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="node.collectionKey">
               <tr v-if="node.headersKey">
                 <!-- Dynamic Body for Dynamic Headers -->
                 <td class="border border-border p-2 min-w-[50px] min-h-[30px] font-mono text-xs text-muted-foreground" v-text="'{{lookup .. this}}'"></td>
                 <td class="border border-border p-2 min-w-[50px] min-h-[30px] font-mono text-xs text-muted-foreground" v-text="'{{lookup .. this}}'"></td>
                 <td class="border border-border p-2 min-w-[50px] min-h-[30px] font-mono text-xs text-muted-foreground" v-text="'{{lookup .. this}}'"></td>
               </tr>
               <tr v-else-if="node.tableColumns && node.tableColumns.length > 0">
                 <td v-for="(col, index) in node.tableColumns" :key="index" class="border border-border p-2 min-w-[50px] min-h-[30px] font-mono text-xs text-muted-foreground" v-text="'{{this.' + col.key + '}}'">
                 </td>
               </tr>
               <tr v-else>
                 <td class="border border-border p-2 min-w-[50px] min-h-[30px] font-mono text-xs text-muted-foreground" v-text="'{{this.key1}}'"></td>
                 <td class="border border-border p-2 min-w-[50px] min-h-[30px] font-mono text-xs text-muted-foreground" v-text="'{{this.key2}}'"></td>
                 <td class="border border-border p-2 min-w-[50px] min-h-[30px] font-mono text-xs text-muted-foreground" v-text="'{{this.key3}}'"></td>
               </tr>
               
               <tr v-for="i in 2" :key="i" class="opacity-50">
                 <template v-if="node.headersKey">
                    <td class="border border-border p-2 min-w-[50px] min-h-[30px]"></td>
                    <td class="border border-border p-2 min-w-[50px] min-h-[30px]"></td>
                    <td class="border border-border p-2 min-w-[50px] min-h-[30px]"></td>
                 </template>
                 <template v-else-if="node.tableColumns && node.tableColumns.length > 0">
                    <td v-for="(col, index) in node.tableColumns" :key="index" class="border border-border p-2 min-w-[50px] min-h-[30px]"></td>
                 </template>
                 <template v-else>
                    <td class="border border-border p-2 min-w-[50px] min-h-[30px]"></td>
                    <td class="border border-border p-2 min-w-[50px] min-h-[30px]"></td>
                    <td class="border border-border p-2 min-w-[50px] min-h-[30px]"></td>
                 </template>
               </tr>
            </template>
            <template v-else>
              <tr v-for="(row, rIndex) in node.tableData || node.rows" :key="rIndex">
                <td v-for="(col, cIndex) in (node.tableData ? node.tableData[rIndex] : node.cols)" :key="cIndex" class="border border-border p-0 min-w-[50px] min-h-[30px]">
                  <input 
                    v-if="node.tableData"
                    v-model="node.tableData[rIndex][cIndex]"
                    class="w-full h-full p-2 bg-transparent border-none focus:ring-1 focus:ring-primary focus:outline-none"
                    placeholder=""
                  />
                  <div v-else class="p-2 h-full w-full"></div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
