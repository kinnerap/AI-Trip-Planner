try {
  const service = require('./service/ai_service');
  console.log("✅ Syntax OK");
} catch (e) {
  console.error("❌ Syntax Error:", e.message);
}
