import { useAlerts } from "./Alerts";
import { useRef, useEffect, useState } from "react";
import {
  Activity,
  ChevronRight,
  Database,
  Server,
  Timer,
  MemoryStick,
  Cpu,
  Clock,
  HardDrive,
} from "lucide-react";
import "./monitor.css";

const time = (t) => new Date(t).toLocaleTimeString();
const mb = (b) => (b == null ? "—" : (b / 1048576).toFixed(1) + " MiB");
function Chart({ title, points, field, unit, color }) {
  if (!points.length)
    return (
      <div className="panel">
        <h2>{title}</h2>Waiting for requests…
      </div>
    );
  const values = points.map((p) => p[field]);
  const max = Math.max(1, ...values);
  const x = (i) => 6 + (348 * i) / Math.max(1, values.length - 1);
  const y = (v) => 95 - (84 * v) / max;
  return (
    <div className="panel trend" style={{ "--ink": color }}>
      <h2>{title}</h2>
      <strong>
        {values.at(-1)} {unit}
      </strong>
      <svg
        viewBox="0 0 360 105"
        role="img"
        aria-label={title + " over " + points.length + " samples"}
      >
        {[11, 53, 95].map((n) => (
          <path
            key={n}
            d={"M6 " + n + " H354"}
            stroke="#ffffff1f"
            strokeDasharray="4 4"
          />
        ))}
        <polyline
          points={values.map((v, i) => x(i) + "," + y(v)).join(" ")}
          stroke={color}
          strokeWidth="2"
          fill="none"
        />
        {points.map((p, i) => (
          <circle key={p.at} cx={x(i)} cy={y(values[i])} r="3.5" fill={color}>
            <title>
              {time(p.at)} · {values[i]} {unit}
            </title>
          </circle>
        ))}
      </svg>
      <small>
        {time(points[0].at)}{" "}
        <span>
          {points.length === 1 ? "Collecting samples…" : time(points.at(-1).at)}
        </span>
      </small>
    </div>
  );
}
export default function Monitor({ token, url, summary, open, refresh }) {
  const [history, setHistory] = useState([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  useEffect(() => {
    let stopped = false,
      active = false;
    const controller = new AbortController();
    async function update() {
      if (active || document.hidden) return;
      active = true;
      setLoading(true);
      try {
        const r = await fetch(url + "/monitor", {
          headers: { Authorization: "Bearer " + token },
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(22000),
          ]),
        });
        if (!r.ok)
          throw Error(
            r.status === 401
              ? "Sign out and use the new admin key."
              : "Monitor unavailable (" + r.status + ")",
          );
        const result = await r.json();
        if (stopped) return;
        setError("");
        setHistory((old) => [
          ...(result.uptime < (old.at(-1)?.uptime ?? 0) ? [] : old.slice(-39)),
          { ...result, at: Date.now(), open: result.connections.open },
        ]);
      } catch (e) {
        if (!stopped)
          setError(
            e.name === "Error" ? e.message : "Cannot reach the monitoring API.",
          );
      } finally {
        active = false;
        if (!stopped) setLoading(false);
      }
    }
    update();
    const timer = setInterval(update, 15000);
    document.addEventListener("visibilitychange", update);
    return () => {
      stopped = true;
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [token, url, refresh]);
  const m = history.at(-1);
  const c = m?.connections,
    d = m?.db,
    t = m?.traffic;
  const { notify, remove } = useAlerts();
  const last = useRef("");
  const issue =
    error ||
    (!m
      ? ""
      : !d
        ? "Database check failed"
        : c.waiting
          ? "Requests waiting for a database connection"
          : d.capacity && d.sessions / d.capacity >= 0.85
            ? "Database connections above 85%"
            : "");
  useEffect(() => {
    if (issue === last.current) return;
    if (issue)
      notify(issue, error || !d ? "error" : "warning", {
        id: "system",
        sticky: true,
        title: "System monitoring",
      });
    else notify("System back to normal.", "success", { id: "system" });
    last.current = issue;
  }, [issue, notify, error, d]);
  useEffect(() => () => remove("system"), [remove]);
  const status = error
    ? "Unavailable"
    : !m
      ? "Checking system…"
      : !d
        ? "Database check failed"
        : c.waiting
          ? "Pool queue detected"
          : "API and database online";
  const badge = (
    <span
      className={
        "pulse " + (error || (m && !d) ? "bad" : !m || c.waiting ? "warn" : "")
      }
    >
      {status}
    </span>
  );
  if (summary)
    return (
      <button className="health" onClick={open}>
        <Activity size={18} />
        System Monitoring {badge}
        <ChevronRight size={16} />
      </button>
    );
  if (!m)
    return <p role="status">{error || "Checking the API and database…"}</p>;
  const cards = [
    [
      HardDrive,
      "Managed storage",
      mb(m.media?.bytes),
      m.media ? m.media.count + " files in the media library" : "No media data",
    ],
    [
      Server,
      "API server",
      error ? "Unknown" : "Online",
      "Up for " +
        Math.floor(m.uptime / 3600) +
        "h " +
        (Math.floor(m.uptime / 60) % 60) +
        "m " +
        (m.uptime % 60) +
        "s",
    ],
    [
      Database,
      "Database",
      d ? "Connected" : "Unavailable",
      d
        ? "Check took " + d.ms + " ms including pool wait"
        : "Query failed or timed out",
    ],
    [
      Timer,
      "Mean API time",
      t.mean == null ? "—" : t.mean + " ms",
      "Completed requests since restart",
    ],
    [
      Activity,
      "API pool",
      c.open + " / " + c.limit,
      c.idle +
        " idle · " +
        (c.open - c.idle) +
        " checked out · " +
        c.waiting +
        " waiting",
      c.open / c.limit,
    ],
    [
      Database,
      "PostgreSQL sessions",
      d ? d.sessions : "—",
      d
        ? d.active +
          " active · " +
          d.idle +
          " idle · " +
          d.capacity +
          " server limit"
        : "No session data",
    ],
    [HardDrive, "Database size", mb(d?.bytes), "Cached for up to 5 minutes"],
    [Cpu, "Process CPU", m.cpu + "%", "5-second sample · 100% per core"],
    [MemoryStick, "Process memory", mb(m.memory), "Resident memory (RSS)"],
    [
      Clock,
      "API requests",
      t.total,
      t.success + " below 400 · " + t.failed + " errors",
      t.total ? t.success / t.total : null,
    ],
  ];
  return (
    <div className="monitor">
      <div className="monitorTop">
        {badge}
        <small>
          {error
            ? "Last successful check"
            : loading
              ? "Refreshing…"
              : "Updated"}{" "}
          {time(m.at)} · Every 15s
        </small>
      </div>
      {error && <p role="alert">{error} Showing previous readings.</p>}
      <div className="readings">
        {cards.map(([Glyph, name, value, detail, ratio]) => (
          <div key={name} className="panel reading">
            <span>
              <Glyph size={16} />
              {name}
            </span>
            <strong>{value}</strong>
            <small>{detail}</small>
            {ratio != null && (
              <i aria-hidden style={{ "--fill": ratio * 360 + "deg" }} />
            )}
          </div>
        ))}
      </div>
      <div className="trends">
        <Chart
          title="Mean API time"
          points={history
            .filter((p) => p.traffic.mean != null)
            .map((p) => ({ ...p, mean: p.traffic.mean }))}
          field="mean"
          unit="ms"
          color="#64c3ff"
        />
        <Chart
          title="Open API connections"
          points={history}
          field="open"
          unit="connections"
          color="#53dfbf"
        />
      </div>
      <p>
        Charts retain up to 40 samples while this view is open. Polling pauses
        in hidden tabs. API totals exclude monitoring and preflight requests.
        Pool counts are sampled before the check. PostgreSQL sessions include
        the check itself and other clients of this database.
      </p>
    </div>
  );
}
