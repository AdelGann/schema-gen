<script setup lang="ts">
import { ref } from 'vue';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Table } from 'lucide-vue-next';

const emit = defineEmits<{
  (e: 'select', rows: number, cols: number): void;
}>();

const rows = 10;
const cols = 10;
const hoveredRow = ref(0);
const hoveredCol = ref(0);

function handleHover(r: number, c: number) {
  hoveredRow.value = r;
  hoveredCol.value = c;
}

function handleSelect() {
  emit('select', hoveredRow.value, hoveredCol.value);
}
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button variant="outline" class="justify-start gap-2 w-full">
        <Table class="w-4 h-4" />
        Tabla
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-auto p-2">
      <div class="grid gap-1" :style="{ gridTemplateColumns: `repeat(${cols}, 1fr)` }">
        <div
          v-for="i in rows * cols"
          :key="i"
          class="w-4 h-4 border border-muted-foreground/20 rounded-sm cursor-pointer transition-colors"
          :class="{
            'bg-primary': Math.ceil(i / cols) <= hoveredRow && ((i - 1) % cols) + 1 <= hoveredCol,
            'bg-muted': !(Math.ceil(i / cols) <= hoveredRow && ((i - 1) % cols) + 1 <= hoveredCol)
          }"
          @mouseenter="handleHover(Math.ceil(i / cols), ((i - 1) % cols) + 1)"
          @click="handleSelect"
        />
      </div>
      <div class="text-center text-xs mt-2">
        {{ hoveredRow }} x {{ hoveredCol }} Table
      </div>
    </PopoverContent>
  </Popover>
</template>
