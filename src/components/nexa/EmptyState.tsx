interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <article className="empty-state mini-card">
      <div className="empty-state-icon" aria-hidden>
        ◇
      </div>
      <h4>{title}</h4>
      <p className="muted">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-outline" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </article>
  );
}
