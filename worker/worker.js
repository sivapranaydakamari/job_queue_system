const { Worker, Queue } = require("bullmq");
const pool = require("../src/db");
const csvProcessor = require("./processors/csvProcessor");
const emailProcessor = require("./processors/emailProcessor");

const connection = { url: process.env.REDIS_URL };

const deadLetterQueue = new Queue("dead_letter", { connection });

async function updateJob(id, fields) {
  const keys = Object.keys(fields);
  const values = Object.values(fields);

  const setClause = keys.map((k, i) => `${k}=$${i + 1}`).join(", ");
  await pool.query(
    `UPDATE jobs SET ${setClause} WHERE id=$${keys.length + 1}`,
    [...values, id]
  );
}

async function processJob(job) {
  const { jobId, payload } = job.data;

  console.log(`[WORKER] Picked job ${jobId} (${job.name})`);

  await updateJob(jobId, {
    status: "processing",
    attempts: job.attemptsMade + 1,
  });

  let result;

  try {
    switch (job.name) {
      case "CSV_EXPORT":
        result = await csvProcessor(job);
        break;

      case "EMAIL_SEND":
        result = await emailProcessor(job);
        break;

      default:
        throw new Error(`Unknown job type: ${job.name}`);
    }

    console.log(`[WORKER] Job ${jobId} completed`);

    await updateJob(jobId, {
      status: "completed",
      result,
    });

  } catch (err) {
    console.error(`[WORKER] Job ${jobId} failed:`, err.message);
    throw err;
  }
}

async function handleFailure(job, err) {
  const { jobId } = job.data;

  console.error(
    `[WORKER] Attempt ${job.attemptsMade + 1} failed for job ${jobId}`
  );

  if (job.attemptsMade + 1 >= job.opts.attempts) {
    await updateJob(jobId, {
      status: "failed",
      error: err.message,
    });

    console.error(`[WORKER] Job ${jobId} marked as FAILED`);
  }
}

// High priority worker
new Worker(
    "high_priority",
    async (job) => {
        try {
            await processJob(job);
        } catch (err) {
            await handleFailure(job, err);
        }
    },
    {
        connection,
        attempts: 3,
    }
);

const worker = new Worker(
  "default",
  async (job) => {
    try {
      return await processJob(job);
    } catch (err) {
      if (job.attemptsMade + 1 >= job.opts.attempts) {
        console.error(`[DLQ] Job ${job.id} moved to dead letter queue`);

        await updateJob(job.data.jobId, {
          status: "failed",
          error: err.message,
        });

        await deadLetterQueue.add(job.name, job.data);
      }
      throw err;
    }
  },
  { connection }
);

console.log("Worker started with retry + DLQ support");

process.on("SIGTERM", async () => {
  console.log("SIGTERM received. Closing worker...");
  await worker.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received. Closing worker...");
  await worker.close();
  process.exit(0);
});
