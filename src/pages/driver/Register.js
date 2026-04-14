import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../customer/Register.css';

function DriverRegister() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    license_number: '',
    rc_number: '',
    insurance_number: '',
    id_proof_number: '',
    vehicle_type: 'Mini',
    vehicle_number: '',
    vehicle_model: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const result = await register(formData, 'driver');

    if (result.success) {
      navigate('/driver/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <h2>Driver Registration</h2>
        <p className="subtitle">Join as a CABevo Ride driver</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} pattern="[0-9]{10}" required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>License Number</label>
            <input type="text" name="license_number" value={formData.license_number} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>RC Number</label>
            <input type="text" name="rc_number" value={formData.rc_number} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Insurance Number</label>
            <input type="text" name="insurance_number" value={formData.insurance_number} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>ID Proof Number</label>
            <input type="text" name="id_proof_number" value={formData.id_proof_number} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Vehicle Type</label>
            <select name="vehicle_type" value={formData.vehicle_type} onChange={handleChange}>
              <option value="Bike">Bike</option>
              <option value="Auto">Auto</option>
              <option value="Mini">Mini</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
            </select>
          </div>

          <div className="form-group">
            <label>Vehicle Number</label>
            <input type="text" name="vehicle_number" value={formData.vehicle_number} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Vehicle Model</label>
            <input type="text" name="vehicle_model" value={formData.vehicle_model} onChange={handleChange} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="links">
          <p>Already have an account? <Link to="/driver/login">Login</Link></p>
          <p><Link to="/">Back to Home</Link></p>
        </div>
      </div>
    </div>
  );
}

export default DriverRegister;
