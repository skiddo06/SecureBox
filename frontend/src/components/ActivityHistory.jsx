import { useState } from "react";
import {
  History,
  CheckCircle2,
  AlertTriangle,
  Info,
  Trash2,
  Search,
} from "lucide-react";

function ActivityHistory({ logs, onClearLogs }) {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  const filteredLogs = logs.filter((entry) => {
    const matchesFilter = filter === "All" || entry.status === filter;
    const term = query.trim().toLowerCase();
    const matchesQuery =
      !term ||
      entry.title.toLowerCase().includes(term) ||
      entry.detail.toLowerCase().includes(term) ||
      entry.deviceId.toLowerCase().includes(term);

    return matchesFilter && matchesQuery;
  });

  const renderStatusIcon = (status) => {
    if (status === "Alert") return <AlertTriangle size={16} />;
    if (status === "Info") return <Info size={16} />;
    return <CheckCircle2 size={16} />;
  };

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <span className="eyebrow">AUDIT TRAIL</span>
          <h2>Activity History</h2>
          <p>
            Review OTP requests, lock state changes, and security alerts recorded
            during this session.
          </p>
        </div>
        <div className="welcome-icon">
          <History size={42} />
        </div>
      </section>

      <div className="panel">
        <div className="history-toolbar">
          <div className="filter-pills">
            {["All", "Success", "Info", "Alert"].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`filter-pill ${filter === tab ? "active" : ""}`}
                onClick={() => setFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="history-controls">
            <div className="search-box">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search events..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            {logs.length > 0 && (
              <button
                type="button"
                className="secondary-btn compact-btn"
                onClick={onClearLogs}
              >
                <Trash2 size={15} />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="empty-activity">
            <div className="empty-icon">
              <History size={24} />
            </div>
            <h4>No matching events</h4>
            <p>
              Generate or verify an OTP in Authorization to see live session
              events appear here.
            </p>
          </div>
        ) : (
          <div className="log-list">
            {filteredLogs.map((item) => (
              <div key={item.id} className="log-row">
                <div
                  className={`log-badge ${item.status.toLowerCase()}`}
                >
                  {renderStatusIcon(item.status)}
                </div>
                <div className="log-body">
                  <div className="log-top">
                    <strong>{item.title}</strong>
                    <span className="log-time">{item.timestamp}</span>
                  </div>
                  <p>{item.detail}</p>
                </div>
                <span className="demo-tag">{item.deviceId}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ActivityHistory;