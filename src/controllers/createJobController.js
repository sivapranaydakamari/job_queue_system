const pool = require("../db");
const { highPriorityQueue, defaultQueue } = require("../queue");

exports.createJob = async (req, res) => {
  const { type, payload, priority = "default" } = req.body;

  if (!type || !payload) {
    return res.status(400).json({ message: "type and payload required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO jobs (type, payload, priority)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [type, payload, priority]
    );

    const jobId = result.rows[0].id;

    const queue =
      priority === "high_priority" ? highPriorityQueue : defaultQueue;

    await queue.add(type, { jobId, payload });

    res.status(201).json({ jobId, payload });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error", error: err });
  }
}