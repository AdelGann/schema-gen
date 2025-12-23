<script setup lang="ts">
import { useFormBuilder } from '@/composables/useFormBuilder';
import NodeRenderer from './NodeRenderer.vue';

const { schema, selectNode } = useFormBuilder();

function handleBackgroundClick() {
  selectNode('root'); // Select root when clicking background
}
</script>

<template>
  <div class="p-8 overflow-y-auto bg-muted/5 h-full" @click="handleBackgroundClick">
    <div class="max-w-4xl mx-auto space-y-6 flex flex-col">
      <div class="text-center space-y-2 mb-4 shrink-0">
        <h1 class="text-3xl font-bold">{{ schema.title }}</h1>
        <p class="text-muted-foreground">{{ schema.description }}</p>
      </div>

      <div class="bg-background rounded-lg shadow-sm border p-8 min-h-[500px]">
        <NodeRenderer :node="schema.root" />
      </div>
    </div>
  </div>
</template>
