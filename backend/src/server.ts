import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`DevHub API running on port ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
});
