"use client";

import { useNexaStore } from "@/hooks/useNexaStore";

export function NotificationsSection() {
  const { data, markAllNotificationsRead } = useNexaStore();

  return (
    <section className="panel glass">
      <h2>Notifications</h2>
      <div className="row split">
        <p className="muted">Likes, comments, follows, reposts, and security alerts.</p>
        <button type="button" className="btn btn-secondary" onClick={markAllNotificationsRead}>
          Mark all read
        </button>
      </div>
      <div className="list-grid">
        {data.notifications.map((entry) => (
          <article
            key={entry.id}
            className={`mini-card ${entry.unread ? "unread-card" : ""}`}
          >
            <p>{entry.text}</p>
            <small className="muted">{entry.unread ? "Unread" : "Read"}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
