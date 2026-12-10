import { useEffect, useState } from "react";
import StatusBadge from "../components/StatusBadge";
import {
    approveAdminUser,
    deleteAdminUser,
    getAdminUsers,
    suspendAdminUser,
} from "../services/adminService";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyUserId, setBusyUserId] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        let isCurrent = true;

        getAdminUsers()
            .then((response) => {
                if (isCurrent) {
                    setUsers(response.data);
                }
            })
            .catch((error) => {
                console.error("Failed to load admin users:", error);
                if (isCurrent) {
                    setErrorMessage(
                        error.response?.data?.message || "Unable to load user accounts."
                    );
                }
            })
            .finally(() => {
                if (isCurrent) {
                    setLoading(false);
                }
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    const handleUserAction = async (id, action) => {
        if (action === "delete"
            && !window.confirm("Delete this user account and its associated records?")) {
            return;
        }

        setBusyUserId(id);
        setErrorMessage("");
        setSuccessMessage("");

        try {
            if (action === "approve") {
                await approveAdminUser(id);
                setUsers((currentUsers) => currentUsers.map((user) =>
                    user.id === id ? { ...user, status: "APPROVED" } : user
                ));
            } else if (action === "suspend") {
                await suspendAdminUser(id);
                setUsers((currentUsers) => currentUsers.map((user) =>
                    user.id === id ? { ...user, status: "SUSPENDED" } : user
                ));
            } else if (action === "delete") {
                await deleteAdminUser(id);
                setUsers((currentUsers) => currentUsers.filter((user) => user.id !== id));
            }

            setSuccessMessage(
                action === "delete"
                    ? "User account deleted."
                    : `User account ${action === "approve" ? "approved" : "suspended"}.`
            );
        } catch (error) {
            console.error(`Failed to ${action} user:`, error);
            setErrorMessage(
                error.response?.data?.message || `Unable to ${action} this account.`
            );
        } finally {
            setBusyUserId(null);
        }
    };

    return (
        <main className="fb-page py-4 py-md-5">
            <div className="container">
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4">
                    <div>
                        <p className="text-success fw-semibold mb-1">Administration</p>
                        <h1 className="h2 fw-bold text-forest mb-0">User Management</h1>
                    </div>
                    <span className="text-secondary small">
                        {loading ? "Loading users…" : `${users.length} accounts`}
                    </span>
                </div>

                {errorMessage && (
                    <div className="alert alert-danger rounded-3" role="alert">
                        {errorMessage}
                    </div>
                )}
                {successMessage && (
                    <div className="alert alert-success rounded-3" role="status">
                        {successMessage}
                    </div>
                )}

                <div className="table-responsive card border-0 shadow-sm rounded-3">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th scope="col">Name</th>
                                <th scope="col">Email</th>
                                <th scope="col">Role</th>
                                <th scope="col">Status</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && users.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center text-secondary py-4">
                                        No donor or NGO accounts found.
                                    </td>
                                </tr>
                            )}
                            {users.map((user) => {
                                const status = user.status || "APPROVED";
                                const isBusy = busyUserId === user.id;

                                return (
                                    <tr key={user.id}>
                                        <td className="fw-semibold">{user.fullName}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <span className="badge rounded-pill text-bg-light border">
                                                {user.role}
                                            </span>
                                        </td>
                                        <td><StatusBadge status={status} /></td>
                                        <td>
                                            <div className="d-flex flex-wrap gap-2">
                                                <button
                                                    className="btn btn-success btn-sm"
                                                    type="button"
                                                    onClick={() => handleUserAction(user.id, "approve")}
                                                    disabled={isBusy || status === "APPROVED"}
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    className="btn btn-outline-warning btn-sm"
                                                    type="button"
                                                    onClick={() => handleUserAction(user.id, "suspend")}
                                                    disabled={isBusy || status === "SUSPENDED"}
                                                >
                                                    Suspend
                                                </button>
                                                <button
                                                    className="btn btn-outline-danger btn-sm"
                                                    type="button"
                                                    onClick={() => handleUserAction(user.id, "delete")}
                                                    disabled={isBusy}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    );
}

export default AdminUsers;
