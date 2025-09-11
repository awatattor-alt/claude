// Correct import for v2
const { DebugBearClient } = require('debugbear');

// Use DebugBearClient, not DebugBear
const client = new DebugBearClient({ apiKey: 'YOUR_API_KEY' });

async function runTest() {
    try {
        // Example API call: list projects
        const projects = await client.projects.list();
        console.log("Projects:", projects);
    } catch (error) {
        console.error("Error:", error);
    }
}

runTest();
