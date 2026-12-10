import { useNavigate } from "react-router-dom";
import { clearAuthState } from "../hooks/useAuthState";

function Unauthorized() {
    const navigate = useNavigate();

    const handleLogout = () => {
        clearAuthState();
        navigate("/login");
    };

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <div className="fb-page d-flex align-items-center py-4">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-12 col-md-8 col-lg-5">
                        <div className="card border-0 shadow-sm rounded-3 text-center">
                            <div className="card-body p-4 p-md-5">
                                <div className="display-3 mb-3">🔒</div>
                                <h1 className="h2 fw-bold text-danger mb-3">403 – Access Denied</h1>
                                <p className="text-secondary mb-2">
                                    You are not authorized to access this page.
                                </p>
                                <p className="text-muted mb-4">
                                    Your current role does not have permission to view this resource.
                                </p>
                                <div className="d-flex flex-wrap justify-content-center gap-2">
                                    <button
                                        className="btn btn-outline-danger fw-semibold px-4"
                                        onClick={handleLogout}
                                    >
                                        Logout
                                    </button>
                                    <button
                                        className="btn btn-success fw-semibold px-4"
                                        onClick={handleBack}
                                    >
                                        Back
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Unauthorized;
