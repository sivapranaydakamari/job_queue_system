const fs = require("fs");
const path = require("path");
const { createObjectCsvWriter } = require("csv-writer");

async function csvProcessor(job) {
  const { jobId, payload } = job.data;

  console.log("[CSV] Payload received:", payload);

  if (!payload?.data || !Array.isArray(payload.data)) {
    throw new Error("Invalid CSV payload");
  }

  console.log("[CSV] Writing file to output folder");

  const outputDir = "/usr/src/app/output";
  const filePath = path.join(outputDir, `${jobId}.csv`);

  const headers = Object.keys(payload.data[0]).map((key) => ({
    id: key,
    title: key,
  }));

  const csvWriter = createObjectCsvWriter({
    path: filePath,
    header: headers,
  });

  await csvWriter.writeRecords(payload.data);

  console.log("[CSV] File written:", filePath);

  return {
    filePath,
  };
}

module.exports = csvProcessor;
