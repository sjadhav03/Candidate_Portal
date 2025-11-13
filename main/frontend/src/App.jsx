import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CandidateForm from './components/CandidateForm';
import VideoRecording from './components/VideoRecording';
import ReviewPage from './components/ReviewPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<CandidateForm />} />
          <Route path="/video-recording" element={<VideoRecording />} />
          <Route path="/review/:id" element={<ReviewPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;