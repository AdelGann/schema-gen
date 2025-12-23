<script setup lang="ts">
import { useFormBuilder } from '@/composables/useFormBuilder';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Trash2, Plus } from 'lucide-vue-next';

const { selectedNode, removeNode, schema } = useFormBuilder();

function addColumn() {
    if (!selectedNode.value || selectedNode.value.type !== 'table') return;
    
    if (!selectedNode.value.tableColumns) {
        selectedNode.value.tableColumns = [];
    }
    selectedNode.value.tableColumns.push({ header: 'Nueva Columna', key: 'clave' });
}

function removeColumn(index: number) {
    if (!selectedNode.value || selectedNode.value.type !== 'table' || !selectedNode.value.tableColumns) return;
    selectedNode.value.tableColumns.splice(index, 1);
}
</script>

<template>
  <div class="p-4 flex flex-col h-full">
    <h3 class="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-4">Propiedades</h3>
    
    <div v-if="selectedNode" class="space-y-6 flex-1 overflow-y-auto">
      <div class="text-xs font-mono bg-muted p-2 rounded mb-4">
        ID: {{ selectedNode.id }}<br>
        Type: {{ selectedNode.type }}
      </div>

      <div class="space-y-2" v-if="selectedNode.type !== 'row' && selectedNode.type !== 'column' && selectedNode.type !== 'table'">
        <Label>Etiqueta (Texto Estático)</Label>
        <Input v-model="selectedNode.label" />
      </div>
      
      <div class="space-y-2" v-if="selectedNode.type !== 'row' && selectedNode.type !== 'column' && selectedNode.type !== 'table'">
        <Label>Clave de Etiqueta (Variable)</Label>
        <Input v-model="selectedNode.labelKey" placeholder="ej. nombre_label" />
        <p class="text-[10px] text-muted-foreground">Si se define, anula el texto estático.</p>
      </div>

      <template v-if="['text', 'textarea', 'checkbox'].includes(selectedNode.type)">
        <div class="space-y-2">
          <Label>Nombre del Campo (Clave)</Label>
          <Input v-model="selectedNode.name" />
        </div>

        <div class="space-y-2" v-if="selectedNode.type !== 'checkbox'">
          <Label>Marcador de Posición</Label>
          <Input v-model="selectedNode.placeholder" />
        </div>

        <div class="flex items-center justify-between py-2 border-t border-b">
          <Label>Requerido</Label>
          <Switch v-model="selectedNode.required" />
        </div>
      </template>

       <template v-if="selectedNode.type === 'row' || selectedNode.type === 'column'">
        <div class="space-y-2">
          <Label>Clases Personalizadas</Label>
          <Input v-model="selectedNode.props.class" />
          <p class="text-[10px] text-muted-foreground">Clases de Tailwind (ej., 'gap-8', 'items-center')</p>
        </div>
      </template>

      <template v-if="selectedNode.type === 'table'">
        <div class="space-y-2">
          <Label>Clave de Colección (Iteración)</Label>
          <Input v-model="selectedNode.collectionKey" placeholder="ej. items" />
          <p class="text-[10px] text-muted-foreground">Si se define, usa la configuración de columnas dinámica.</p>
        </div>

        <div class="space-y-2">
          <Label>Clave de Encabezados (Opcional)</Label>
          <Input v-model="selectedNode.headersKey" placeholder="ej. headers" />
          <p class="text-[10px] text-muted-foreground" v-text="'Si se define, itera los encabezados ({{#each}}).'"></p>
        </div>

        <div v-if="selectedNode.collectionKey" class="space-y-4 border rounded p-2">
            <div class="flex items-center justify-between">
                <Label>Columnas</Label>
                <Button size="sm" variant="outline" @click="addColumn">
                    <Plus class="w-3 h-3 mr-1" /> Agregar
                </Button>
            </div>
            
            <div v-if="!selectedNode.tableColumns || selectedNode.tableColumns.length === 0" class="text-xs text-muted-foreground text-center py-2">
                No hay columnas configuradas
            </div>

            <div v-else class="space-y-2">
                <div v-for="(col, index) in selectedNode.tableColumns" :key="index" class="flex gap-2 items-start border-b pb-2 last:border-0">
                    <div class="flex-1 space-y-1">
                        <Input v-model="col.header" placeholder="Encabezado" class="h-7 text-xs" />
                        <Input v-model="col.key" placeholder="Clave (key)" class="h-7 text-xs font-mono" />
                    </div>
                    <Button size="icon" variant="ghost" class="h-7 w-7 text-destructive" @click="removeColumn(index)">
                        <Trash2 class="w-3 h-3" />
                    </Button>
                </div>
            </div>
        </div>

        <div v-else class="space-y-2">
          <Label>Filas</Label>
          <Input type="number" v-model.number="selectedNode.rows" min="1" />
        </div>
        <div v-if="!selectedNode.collectionKey" class="space-y-2">
          <Label>Columnas</Label>
          <Input type="number" v-model.number="selectedNode.cols" min="1" />
        </div>
        <div class="space-y-2">
          <Label>Clases Personalizadas</Label>
          <Input v-model="selectedNode.props.class" />
        </div>
      </template>

      <div class="pt-4" v-if="selectedNode.id !== 'root'">
        <Button variant="destructive" class="w-full gap-2" @click="removeNode(selectedNode.id)">
          <Trash2 class="w-4 h-4" />
          Eliminar {{ selectedNode.type }}
        </Button>
      </div>
    </div>

    <div v-else class="flex-1 flex flex-col gap-4">
       <div class="space-y-2">
        <Label>Título de la Plantilla</Label>
        <Input v-model="schema.title" />
      </div>
      <div class="space-y-2">
        <Label>Descripción</Label>
        <Input v-model="schema.description" />
      </div>
      <div class="mt-auto text-center text-muted-foreground text-sm">
        Selecciona un elemento para editar sus propiedades
      </div>
    </div>
  </div>
</template>
