const express = require("express");
const jobRoutes = require("./routes/jobRoutes");

const app = express();
app.use(express.json());

app.use(jobRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

const PORT = process.env.API_PORT || 3000;
app.listen(PORT, () =>
  console.log(`API running on port ${PORT}`)
);
