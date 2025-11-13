import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function CandidateForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    positionAppliedFor: '',
    currentPosition: '',
    experienceYears: ''
  });
  const [resume, setResume] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setErrors(prev => ({ ...prev, resume: 'Only PDF files are allowed' }));
        setResume(null);
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, resume: 'Resume file size must not exceed 5 MB' }));
        setResume(null);
        e.target.value = '';
        return;
      }
      setResume(file);
      setErrors(prev => ({ ...prev, resume: '' }));
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('candidateFormData');
    const savedResumeData = sessionStorage.getItem('resumeData');
    const savedResumeName = sessionStorage.getItem('resumeFile');

    if (saved) {
      try {
        setFormData(JSON.parse(saved));
      } catch (parseErr) {
        console.warn('Unable to parse saved form data', parseErr);
      }
    }

    if (savedResumeData && savedResumeName) {
      (async () => {
        try {
          const res = await fetch(savedResumeData);
          const blob = await res.blob();
          const file = new File([blob], savedResumeName, { type: 'application/pdf' });
          setResume(file);
        } catch (restoreErr) {
          console.error('Failed to restore resume from sessionStorage', restoreErr);
        }
      })();
    }
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First Name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last Name is required';
    if (!formData.positionAppliedFor.trim()) newErrors.positionAppliedFor = 'Position Applied For is required';
    if (!formData.currentPosition.trim()) newErrors.currentPosition = 'Current Position is required';
    if (!formData.experienceYears || formData.experienceYears <= 0)
      newErrors.experienceYears = 'Experience must be a positive number';
    if (!resume) newErrors.resume = 'Resume is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validateForm()) {
      sessionStorage.setItem('candidateFormData', JSON.stringify(formData));
      sessionStorage.setItem('resumeFile', resume.name);

      const reader = new FileReader();
      reader.onload = (e) => {
        sessionStorage.setItem('resumeData', e.target.result);
        navigate('/video-recording');
      };
      reader.readAsDataURL(resume);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center vh-100 bg-light">
      <div className="card shadow-lg border-0 p-4" style={{ width: '650px', borderRadius: '20px' }}>
        <div className="text-center mb-4">
          <h2 className="fw-bold text-primary">Candidate Information</h2>
          <p className="text-muted">Please fill in all required details below</p>
        </div>

        <form onSubmit={handleNext}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">First Name <span className="text-danger">*</span></label>
              <input
                type="text"
                className={`form-control shadow-sm ${errors.firstName ? 'is-invalid' : ''}`}
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Enter first name"
              />
              {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Last Name <span className="text-danger">*</span></label>
              <input
                type="text"
                className={`form-control shadow-sm ${errors.lastName ? 'is-invalid' : ''}`}
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Enter last name"
              />
              {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Position Applied For <span className="text-danger">*</span></label>
            <select
              className={`form-select shadow-sm ${errors.positionAppliedFor ? 'is-invalid' : ''}`}
              name="positionAppliedFor"
              value={formData.positionAppliedFor}
              onChange={handleChange}
            >
              <option value="">Select Position</option>
              <option value="Software Engineer">Software Engineer</option>
              <option value="Frontend Developer">Frontend Developer</option>
              <option value="Backend Developer">Backend Developer</option>
              <option value="Full Stack Developer">Full Stack Developer</option>
              <option value="DevOps Engineer">DevOps Engineer</option>
              <option value="Data Scientist">Data Scientist</option>
              <option value="Product Manager">Product Manager</option>
              <option value="UI/UX Designer">UI/UX Designer</option>
            </select>
            {errors.positionAppliedFor && <div className="invalid-feedback">{errors.positionAppliedFor}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Current Position <span className="text-danger">*</span></label>
            <input
              type="text"
              className={`form-control shadow-sm ${errors.currentPosition ? 'is-invalid' : ''}`}
              name="currentPosition"
              value={formData.currentPosition}
              onChange={handleChange}
              placeholder="e.g. Junior Developer"
            />
            {errors.currentPosition && <div className="invalid-feedback">{errors.currentPosition}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Experience (Years) <span className="text-danger">*</span></label>
            <input
              type="number"
              className={`form-control shadow-sm ${errors.experienceYears ? 'is-invalid' : ''}`}
              name="experienceYears"
              value={formData.experienceYears}
              onChange={handleChange}
              min="0"
              step="0.1"
              placeholder="e.g. 2.5"
            />
            {errors.experienceYears && <div className="invalid-feedback">{errors.experienceYears}</div>}
          </div>

          <div className="mb-4">
            <label className="form-label">Upload Resume (PDF, ≤5MB) <span className="text-danger">*</span></label>
            <input
              type="file"
              className={`form-control shadow-sm ${errors.resume ? 'is-invalid' : ''}`}
              accept=".pdf"
              onChange={handleFileChange}
            />
            {resume && <small className="text-success d-block mt-1">✔ {resume.name}</small>}
            {errors.resume && <div className="invalid-feedback d-block">{errors.resume}</div>}
          </div>

          <div className="d-grid">
            <button type="submit" className="btn btn-primary btn-lg rounded-pill shadow-sm">
              Next ➜
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CandidateForm;
