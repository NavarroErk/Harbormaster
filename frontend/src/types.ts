export type ConfigServer = {
  job : string;
  name : string;
  size : number;
  color : string;
}

export type PrometheusServer = {
  job : string;
  instance : string;
  active : boolean;
  uptime : number | null;
}

export type ServerUsage = {
  job: string;
  points: { time: number; value: number }[];
};

export type DockerContainer = {
  name: string;
  status: "ACTIVE" | "INACTIVE" | "UNKNOWN";
  server: string;
  last_seen: string;
  host_ip: string | null;
  image: string;
  ports: Record<string, { HostIp: string; HostPort: string}[] | null>;
  project: string | null;
}