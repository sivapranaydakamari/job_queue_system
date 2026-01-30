const pool = require("../db");

exports.getJobById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT 
        id,
        type,
        status,
        priority,
        attempts,
        result,
        error,
        created_at,
        updated_at
      FROM jobs
      WHERE id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    const job = result.rows[0];

    res.status(200).json({
      id: job.id,
      type: job.type,
      status: job.status,
      priority: job.priority,
      attempts: job.attempts,
      result: job.result,
      error: job.error,
      createdAt: job.created_at,
      updatedAt: job.updated_at,
    });
  } catch (err) {
    console.error("GET /jobs/:id error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};
