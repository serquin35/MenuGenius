const fs = require('fs');
const path = require('path');

// ⚠️ CONFIGURACIÓN
// Copia aquí la "Test URL" de tu nodo Webhook en n8n
// Debería ser algo como: https://n8n.chaosdesign.info/webhook-test/ingest-menugenius
const WEBHOOK_URL = 'https://n8n.cheosdesign.info/webhook-test/ingest-menugenius';

async function ingest() {
    const filePath = path.join(__dirname, '../docs/menugenius_knowledge.json');

    try {
        console.log('📖 Leyendo archivo de conocimiento...');
        const rawData = fs.readFileSync(filePath, 'utf8');
        const jsonData = JSON.parse(rawData);

        console.log(`📦 Preparando ${jsonData.length} items para envío...`);

        // Enviamos los datos al Webhook
        // Nota: El nodo de código en n8n espera recibir los datos en `body`
        const payload = {
            data: jsonData
        };

        console.log(`🚀 Enviando a ${WEBHOOK_URL}...`);

        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            console.log('✅ ¡Éxito! Datos enviados a n8n.');
            console.log('👉 Ahora revisa la ejecución en n8n para ver cómo se insertan en Qdrant.');
        } else {
            console.error('❌ Error del servidor n8n:', response.status, response.statusText);
            const output = await response.text();
            console.error('Detalles:', output);
        }

    } catch (error) {
        console.error('❌ Error ejecutando el script:', error.message);
    }
}

// Ejecutar
ingest();
