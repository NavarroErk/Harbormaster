import ServerUnit from "./ServerUnit";
import "../styles/Homelab.css";
import type { ConfigServer, PrometheusServer } from "../types";

// The Homelab box - a heading, and a rack with one unit per server
function Homelab({ configServers, prometheusServers } : {
  configServers: ConfigServer[];
  prometheusServers: PrometheusServer[];
}) {
  return (
    <div className="homelab">
      <div className="top-bar">
        <h2>Homelab</h2>
      </div>
      <div className="rack">
        {configServers.map((confServer) => {
          const liveServer = prometheusServers.find(
            (promServer) => promServer.job === confServer.job,
          );
          return (
            <ServerUnit
              key={confServer.job}
              server={confServer}
              liveServer={liveServer}
            />
          );
        })}
      </div>
    </div>
  );
}

export default Homelab;
