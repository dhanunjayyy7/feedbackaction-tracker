import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FeedbackList from './pages/FeedbackList';
import FeedbackDetail from './pages/FeedbackDetail';
import FeedbackNew from './pages/FeedbackNew';
import ActionList from './pages/ActionList';
import ActionDetail from './pages/ActionDetail';
import Analytics from './pages/Analytics';
import Users from './pages/Users';
import './App.css';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="feedback" element={<FeedbackList />} />
            <Route path="feedback/new" element={<FeedbackNew />} />
            <Route path="feedback/:id" element={<FeedbackDetail />} />
            <Route path="actions" element={<ActionList />} />
            <Route path="actions/:id" element={<ActionDetail />} />
            <Route path="analytics" element={<ProtectedRoute roles={['admin', 'teamlead']}><Analytics /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute roles={['admin', 'teamlead']}><Users /></ProtectedRoute>} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
