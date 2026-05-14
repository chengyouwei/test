import { FormEvent, useCallback, useEffect, useState } from "react";

import {
  addActivity,
  clearActivities,
  getRecentActivities,
} from "./services/activityLogService";
import type { ActivityAction, ActivityLog } from "./types/activity";
import "./App.css";

const ACTION_OPTIONS: ActivityAction[] = ["create", "update", "delete"];
const MAX_ACTIVITIES = 20;

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function formatCreatedAt(createdAt: string): string {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return createdAt;
  }

  return date.toLocaleString();
}

export default function App() {
  const [action, setAction] = useState<ActivityAction>("create");
  const [message, setMessage] = useState("");
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isBusy = isLoading || isSubmitting || isClearing;

  const refreshActivities = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    await Promise.resolve();

    try {
      setActivities(getRecentActivities(MAX_ACTIVITIES));
    } catch (nextError) {
      setError(getErrorMessage(nextError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshActivities();
  }, [refreshActivities]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedMessage = message.trim();
    if (!normalizedMessage) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      addActivity(action, normalizedMessage);
      setMessage("");
      await refreshActivities();
    } catch (nextError) {
      setError(getErrorMessage(nextError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = async () => {
    setError(null);
    setIsClearing(true);

    try {
      clearActivities();
      await refreshActivities();
    } catch (nextError) {
      setError(getErrorMessage(nextError));
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="app-card">
        <header className="app-header">
          <h1>Activity Log Demo</h1>
          <button
            type="button"
            className="secondary-button"
            onClick={handleClear}
            disabled={isBusy || (activities.length === 0 && !error)}
          >
            {isClearing ? "Clearing..." : "Clear"}
          </button>
        </header>

        <form className="activity-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Activity message</span>
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Describe the activity"
              disabled={isBusy}
            />
          </label>

          <label className="field">
            <span>Action</span>
            <select
              value={action}
              onChange={(event) => setAction(event.target.value as ActivityAction)}
              disabled={isBusy}
            >
              {ACTION_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="primary-button"
            disabled={isBusy || !message.trim()}
          >
            {isSubmitting ? "Adding..." : "Add Activity"}
          </button>
        </form>

        <section className="activity-panel" aria-live="polite" aria-busy={isBusy}>
          <div className="panel-heading">
            <h2>Recent Activity</h2>
            <span>Latest {MAX_ACTIVITIES} items</span>
          </div>

          {isLoading ? (
            <p className="status-message" role="status">
              Loading...
            </p>
          ) : null}

          {!isLoading && error ? (
            <p className="status-message status-error" role="alert">
              {error}
            </p>
          ) : null}

          {!isLoading && !error && activities.length === 0 ? (
            <p className="status-message" role="status">
              No activity yet
            </p>
          ) : null}

          {!isLoading && !error && activities.length > 0 ? (
            <ul className="activity-list">
              {activities.map((activity) => (
                <li key={activity.id} className="activity-item">
                  <div className="activity-topline">
                    <span className={`action-badge action-${activity.action}`}>
                      {activity.action}
                    </span>
                    <time dateTime={activity.createdAt}>
                      {formatCreatedAt(activity.createdAt)}
                    </time>
                  </div>
                  <p>{activity.message}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </section>
    </main>
  );
}
