import { createRoot } from "react-dom/client";
import { OrderApp } from "./OrderApp";

/* Mount into the placeholder on procurement-process.html; other pages have no container */
const container = document.getElementById("p2p-order-app");
if (container) {
    createRoot(container).render(<OrderApp />);
}
