const express = require("express");
const router = express.Router();

const { createJob } = require("../controllers/createJobController");
const { getJobById } = require("../controllers/jobController");

router.post("/jobs", createJob);
router.get("/jobs/:id", getJobById);

module.exports = router;
