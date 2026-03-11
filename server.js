// 1. Import required libraries
require('dotenv').config(); // This must be at the very top to load .env variables
const express = require('express');
const cors = require('cors');
const axios = require('axios'); // We'll use axios to talk to Google's API

// 2. Initialize the Express app and get config
const app = express();
const PORT = 3000;
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY; // Get the key from .env file

// --- Basic Server Health Check ---
if (!GOOGLE_API_KEY) {
    console.error("FATAL ERROR: GOOGLE_API_KEY is not defined in .env file.");
    process.exit(1); // Exit the process with an error code
}

// 3. Use middleware
app.use(cors()); // Enable CORS
app.use(express.json()); // Allow server to understand JSON

// 4. Define Routes (API Endpoints)

// Simple test route
app.get('/', (req, res) => {
    res.send('Hello from SafeSuite Backend! The server is running.');
});

// The REAL endpoint that the extension will call
app.post('/api/check-url', async (req, res) => {
    const { urlToCheck } = req.body; // Get the URL from the request body sent by the extension

    if (!urlToCheck) {
        return res.status(400).json({ error: 'URL is required' });
    }

    console.log(`Received URL to check: ${urlToCheck}`);

    const googleApiUrl = `https://webrisk.googleapis.com/v1/uris:search?key=${GOOGLE_API_KEY}`;

    try {
        // The SERVER makes the request to Google, not the extension
        const googleResponse = await axios.post(googleApiUrl, {
            uri: urlToCheck,
            threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"]
        } );

        // Send Google's response back to our extension
        res.json(googleResponse.data);

    } catch (error) {
        console.error("Error calling Google Web Risk API:", error.response ? error.response.data : error.message);
        // If Google API fails, send a generic error back to the extension
        res.status(500).json({ error: 'Failed to check URL with Google API' });
    }
});


// 5. Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}` );
});
