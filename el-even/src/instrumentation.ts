/** Runs once when a server instance starts, before it takes requests. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { prepareDemoDatabase } = await import("./instrumentation-node");
    await prepareDemoDatabase();
  }
}
