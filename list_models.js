const axios = require("axios");
require("dotenv").config();

const listModels = async () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("No GEMINI_API_KEY found in .env");
    return;
  }

  try {
    console.log("Using Key:", key);
    const response = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`
    );
    console.log("AVAILABLE MODELS:");
    const models = response.data.models || [];
    models.forEach(m => {
        if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
            console.log(`- ${m.name}`);
        }
    });
  } catch (error) {
    console.error("Error listing models:", error.response ? error.response.data : error.message);
  }
};

listModels();
