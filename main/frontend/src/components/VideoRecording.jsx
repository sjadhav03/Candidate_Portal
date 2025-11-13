import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function VideoRecording() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const [stream, setStream] = useState(null);
  const [recording, setRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    const formData = sessionStorage.getItem('candidateFormData');
    if (!formData) navigate('/');

    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  useEffect(() => {
    let interval;
    if (recording) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev >= 90) {
            stopRecording();
            return 90;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [recording]);

  const requestCameraAccess = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        try {
          videoRef.current.muted = true;
          await videoRef.current.play();
        } catch (err) {
          console.warn('Autoplay prevented:', err);
        }
      }
      setPermissionGranted(true);
      setError('');
    } catch (err) {
      setError('Camera or microphone access denied. Please allow permissions.');
    }
  };

  const startRecording = () => {
    if (!stream) {
      setError('Please enable camera access first');
      return;
    }

    chunksRef.current = [];
    const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8,opus' });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setRecordedVideo(blob);
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setRecording(true);
    setTimer(0);
    setError('');
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    }
  };

  const handleSubmit = async () => {
    if (!recordedVideo) {
      setError('Please record a video before submitting');
      return;
    }

    if (timer > 90) {
      setError('Video duration exceeds 90 seconds.');
      return;
    }

    setLoading(true);
    try {
      const formDataStr = sessionStorage.getItem('candidateFormData');
      const resumeData = sessionStorage.getItem('resumeData');
      if (!formDataStr || !resumeData) throw new Error('Form data not found.');

      const formData = JSON.parse(formDataStr);

      const videoBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(recordedVideo);
      });

      const resumeBlob = await fetch(resumeData).then(r => r.blob());
      const resumeFile = new File([resumeBlob], sessionStorage.getItem('resumeFile'), { type: 'application/pdf' });

      const submitData = new FormData();
      Object.entries(formData).forEach(([key, val]) => submitData.append(key, val));
      submitData.append('resume', resumeFile);
      submitData.append('videoData', videoBase64);
      submitData.append('videoDuration', timer);

      const response = await axios.post('http://localhost:5000/api/candidate/submit', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      sessionStorage.clear();
      navigate(`/review/${response.data.candidateId}`);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Submission failed.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="container my-5">
      <div className="card shadow-lg border-0 rounded-4">
        <div className="card-header bg-primary text-white text-center py-3 rounded-top-4">
          <h3 className="mb-0">🎥 Candidate Video Recording</h3>
        </div>

        <div className="card-body p-4">
          <div className="alert alert-info">
            <h5 className="fw-bold mb-2">📋 Recording Instructions</h5>
            <ul className="mb-0 ps-3">
              <li>Introduce yourself briefly.</li>
              <li>Explain why you’re interested in this role.</li>
              <li>Highlight your relevant experience.</li>
              <li>Share your long-term goals (Max 90 seconds).</li>
            </ul>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="row mt-4">
            <div className="col-md-8 mb-3">
              <div className="border rounded-4 p-2 bg-dark text-center">
                {!permissionGranted && !recordedVideo && (
                  <div className="text-white d-flex flex-column justify-content-center align-items-center" style={{ height: '380px' }}>
                    <i className="bi bi-camera-video-fill display-3 mb-3"></i>
                    <p>Click below to enable your camera</p>
                  </div>
                )}

                {permissionGranted && !recordedVideo && (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-100 rounded-3"
                    style={{ maxHeight: '400px' }}
                  />
                )}

                {recordedVideo && (
                  <video
                    src={URL.createObjectURL(recordedVideo)}
                    controls
                    className="w-100 rounded-3"
                    style={{ maxHeight: '400px' }}
                  />
                )}
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body text-center">
                  <h5 className="fw-bold mb-3">Timer</h5>
                  <h1 className={`fw-bold ${timer > 80 ? 'text-danger' : 'text-primary'}`}>
                    {formatTime(timer)}
                  </h1>
                  <p className="text-muted small mb-3">Max: 1:30 minutes</p>

                  {timer >= 90 && (
                    <div className="alert alert-warning small py-2">
                      Maximum time reached!
                    </div>
                  )}

                  <div className="d-grid gap-2 mt-3">
                    {!permissionGranted && !recordedVideo && (
                      <button className="btn btn-success btn-lg" onClick={requestCameraAccess}>
                        <i className="bi bi-camera-video me-2"></i>Enable Camera
                      </button>
                    )}

                    {permissionGranted && !recording && !recordedVideo && (
                      <button className="btn btn-danger btn-lg" onClick={startRecording}>
                        <i className="bi bi-record-circle me-2"></i>Start Recording
                      </button>
                    )}

                    {recording && (
                      <button className="btn btn-warning btn-lg" onClick={stopRecording}>
                        <i className="bi bi-stop-circle me-2"></i>Stop Recording
                      </button>
                    )}

                    {recordedVideo && !recording && (
                      <>
                        <button
                          className="btn btn-secondary"
                          onClick={() => {
                            setRecordedVideo(null);
                            setTimer(0);
                            requestCameraAccess();
                          }}
                        >
                          <i className="bi bi-arrow-repeat me-2"></i>Record Again
                        </button>
                        <button
                          className="btn btn-primary btn-lg"
                          onClick={handleSubmit}
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Submitting...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-send-check-fill me-2"></i>Submit Application
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-center mt-3">
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => navigate('/')}
                  disabled={loading}
                >
                  <i className="bi bi-arrow-left me-2"></i>Back to Form
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideoRecording;
