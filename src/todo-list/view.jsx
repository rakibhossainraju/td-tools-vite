import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

const CLASS_NAME = "todo-list-mount";
const divsToMountApp = document.querySelectorAll(`.${CLASS_NAME}`);

divsToMountApp.forEach((div) => {
  const data = JSON.parse(div.querySelector("pre").innerText);
  const root = ReactDOM.createRoot(div);
  root.render(<App {...data} />);
  div.classList.remove(CLASS_NAME);
});
