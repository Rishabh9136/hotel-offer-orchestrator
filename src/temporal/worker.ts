
import { NativeConnection, Worker } from "@temporalio/worker";
import * as activities from "./activities";

async function runWorker() {

    // Connect to the Temporal server
    const connection = await NativeConnection.connect({
        address: process.env.TEMPORAL_ADDRESS || "localhost:7233"
    });

    // Create the Temporal worker
    const worker = await Worker.create({
        connection,
        namespace: "default",
        taskQueue: "hotel-task-queue",
        workflowsPath: require.resolve("./hotelWorkflow"),
        activities
    });

    console.log("Temporal Worker is running...");

    // Start listening for workflow tasks
    await worker.run();
}

runWorker().catch(error => {
    console.error("Worker failed:", error);
    process.exit(1);
});
