import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import EditServers from "./EditServers";
import "../styles/Settings.css";
import { ConfigServer } from "../types";

// Fake data for now
const downServers = ["NAS", "Client"];
const stoppedServices = ["Immich"];

function Settings({ setSettingsIsShowing, setConfigServers } : {
  setSettingsIsShowing: Dispatch<SetStateAction<boolean>>;
  setConfigServers: Dispatch<SetStateAction<ConfigServer[]>>;
}) {
  
  const [editServersIsShowing, setEditServersIsShowing] = useState(false);

  return (
    <div
      className="settings-overlay"
      onClick={() => setSettingsIsShowing(false)}
    >
      <div className="settings" onClick={(e) => e.stopPropagation()}>
        <div className="settings-row">
          <h2>Harbormaster Settings</h2>
          <button onClick={() => setSettingsIsShowing(false)}>Close</button>
        </div>

        {/* Alerts - only here if something is down */}
        {(downServers.length > 0 || stoppedServices.length > 0) && (
          <div className="settings-alerts">
            {downServers.length > 0 && (
              <p>
                {downServers.length} server(s) down: {downServers.join(", ")}
              </p>
            )}
            {stoppedServices.length > 0 && (
              <p>
                {stoppedServices.length} service(s) stopped:{" "}
                {stoppedServices.join(", ")}
              </p>
            )}
          </div>
        )}

        {/* The actionable settings*/}
        <div className="settings-list">
          <div className="settings-row">
            <h3>Graph range</h3>
            <div>
              <button>5min</button>
              <button>1hr</button>
              <button>24hrs</button>
            </div>
          </div>

          <div className="settings-row">
            <div className="settings-text">
              <h3>Servers</h3>
              <p>Names, rack order, and wake addresses</p>
            </div>
            <button onClick={() => setEditServersIsShowing(true)}>Edit</button>
          </div>

          <div className="settings-row">
            <div className="settings-text">
              <h3>Favorites</h3>
              <p>Choose which services show on the main screen</p>
            </div>
            <button>Edit</button>
          </div>

          <div className="settings-row">
            <div className="settings-text">
              <h3>Password</h3>
              <p>Used to sign in to this dashboard</p>
            </div>
            <button>Change</button>
          </div>
        </div>

        <button>Log out</button>

        {/* Opens on top of the settings modal */}
        {editServersIsShowing && (
          <EditServers
            setEditServersIsShowing={setEditServersIsShowing}
            setConfigServers={setConfigServers}
          />
        )}
      </div>
    </div>
  );
}

export default Settings;
