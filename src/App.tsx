import { useEffect } from "react";
import "./App.css";
import { Panel } from "./panel/Panel";
import { loggerSetup, nearNativeSetup, themeSetup } from "./common";

const App = () => {
  useEffect(loggerSetup, []);
  useEffect(nearNativeSetup, []);
  useEffect(themeSetup, []);

  return <Panel></Panel>;
};

export default App;
