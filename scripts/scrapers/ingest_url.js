const puppeteer = require('puppeteer');
const TurndownService = require('turndown');
const axios = require('axios');

const turndownService = new TurndownService();
const WEBHOOK_URL = 'http://localhost:5678/webhook/ingest-reference';

async function scrapeAndSend(url) {
    console.log(`Starting scrape for: ${url}`);
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();

    try {
        await page.goto(url, { codeContent: 'networkidle2' });

        // Extract main content - simple heuristic, can be improved
        // We get the whole body, but remove scripts and styles
        await page.evaluate(() => {
            const elements = document.querySelectorAll('script, style, nav, footer, iframe, svg');
            elements.forEach(el => el.remove());
        });

        const html = await page.content();
        const markdown = turndownService.turndown(html);
        const title = await page.title();

        console.log(`Extracted ${markdown.length} characters. Title: ${title}`);

        // Send to n8n
        const payload = {
            url: url,
            title: title,
            content: markdown,
            timestamp: new Date().toISOString()
        };

        console.log(`Sending to n8n webhook: ${WEBHOOK_URL}`);
        const response = await axios.post(WEBHOOK_URL, payload);
        console.log(`Success! n8n response: ${response.status} ${response.statusText}`);

    } catch (error) {
        console.error(`Error processing ${url}:`, error.message);
    } finally {
        await browser.close();
    }
}

const targetUrl = process.argv[2];
if (!targetUrl) {
    console.error("Usage: node ingest_url.js <URL>");
    process.exit(1);
}

scrapeAndSend(targetUrl);
