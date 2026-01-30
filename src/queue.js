const { Queue } = require("bullmq");

const connection = {
  url: process.env.REDIS_URL,
};

const defaultQueue = new Queue("default", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 3000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

const highPriorityQueue = new Queue("high_priority", {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

module.exports = { defaultQueue, highPriorityQueue};