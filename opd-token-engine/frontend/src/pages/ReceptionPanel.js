/**
 * Reception Panel
 * Token generation and patient management for reception staff
 */

import React, { useState, useEffect } from 'react';
import { patientAPI, tokenAPI, doctorAPI, slotAPI } from '../services/api';
import '../styles/reception.css';

function ReceptionPanel() {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [activeTab, setActiveTab] = useState('new-patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [patientForm, setPatientForm] = useState({
    name: '',
    phone: '',
    email: '',
    ageGroup: 'adult',
    gender: 'male',
  });

  const [tokenForm, setTokenForm] = useState({
    patientId: '',
    doctorId: '',
    slotId: '',
    source: 'walk_in',
  });

  const [emergencyForm, setEmergencyForm] = useState({
    patientName: '',
    patientPhone: '',
    doctorId: '',
    slotId: '',
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [patientsRes, doctorsRes, slotsRes] = await Promise.all([
        patientAPI.getAllPatients(),
        doctorAPI.getAllDoctors(),
        slotAPI.getAllSlots({ status: 'scheduled' }),
      ]);

      setPatients(patientsRes.data.patients);
      setDoctors(doctorsRes.data.doctors);
      setSlots(slotsRes.data.slots);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await patientAPI.createPatient(patientForm);
      setSuccess(`Patient ${response.data.patient.name} created successfully!`);
      setPatients([...patients, response.data.patient]);
      setPatientForm({ name: '', phone: '', email: '', ageGroup: 'adult', gender: 'male' });

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating patient');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateToken = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await tokenAPI.createToken(tokenForm);
      setSuccess(`Token ${response.data.token.tokenNumber} created successfully!`);
      setTokenForm({ patientId: '', doctorId: '', slotId: '', source: 'walk_in' });

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating token');
    } finally {
      setLoading(false);
    }
  };

  const handleEmergencyInsertion = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await tokenAPI.insertEmergency(emergencyForm);
      setSuccess(`Emergency token ${response.data.token.tokenNumber} created!`);
      setEmergencyForm({ patientName: '', patientPhone: '', doctorId: '', slotId: '' });

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating emergency token');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reception-panel">
      <div className="container">
        <h1>👨‍💼 Reception Desk</h1>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="reception-tabs">
          <button
            className={`tab-button ${activeTab === 'new-patient' ? 'active' : ''}`}
            onClick={() => setActiveTab('new-patient')}
          >
            ➕ New Patient
          </button>
          <button
            className={`tab-button ${activeTab === 'generate-token' ? 'active' : ''}`}
            onClick={() => setActiveTab('generate-token')}
          >
            🎫 Generate Token
          </button>
          <button
            className={`tab-button ${activeTab === 'emergency' ? 'active' : ''}`}
            onClick={() => setActiveTab('emergency')}
          >
            🚨 Emergency
          </button>
        </div>

        {/* New Patient Form */}
        {activeTab === 'new-patient' && (
          <div className="card">
            <div className="card-header">
              <h2>Register New Patient</h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleCreatePatient}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={patientForm.name}
                      onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      value={patientForm.phone}
                      onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={patientForm.email}
                      onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Age Group</label>
                    <select
                      value={patientForm.ageGroup}
                      onChange={(e) => setPatientForm({ ...patientForm, ageGroup: e.target.value })}
                    >
                      <option value="child">Child</option>
                      <option value="adult">Adult</option>
                      <option value="senior">Senior</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Gender</label>
                  <select
                    value={patientForm.gender}
                    onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? 'Creating...' : 'Register Patient'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Generate Token Form */}
        {activeTab === 'generate-token' && (
          <div className="card">
            <div className="card-header">
              <h2>Generate Token for Patient</h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleCreateToken}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Select Patient *</label>
                    <select
                      value={tokenForm.patientId}
                      onChange={(e) => setTokenForm({ ...tokenForm, patientId: e.target.value })}
                      required
                    >
                      <option value="">-- Choose a patient --</option>
                      {patients.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Select Doctor *</label>
                    <select
                      value={tokenForm.doctorId}
                      onChange={(e) => setTokenForm({ ...tokenForm, doctorId: e.target.value })}
                      required
                    >
                      <option value="">-- Choose a doctor --</option>
                      {doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.specialization})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Select Slot *</label>
                    <select
                      value={tokenForm.slotId}
                      onChange={(e) => setTokenForm({ ...tokenForm, slotId: e.target.value })}
                      required
                    >
                      <option value="">-- Choose a slot --</option>
                      {slots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.startTime} - {s.endTime} ({s.currentCount}/{s.maxCapacity})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Token Source *</label>
                    <select
                      value={tokenForm.source}
                      onChange={(e) => setTokenForm({ ...tokenForm, source: e.target.value })}
                    >
                      <option value="online_booking">Online Booking</option>
                      <option value="walk_in">Walk-in</option>
                      <option value="priority">Paid Priority</option>
                      <option value="follow_up">Follow-up</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Token'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Emergency Token Form */}
        {activeTab === 'emergency' && (
          <div className="card">
            <div className="card-header">
              <h2>🚨 Emergency Token Insertion</h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleEmergencyInsertion}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Patient Name *</label>
                    <input
                      type="text"
                      value={emergencyForm.patientName}
                      onChange={(e) =>
                        setEmergencyForm({ ...emergencyForm, patientName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Patient Phone *</label>
                    <input
                      type="tel"
                      value={emergencyForm.patientPhone}
                      onChange={(e) =>
                        setEmergencyForm({ ...emergencyForm, patientPhone: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Doctor *</label>
                    <select
                      value={emergencyForm.doctorId}
                      onChange={(e) =>
                        setEmergencyForm({ ...emergencyForm, doctorId: e.target.value })
                      }
                      required
                    >
                      <option value="">-- Choose a doctor --</option>
                      {doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.specialization})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Slot *</label>
                    <select
                      value={emergencyForm.slotId}
                      onChange={(e) =>
                        setEmergencyForm({ ...emergencyForm, slotId: e.target.value })
                      }
                      required
                    >
                      <option value="">-- Choose a slot --</option>
                      {slots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.startTime} - {s.endTime}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="emergency-warning">
                  <p>
                    ⚠️ Emergency tokens get the <strong>highest priority</strong> and will be
                    inserted at the front of the queue.
                  </p>
                </div>

                <button type="submit" className="btn btn-danger btn-lg" disabled={loading}>
                  {loading ? 'Inserting...' : 'Insert Emergency Token'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReceptionPanel;
