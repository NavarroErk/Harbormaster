import { PowerButton, Ports, IoShield, PowerSupply } from "./ServerArt";
import type { ConfigServer, PrometheusServer } from "../types";

// Turn seconds into d, h or m
function formatActiveTime(seconds: number | null) {
  if (seconds === null) return "";
  if (seconds >= 86400) {
    return `${Math.floor(seconds / 86400)}d`;
  }
  if (seconds >= 3600) {
    return `${Math.floor(seconds / 3600)}h`;
  }
  return `${Math.floor(seconds / 60)}m`;
}

// One server in the rack. The whole thing is a button.
function ServerUnit({ server, liveServer } : {
  server: ConfigServer;
  liveServer?: PrometheusServer;
}) {
  const status = liveServer?.active
    ? `Active ${formatActiveTime(liveServer.uptime)}`
    : "Down";

  // The color square, name and status. Both sizes use this.
  const label = (
    <div className="server-label">
      <span
        className="server-color"
        style={{ backgroundColor: server.color }}
      ></span>
      <span className="server-name">{server.name}</span>
      <span className="server-status">{status}</span>
    </div>
  );

  // Example: "server size-1 down"
  const className = `server size-${server.size} ${liveServer?.active ? "active" : "down"}`;

  function handleClick() {
    console.log("Clicked:", server.name);
  }

  // 2U looks like a mini-ITX server
  if (server.size === 2) {
    return (
      <button className={className} onClick={handleClick}>
        <div className="itx-left">
          <div className="itx-top">
            <PowerButton />
            {label}
          </div>
          <IoShield />
        </div>
        <PowerSupply />
      </button>
    );
  }

  // 1U looks like a ThinkCentre
  return (
    <button className={className} onClick={handleClick}>
      <PowerButton />
      <Ports />
      <div className="tiny-right">
        {label}
        <div className="vents"></div>
      </div>
    </button>
  );
}

export default ServerUnit;
