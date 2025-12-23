import type { FormSchema, FormNode } from '../composables/useFormBuilder';

export function generateHandlebarsTemplate(schema: FormSchema): string {
    const content = generateNodeRecursive(schema.root);

    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${schema.title}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { font-family: system-ui, -apple-system, sans-serif; }
        @media print {
            body { -webkit-print-color-adjust: exact; }
        }
    </style>
</head>
<body class="bg-white min-h-screen p-8">
    <div class="max-w-[210mm] mx-auto">
        <h1 class="text-3xl font-bold mb-2">${schema.title}</h1>
        ${schema.description ? `<p class="text-gray-600 mb-8">${schema.description}</p>` : ''}

        <div class="template-content">
            ${content}
        </div>
    </div>
</body>
</html>`;
}

function generateNodeRecursive(node: FormNode): string {
    const propsClass = node.props?.class || '';

    if (node.type === 'row') {
        const children = node.children?.map(generateNodeRecursive).join('\n') || '';
        return `<div class="${propsClass}">\n${children}\n</div>`;
    }

    if (node.type === 'column') {
        const children = node.children?.map(generateNodeRecursive).join('\n') || '';
        return `<div class="${propsClass}">\n${children}\n</div>`;
    }

    if (node.type === 'text') {
        const label = node.labelKey ? `{{${node.labelKey}}}` : node.label;
        return `
    <div class="w-full mb-2">
        <label class="block text-sm font-medium text-gray-700 mb-1">${label}</label>
        <div class="border-b border-gray-400 py-1 min-h-[24px] text-gray-900">
            {{${node.name}}}
        </div>
    </div>`;
    }

    if (node.type === 'textarea') {
        const label = node.labelKey ? `{{${node.labelKey}}}` : node.label;
        return `
    <div class="w-full mb-2">
        <label class="block text-sm font-medium text-gray-700 mb-1">${label}</label>
        <div class="border border-gray-300 rounded p-2 min-h-[100px] bg-gray-50">
            {{${node.name}}}
        </div>
    </div>`;
    }

    if (node.type === 'checkbox') {
        const label = node.labelKey ? `{{${node.labelKey}}}` : node.label;
        return `
    <div class="flex items-center mb-2">
        <div class="h-4 w-4 border border-gray-400 rounded mr-2 flex items-center justify-center">
            {{#if ${node.name}}}✓{{/if}}
        </div>
        <label class="text-sm font-medium text-gray-900">${label}</label>
    </div>`;
    }

    if (node.type === 'table') {
        const defaultClasses = 'w-full border-collapse border border-gray-300';
        const propsClass = (node.props?.class || '').replace(defaultClasses, '').trim();

        let headerRow = '';
        let bodyRow = '';

        if (node.headersKey) {
            headerRow = `{{#each ${node.headersKey}}}
                    <th class="border border-gray-300 p-2 text-left bg-gray-100 font-semibold">{{this}}</th>
                {{/each}}`;

            if (node.collectionKey) {
                bodyRow = `{{#each ../${node.headersKey}}}
                        <td class="border border-gray-300 p-2 min-w-[50px] min-h-[30px]">{{lookup .. this}}</td>
                    {{/each}}`;
            }
        } else if (node.tableColumns && node.tableColumns.length > 0) {
            headerRow = node.tableColumns.map(col => `<th class="border border-gray-300 p-2 text-left bg-gray-100 font-semibold">${col.header}</th>`).join('\n');
            if (node.collectionKey) {
                bodyRow = node.tableColumns.map(col => `<td class="border border-gray-300 p-2 min-w-[50px] min-h-[30px]">{{this.${col.key}}}</td>`).join('\n');
            }
        } else if (node.tableData && node.tableData.length >= 2 && node.tableData[0].some(h => h !== '')) {
            const headers = node.tableData[0];
            const keys = node.tableData[1];
            headerRow = headers.map(h => `<th class="border border-gray-300 p-2 text-left bg-gray-100 font-semibold">${h}</th>`).join('\n');
            if (node.collectionKey) {
                bodyRow = keys.map(k => `<td class="border border-gray-300 p-2 min-w-[50px] min-h-[30px]">{{this.${k}}}</td>`).join('\n');
            }
        } else if (node.collectionKey) {
            headerRow = `<th class="border border-gray-300 p-2 text-left bg-gray-100 font-semibold">Columna 1</th>
                <th class="border border-gray-300 p-2 text-left bg-gray-100 font-semibold">Columna 2</th>
                <th class="border border-gray-300 p-2 text-left bg-gray-100 font-semibold">Columna 3</th>`;
            bodyRow = `<td class="border border-gray-300 p-2 min-w-[50px] min-h-[30px]">{{this.key1}}</td>
                <td class="border border-gray-300 p-2 min-w-[50px] min-h-[30px]">{{this.key2}}</td>
                <td class="border border-gray-300 p-2 min-w-[50px] min-h-[30px]">{{this.key3}}</td>`;
        }

        if (node.collectionKey) {
            return `
    <div class="w-full overflow-auto mb-4">
        <table class="w-full border-collapse border border-gray-300 ${propsClass}">
            <thead>
                <tr>
                    ${headerRow}
                </tr>
            </thead>
            <tbody>
                {{#each ${node.collectionKey}}}
                <tr>
                    ${bodyRow}
                </tr>
                {{/each}}
            </tbody>
        </table>
    </div>`;
        }

        let rowsHtml = '';
        if (node.tableData) {
            rowsHtml = node.tableData.map(row => {
                const colsHtml = row.map(cell => {
                    return `<td class="border border-gray-300 p-2 min-w-[50px] min-h-[30px]">${cell}</td>`;
                }).join('\n');
                return `<tr>\n${colsHtml}\n</tr>`;
            }).join('\n');
        } else {
            for (let i = 0; i < (node.rows || 3); i++) {
                let colsHtml = '';
                for (let j = 0; j < (node.cols || 3); j++) {
                    colsHtml += `<td class="border border-gray-300 p-2 min-w-[50px] min-h-[30px]"></td>`;
                }
                rowsHtml += `<tr>\n${colsHtml}\n</tr>`;
            }
        }

        return `
    <div class="w-full overflow-auto mb-4">
        <table class="w-full border-collapse border border-gray-300 ${propsClass}">
            <tbody>
                ${rowsHtml}
            </tbody>
        </table>
    </div>`;
    }

    return '';
}
