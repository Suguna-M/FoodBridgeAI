const STATUS_TONES = {
    AVAILABLE: "badge-available",
    REQUESTED: "badge-requested",
    APPROVED: "badge-approved",
    REJECTED: "badge-rejected",
    COMPLETED: "badge-completed",
    EXPIRED: "badge-expired",
    PENDING: "badge-pending",
    SUSPENDED: "badge-rejected",
};

function StatusBadge({ status }) {
    const key = String(status || "").toUpperCase();
    const tone = STATUS_TONES[key] || "badge-expired";

    return (
        <span className={`badge rounded-pill badge-status ${tone}`}>
            {status}
        </span>
    );
}

export default StatusBadge;
