import { createRoot } from "react-dom/client";
import { MrpApp } from "./MrpApp";

/* Mount into the placeholder on mrp.html */
const container = document.getElementById("p2p-mrp-app");
if (container) {
    createRoot(container).render(<MrpApp />);
}
