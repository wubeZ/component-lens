import React from "react";
import ReactDOM from "react-dom";
import { createApp } from "../shared/app.js";

window.navigations = 0;
const Root = createApp(React);
ReactDOM.render(
	React.createElement(Root, { onNavigate: () => window.navigations++ }),
	document.getElementById("root"),
);
