import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Settings from "./Settings";
import type { ConfigServer } from "../types";

function Logs({ setConfigServers } : {
  setConfigServers: Dispatch<SetStateAction<ConfigServer[]>>;
}) {
  
  const [settingsIsShowing, setSettingsIsShowing] = useState(false);

  return (
    <div className="logs">
      <div className="top-bar">
        <h2>Logs</h2>
        <button onClick={() => setSettingsIsShowing(true)}>X</button>
      </div>
      {settingsIsShowing && (
        <Settings
          setSettingsIsShowing={setSettingsIsShowing}
          setConfigServers={setConfigServers}
        />
      )}
    </div>
  );
}

export default Logs;
