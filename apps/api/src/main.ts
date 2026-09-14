import { createApp } from "./http/server.ts";

const port = Number(process.env.PORT ?? 3000);
createApp().listen(port, () => {
  console.info(`ai-round-api listening on ${port}`);
});
