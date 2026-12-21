import { useState, useEffect } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Legend,
  Tooltip,
} from "recharts";

import { ConfigServer, ServerUsage } from "../types";

// Turn Prometheus seconds into human-readable clock time
function formatTime(seconds: number) {
  return new Date(seconds * 1000).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

// 10 and up returns a whole number. Below 10 returns rounded to one decimal
function formatPercent(value: number) {
  if (value >= 10) {
    return `${value.toFixed(0)}%`;
  }
  return `${value.toFixed(1)}%`;
}

// The transform moves the tooltip so it sits centered on top of the vertical line
const tooltipStyle = {
  backgroundColor: "#18181a",
  border: "1px solid #38383c",
  borderRadius: "10px",
  fontSize: "18px",
  transform: "translate(-50%, -100%)",
};

function Graph({ title, endpoint, configServers } : {
  title: string;
  endpoint: string;
  configServers: ConfigServer[];
}) {

  const [metrics, setMetrics] = useState<ServerUsage[]>([]);

  useEffect(() => {
    async function getUsagesFromPrometheus() {
      try {
        const res = await axios.get<ServerUsage[]>(`/api/${endpoint}`);
        setMetrics(res.data);
      } catch (error) {
        // Toast here
        console.log(error);
      }
    }

    getUsagesFromPrometheus();

    const usagesRefreshInterval = setInterval(() => {
      getUsagesFromPrometheus();
    }, 5000);

    return () => {
      clearInterval(usagesRefreshInterval);
    };
  }, [endpoint]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart margin={{ top: 9, right: 40, bottom: 5, left: 10 }}>
        <text x={65} y={27} fill="#f4f4f4" fontWeight="600">
          {title}
        </text>

        <XAxis
          dataKey="time"
          type="number"
          domain={["dataMin", "dataMax"]}
          tickFormatter={formatTime}
          tickMargin={8}
          height={38}
        />
        <YAxis
          domain={[
            (min) => Math.max(0, Math.floor(min - 3)),
            (max) => Math.min(100, Math.ceil(max + 3)),
          ]}
          tickCount={3}
          unit="%"
          width={45}
        />
        <Legend
          align="right"
          verticalAlign="top"
          wrapperStyle={{ right: 25 }}
        />

        {metrics.map((metric) => {
          const confServer = configServers.find(
            (server) => server.job === metric.job,
          );

          return (
            <Line
              key={metric.job}
              data={metric.points}
              dataKey="value"
              dot={false}
              name={confServer?.name}
              stroke={confServer?.color}
              strokeWidth={2}
              isAnimationActive={false}
            />
          );
        })}
        <Tooltip
          contentStyle={tooltipStyle}
          wrapperStyle={{ zIndex: 10 }}
          labelFormatter={(label) => formatTime(Number(label))}
          formatter={(value) => formatPercent(Number(value))}
          offset={0}
          position={{ y: 34 }}
          allowEscapeViewBox={{ x: true, y: true }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default Graph;
