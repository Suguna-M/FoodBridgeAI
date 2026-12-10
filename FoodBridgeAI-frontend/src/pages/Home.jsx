import { Link } from "react-router-dom";

function Home() {
    return (
        <div className="fb-page fb-hero">
            <div className="container py-5">
                <div className="row align-items-center g-4">
                    <div className="col-lg-6">
                        <p className="text-success fw-bold mb-2">Surplus food, shared with care</p>
                        <h1 className="display-5 fw-bold text-forest mb-3">FoodBridge</h1>
                        <p className="lead text-secondary mb-4">
                            Welcome to FoodBridge. Donors list extra meals, and NGOs request them before they go to waste.
                        </p>
                        <div className="d-flex flex-wrap gap-2">
                            <Link className="btn btn-success btn-lg px-4" to="/login">
                                Login
                            </Link>
                            <Link className="btn btn-outline-success btn-lg px-4" to="/register">
                                Create account
                            </Link>
                        </div>
                    </div>
                    <div className="col-lg-6">
                        <div className="card border-0 shadow-sm rounded-3">
                            <div className="card-body p-4 p-md-5">
                                <h2 className="h4 fw-bold text-forest mb-3">How it works</h2>
                                <div className="d-flex align-items-center justify-content-between border-bottom py-3">
                                    <span className="fw-semibold">1. Donors list surplus food</span>
                                    <span className="badge rounded-pill badge-status badge-available">AVAILABLE</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between border-bottom py-3">
                                    <span className="fw-semibold">2. NGOs request a pickup</span>
                                    <span className="badge rounded-pill badge-status badge-requested">REQUESTED</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between py-3">
                                    <span className="fw-semibold">3. Donors approve the match</span>
                                    <span className="badge rounded-pill badge-status badge-approved">APPROVED</span>
                                </div>
                            </div>
                        </div>
                        <p className="text-center text-muted small mt-3 mb-0">
                            “Turning surplus meals into shared hope — connecting food donors with the people who need it most.”
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Home;
