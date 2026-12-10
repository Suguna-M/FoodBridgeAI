import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuthState } from "../hooks/useAuthState";
import {
    getNotifications,
    markAllNotificationsRead,
    markNotificationRead,
} from "../services/notificationService";

function formatRelativeTime(value) {
    const timestamp = new Date(value).getTime();
    if (Number.isNaN(timestamp)) {
        return "";
    }

    const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
    if (minutes === 0) {
        return "Just now";
    }
    if (minutes === 1) {
        return "1 min ago";
    }
    if (minutes < 60) {
        return `${minutes} mins ago`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours === 1) {
        return "1 hour ago";
    }
    if (hours < 24) {
        return `${hours} hours ago`;
    }

    const days = Math.floor(hours / 24);
    return days === 1 ? "1 day ago" : `${days} days ago`;
}

function NotificationBell() {
    const location = useLocation();
    const navigate = useNavigate();
    const { role } = useAuthState();
    const notificationRef = useRef(null);
    const [notifications, setNotifications] = useState([]);
    const [openPath, setOpenPath] = useState(null);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const isOpen = openPath === location.pathname;

    useEffect(() => {
        const closeOnOutsideInteraction = (event) => {
            if (!notificationRef.current?.contains(event.target)) {
                setOpenPath(null);
            }
        };

        document.addEventListener("mousedown", closeOnOutsideInteraction);
        document.addEventListener("touchstart", closeOnOutsideInteraction);

        return () => {
            document.removeEventListener("mousedown", closeOnOutsideInteraction);
            document.removeEventListener("touchstart", closeOnOutsideInteraction);
        };
    }, []);

    useEffect(() => {
        let isActive = true;

        const pollNotifications = async () => {
            try {
                const response = await getNotifications();
                if (isActive) {
                    setNotifications(response.data);
                    setErrorMessage("");
                }
            } catch (error) {
                console.error("Failed to load notifications:", error);
                if (isActive) {
                    setErrorMessage(
                        error.response?.data?.message || "Unable to load notifications."
                    );
                }
            } finally {
                if (isActive) {
                    setHasLoaded(true);
                }
            }
        };

        pollNotifications();
        const intervalId = window.setInterval(pollNotifications, 30000);
        return () => {
            isActive = false;
            window.clearInterval(intervalId);
        };
    }, []);

    const unreadCount = useMemo(
        () => notifications.filter((notification) => !notification.isRead).length,
        [notifications]
    );

    const handleMarkRead = async (id) => {
        try {
            await markNotificationRead(id);
            setNotifications((current) => current.map((notification) =>
                notification.id === id
                    ? { ...notification, isRead: true }
                    : notification
            ));
        } catch (error) {
            console.error("Failed to mark notification as read:", error);
            setErrorMessage(
                error.response?.data?.message || "Unable to update this notification."
            );
        }
    };

    const getNotificationPath = (notification) => {
        const normalizedRole = role?.toUpperCase();
        const type = notification.type?.toUpperCase() ?? "";

        if (normalizedRole === "ADMIN") {
            return type === "REPORT" ? "/admin/users" : "/admin";
        }

        if (normalizedRole === "DONOR") {
            return type.includes("PICKUP") || type.includes("DONATION")
                ? "/my-donations"
                : "/received-requests";
        }

        if (normalizedRole === "NGO") {
            return type === "FOOD_AVAILABLE"
                ? "/foods"
                : "/my-requests";
        }

        return "/dashboard";
    };

    const handleNotificationClick = async (notification) => {
        if (!notification.isRead) {
            await handleMarkRead(notification.id);
        }

        setOpenPath(null);
        navigate(getNotificationPath(notification));
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllNotificationsRead();
            setNotifications((current) => current.map((notification) => ({
                ...notification,
                isRead: true,
            })));
        } catch (error) {
            console.error("Failed to mark all notifications as read:", error);
            setErrorMessage(
                error.response?.data?.message || "Unable to update notifications."
            );
        }
    };

    return (
        <div className="dropdown position-relative" ref={notificationRef}>
            <button
                type="button"
                className="btn btn-outline-light position-relative fb-notification-trigger"
                aria-label={unreadCount > 0
                    ? `Notifications, ${unreadCount} unread`
                    : "Notifications"}
                aria-expanded={isOpen}
                aria-controls="fb-notifications-panel"
                onClick={() => setOpenPath(isOpen ? null : location.pathname)}
            >
                <span aria-hidden="true">🔔</span>
                {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div
                    id="fb-notifications-panel"
                    className="dropdown-menu dropdown-menu-end show fb-notifications-panel p-0 shadow-sm rounded-3"
                >
                    <div className="d-flex justify-content-between align-items-center gap-2 p-3 border-bottom">
                        <div>
                            <h2 className="h6 fw-bold text-forest mb-0">Notifications</h2>
                            <span className="text-secondary small">
                                {unreadCount} unread
                            </span>
                        </div>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-success"
                                onClick={handleMarkAllRead}
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    {errorMessage && (
                        <div className="alert alert-danger rounded-0 mb-0 py-2 px-3" role="alert">
                            {errorMessage}
                        </div>
                    )}

                    {!hasLoaded ? (
                        <p className="text-secondary text-center p-4 mb-0">
                            Loading notifications…
                        </p>
                    ) : notifications.length === 0 ? (
                        <p className="text-secondary text-center p-4 mb-0">
                            You&apos;re all caught up.
                        </p>
                    ) : (
                        <div className="list-group list-group-flush fb-notifications-list">
                            {notifications.map((notification) => (
                                <button
                                    key={notification.id}
                                    type="button"
                                    className={`list-group-item list-group-item-action text-start fb-notification-item ${
                                        notification.isRead ? "" : "bg-success-subtle"
                                    }`}
                                    onClick={() => handleNotificationClick(notification)}
                                >
                                    <span className="d-flex justify-content-between align-items-start gap-2">
                                        <span className="fw-semibold">
                                            {notification.message}
                                        </span>
                                        {!notification.isRead && (
                                            <span className="badge rounded-pill bg-success">
                                                New
                                            </span>
                                        )}
                                    </span>
                                    <span className="d-flex justify-content-between align-items-center mt-2">
                                        <span className="text-secondary small">
                                            {notification.type?.replaceAll("_", " ")}
                                        </span>
                                        <span className="text-secondary small">
                                            {formatRelativeTime(notification.createdAt)}
                                        </span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default NotificationBell;
