<script setup lang="ts">
import { useFormBuilder } from '@/composables/useFormBuilder';
import Sidebar from './Sidebar.vue';
import Canvas from './Canvas.vue';
import PropertiesPanel from './PropertiesPanel.vue';
import { Button } from '@/components/ui/button';
import { Download, Code, FileText } from 'lucide-vue-next';
import { generateHandlebarsTemplate } from '@/lib/generator';
import { saveAs } from 'file-saver';
import { ref } from 'vue';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

import Handlebars from 'handlebars';

const { schema } = useFormBuilder();
const showCode = ref(false);
const generatedCode = ref('');
const previewHtml = ref('');

function handleDownload() {
  const html = generateHandlebarsTemplate(schema.value);
  const blob = new Blob([html], { type: 'text/x-handlebars-template;charset=utf-8' });
  saveAs(blob, `${schema.value.title.toLowerCase().replace(/\s+/g, '-')}.hbs`);
}

function handleShowCode() {
  generatedCode.value = generateHandlebarsTemplate(schema.value);
}

function handlePreview() {
    const template = generateHandlebarsTemplate(schema.value);
    
    // Create mock data for preview
    const mockData: Record<string, any> = {};
    
    // Helper to populate mock data recursively
    function populateMockData(node: any) {
        if (node.type === 'text' || node.type === 'textarea') {
            if (node.name) mockData[node.name] = `[${node.label || node.name}]`;
            if (node.labelKey) mockData[node.labelKey] = node.label || 'Etiqueta Dinámica';
        }
        if (node.type === 'checkbox') {
            if (node.name) mockData[node.name] = true;
            if (node.labelKey) mockData[node.labelKey] = node.label || 'Etiqueta Dinámica';
        }
        if (node.type === 'table') {
            if (node.collectionKey) {
                // Mock array for table
                const items = [];
                for (let i = 1; i <= 3; i++) {
                    const item: Record<string, any> = {};
                    if (node.tableColumns) {
                        node.tableColumns.forEach((col: any) => {
                            item[col.key] = `Dato ${i}-${col.header}`;
                        });
                    }
                    // Fallback keys
                    item['key1'] = `Dato ${i}-1`;
                    item['key2'] = `Dato ${i}-2`;
                    item['key3'] = `Dato ${i}-3`;
                    
                    items.push(item);
                }
                mockData[node.collectionKey] = items;
            }
            if (node.headersKey) {
                mockData[node.headersKey] = ['Encabezado A', 'Encabezado B', 'Encabezado C'];
            }
        }
        if (node.children) {
            node.children.forEach(populateMockData);
        }
    }
    
    populateMockData(schema.value.root);

    try {
        const compiled = Handlebars.compile(template);
        previewHtml.value = compiled(mockData);
    } catch (e) {
        console.error('Handlebars compile error:', e);
        previewHtml.value = template; // Fallback to raw template if error
    }
}
</script>

<template>
  <div class="flex flex-col h-[calc(100vh-100px)] gap-4">
    <div class="flex justify-end gap-2">
      <Dialog>
        <DialogTrigger as-child>
          <Button variant="outline" class="gap-2" @click="handleShowCode">
            <Code class="w-4 h-4" />
            Ver Código
          </Button>
        </DialogTrigger>
        <DialogContent class="max-w-4xl h-[80vh] flex flex-col">
          <div class="flex-1 overflow-auto bg-muted p-4 rounded-md font-mono text-xs">
            <pre>{{ generatedCode }}</pre>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger as-child>
          <Button variant="outline" class="gap-2" @click="handlePreview">
            <FileText class="w-4 h-4" />
            Previsualizar PDF
          </Button>
        </DialogTrigger>
        <DialogContent class="max-w-[90vw] h-[90vh] flex flex-col p-0 overflow-hidden bg-gray-100">
             <div class="flex-1 overflow-auto flex justify-center p-8">
                <iframe :srcdoc="previewHtml" class="w-[210mm] min-h-[297mm] bg-white shadow-lg" frameborder="0"></iframe>
             </div>
        </DialogContent>
      </Dialog>

      <Button @click="handleDownload" class="gap-2">
        <Download class="w-4 h-4" />
        Descargar Plantilla
      </Button>
    </div>
    <div class="flex flex-1 border rounded-lg overflow-hidden">
      <Sidebar class="w-64 border-r bg-muted/10" />
      <Canvas class="flex-1 bg-background" />
      <PropertiesPanel class="w-80 border-l bg-muted/10" />
    </div>
  </div>
</template>
