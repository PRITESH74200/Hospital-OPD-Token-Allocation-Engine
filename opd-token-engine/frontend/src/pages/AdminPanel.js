/**
 * Admin Panel
 * Doctor and slot management for administrators
 */

import React, { useState, useEffect } from 'react';
import { doctorAPI, slotAPI } from '../services/api';
import '../styles/admin.css';

function AdminPanel() {
  const [activeTab, setActiveTab] = useState('doctors');
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialization: '',
    licenseNumber: '',
    phone: '',
    email: '',
  });

  const [slotForm, setSlotForm] = useState({
    doctorId: '',
    slotDate: '',
    startTime: '',
    endTime: '',
    maxCapacity: 10,
  });

  useEffect(() => {
    loadDoctors();
    loadSlots();
  }, []);

  const loadDoctors = async () => {
    try {
      const response = await doctorAPI.getAllDoctors();
      setDoctors(response.data.doctors);
    } catch (err) {
      console.error('Error loading doctors:', err);
    }
  };

  const loadSlots = async () => {
    try {
      const response = await slotAPI.getAllSlots();
      setSlots(response.data.slots);
    } catch (err) {
      console.error('Error loading slots:', err);
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await doctorAPI.addDoctor(doctorForm);
      setSuccess(`Doctor ${response.data.doctor.name} added successfully!`);
      setDoctors([...doctors, response.data.doctor]);
      setDoctorForm({
        name: '',
        specialization: '',
        licenseNumber: '',
        phone: '',
        email: '',
      });

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding doctor');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await slotAPI.createSlot(slotForm);
      setSuccess('Slot created successfully!');
      setSlots([...slots, response.data.slot]);
      setSlotForm({
        doctorId: '',
        slotDate: '',
        startTime: '',
        endTime: '',
        maxCapacity: 10,
      });

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating slot');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDoctor = async (doctorId) => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        await doctorAPI.deleteDoctor(doctorId);
        setDoctors(doctors.filter((d) => d.id !== doctorId));
        setSuccess('Doctor deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.response?.data?.message || 'Error deleting doctor');
      }
    }
  };

  return (
    <div className="admin-panel">
      <div className="container">
        <h1>⚙️ Admin Panel</h1>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="admin-tabs">
          <button
            className={`tab-button ${activeTab === 'doctors' ? 'active' : ''}`}
            onClick={() => setActiveTab('doctors')}
          >
            👨‍⚕️ Manage Doctors
          </button>
          <button
            className={`tab-button ${activeTab === 'slots' ? 'active' : ''}`}
            onClick={() => setActiveTab('slots')}
          >
            ⏰ Manage Slots
          </button>
        </div>

        {/* Doctors Management */}
        {activeTab === 'doctors' && (
          <>
            <div className="card">
              <div className="card-header">
                <h2>Add New Doctor</h2>
              </div>
              <div className="card-body">
                <form onSubmit={handleAddDoctor}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Doctor Name *</label>
                      <input
                        type="text"
                        value={doctorForm.name}
                        onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Specialization *</label>
                      <input
                        type="text"
                        value={doctorForm.specialization}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, specialization: e.target.value })
                        }
                        placeholder="e.g., General Medicine"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>License Number *</label>
                      <input
                        type="text"
                        value={doctorForm.licenseNumber}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, licenseNumber: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone</label>
                      <input
                        type="tel"
                        value={doctorForm.phone}
                        onChange={(e) => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={doctorForm.email}
                      onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Adding...' : 'Add Doctor'}
                  </button>
                </form>
              </div>
            </div>

            {/* Doctors List */}
            <div className="card">
              <div className="card-header">
                <h2>📋 Registered Doctors</h2>
              </div>
              <div className="card-body">
                <table className="doctors-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Specialization</th>
                      <th>License</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.map((doctor) => (
                      <tr key={doctor.id}>
                        <td className="font-weight-600">{doctor.name}</td>
                        <td>{doctor.specialization}</td>
                        <td>{doctor.licenseNumber}</td>
                        <td>{doctor.phone || '--'}</td>
                        <td>{doctor.email || '--'}</td>
                        <td>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteDoctor(doctor.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Slots Management */}
        {activeTab === 'slots' && (
          <>
            <div className="card">
              <div className="card-header">
                <h2>Create New Slot</h2>
              </div>
              <div className="card-body">
                <form onSubmit={handleCreateSlot}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Doctor *</label>
                      <select
                        value={slotForm.doctorId}
                        onChange={(e) => setSlotForm({ ...slotForm, doctorId: e.target.value })}
                        required
                      >
                        <option value="">-- Select a doctor --</option>
                        {doctors.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Date *</label>
                      <input
                        type="date"
                        value={slotForm.slotDate}
                        onChange={(e) => setSlotForm({ ...slotForm, slotDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Start Time *</label>
                      <input
                        type="time"
                        value={slotForm.startTime}
                        onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>End Time *</label>
                      <input
                        type="time"
                        value={slotForm.endTime}
                        onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Max Capacity *</label>
                    <input
                      type="number"
                      min="1"
                      value={slotForm.maxCapacity}
                      onChange={(e) => setSlotForm({ ...slotForm, maxCapacity: parseInt(e.target.value) })}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Slot'}
                  </button>
                </form>
              </div>
            </div>

            {/* Slots List */}
            <div className="card">
              <div className="card-header">
                <h2>📋 Available Slots</h2>
              </div>
              <div className="card-body">
                <table className="slots-table">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Capacity</th>
                      <th>Current</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slots.slice(0, 20).map((slot) => (
                      <tr key={slot.id}>
                        <td className="font-weight-600">{slot.doctor?.name || '--'}</td>
                        <td>{slot.slotDate}</td>
                        <td>{slot.startTime} - {slot.endTime}</td>
                        <td>{slot.maxCapacity}</td>
                        <td>{slot.currentCount || 0}</td>
                        <td>
                          <span className={`badge badge-${getStatusColor(slot.status)}`}>
                            {slot.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function getStatusColor(status) {
  const colors = {
    scheduled: 'info',
    in_progress: 'warning',
    completed: 'success',
    cancelled: 'danger',
  };
  return colors[status] || 'info';
}

export default AdminPanel;
