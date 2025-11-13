import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

function ReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCandidate();
  }, [id]);

  const fetchCandidate = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/candidate/${id}`);
      setCandidate(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching candidate:", err);
      setError("Failed to load candidate information");
      setLoading(false);
    }
  };

  const handleDownloadResume = () => {
    window.open(`http://localhost:5000/api/candidate/${id}/resume`, "_blank");
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-3">Loading candidate information...</p>
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">{error || "Candidate not found"}</div>
        <button className="btn btn-primary" onClick={() => navigate("/")}>
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{
        background: "linear-gradient(135deg, #e0f7fa, #f1f8e9)",
        padding: "40px 0",
      }}
    >
      <div
        className="card shadow-lg border-0 p-4"
        style={{
          width: "900px",
          borderRadius: "20px",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
        }}
      >
        {/* Header */}
        <div className="text-center mb-4">
          <i
            className="bi bi-check-circle-fill text-success"
            style={{ fontSize: "3rem" }}
          ></i>
          <h2 className="fw-bold mt-2 text-success">
            Application Submitted Successfully!
          </h2>
          <p className="text-muted">
            Thank you for your application! Your details are now saved.
          </p>
        </div>

        {/* Candidate Info Section */}
        <h4 className="border-bottom pb-2 mb-4 text-primary">
          <i className="bi bi-person-badge me-2"></i>
          Candidate Information
        </h4>

        <div className="row mb-4">
          <div className="col-md-6">
            <ul className="list-group list-group-flush">
              <li className="list-group-item">
                <strong>First Name:</strong> {candidate.firstName}
              </li>
              <li className="list-group-item">
                <strong>Last Name:</strong> {candidate.lastName}
              </li>
              <li className="list-group-item">
                <strong>Position Applied:</strong> {candidate.positionAppliedFor}
              </li>
            </ul>
          </div>
          <div className="col-md-6">
            <ul className="list-group list-group-flush">
              <li className="list-group-item">
                <strong>Current Position:</strong> {candidate.currentPosition}
              </li>
              <li className="list-group-item">
                <strong>Experience:</strong> {candidate.experienceYears} years
              </li>
              <li className="list-group-item">
                <strong>Submitted On:</strong> {formatDate(candidate.createdAt)}
              </li>
            </ul>
          </div>
        </div>

        {/* Resume Section */}
        <h4 className="border-bottom pb-2 mb-4 text-primary">
          <i className="bi bi-file-earmark-pdf me-2"></i>
          Resume
        </h4>

        <div className="card bg-light border-0 shadow-sm mb-4">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <i
                className="bi bi-file-pdf text-danger me-2"
                style={{ fontSize: "2rem" }}
              ></i>
              <span className="fw-bold">{candidate.resumeFileName}</span>
            </div>
            <button
              className="btn btn-outline-primary"
              onClick={handleDownloadResume}
            >
              <i className="bi bi-download me-2"></i>Download
            </button>
          </div>
        </div>

        {/* Video Section */}
        <h4 className="border-bottom pb-2 mb-4 text-primary">
          <i className="bi bi-camera-video me-2"></i>
          Introduction Video
        </h4>

        <div className="row mb-4">
          <div className="col-md-8 mb-3 mb-md-0">
            <div className="ratio ratio-16x9 border rounded shadow-sm">
              <video
                src={candidate.videoData}
                controls
                className="w-100 rounded"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 bg-light shadow-sm h-100">
              <div className="card-body">
                <h6 className="fw-bold text-secondary mb-3">
                  <i className="bi bi-info-circle me-2"></i>Video Details
                </h6>
                <p className="mb-2">
                  <small className="text-muted">Duration:</small>{" "}
                  <strong>
                    {Math.floor(candidate.videoDuration / 60)}:
                    {(candidate.videoDuration % 60).toString().padStart(2, "0")}{" "}
                    minutes
                  </strong>
                </p>
                <p className="mb-2">
                  <small className="text-muted">Format:</small>{" "}
                  <strong>WebM</strong>
                </p>
                <p className="mb-2">
                  <small className="text-muted">Status:</small>{" "}
                  <span className="badge bg-success">Recorded</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Info + Actions */}
        <div className="alert alert-info">
          <strong>Next Steps:</strong> Our team will review your application
          and contact you within <strong>5-7 business days</strong>.
        </div>

        <div className="d-flex justify-content-center gap-3 mt-4">
          <button
            className="btn btn-primary btn-lg rounded-pill px-4"
            onClick={() => navigate("/")}
          >
            <i className="bi bi-house-door me-2"></i>Submit Another
          </button>
          <button
            className="btn btn-outline-secondary btn-lg rounded-pill px-4"
            onClick={() => window.print()}
          >
            <i className="bi bi-printer me-2"></i>Print Summary
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReviewPage;
