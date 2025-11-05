import EmptyState from "../EmptyState";

export default function EmptyStateExample() {
  return (
    <div className="space-y-4">
      <div className="h-[400px] bg-background border border-border rounded-md">
        <EmptyState type="no-conversations" />
      </div>
      <div className="h-[400px] bg-background border border-border rounded-md">
        <EmptyState type="no-messages" />
      </div>
    </div>
  );
}
