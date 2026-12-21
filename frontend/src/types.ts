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