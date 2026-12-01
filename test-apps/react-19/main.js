import React from "react";
import { createRoot } from "react-dom/client";
import { createApp } from "../shared/app.js";

window.navigations = 0;
const Root = createApp(React);
createRoot(document.getElementById("root")).render(
	React.createElement(Root, { onNavigate: () => window.navigations++ }),
);
