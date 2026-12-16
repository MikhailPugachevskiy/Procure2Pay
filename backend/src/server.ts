import { createApp } from "./app";

const port = Number(process.env.PORT) || 3000;

createApp().listen(port, () => {
    console.log(`Procure2Pay running at http://localhost:${port}`);
});
