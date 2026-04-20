'use client';

import { useEffect, useMemo, useState } from 'react';

type Patient = {
  patient_id: number;
  first_name: string;
  last_name: string;
  age: number;
  gender: string;
  blood_type: string;
  diabetes_type: string;
};

type Reading = {
  reading_id: number;
  patient_id: number;
  glucose_level: number;
  reading_time: string;
};

type Risk = {
  risk_id: number;
  patient_id: number;
  avg_glucose: number;
  risk_level: string;
  assessment_date: string;
  first_name: string;
  last_name: string;
};

type History = {
  history_id: number;
  patient_id: number;
  condition: string;
  diagnosis_date: string;
  notes: string;
};

type Doctor = {
  doctor_id: number;
  name: string;
  specialization: string;
};

type Alert = {
  alert_id: number;
  risk_id: number | null;
  message: string;
  severity: string;
  created_at: string;
};

type EditPatientForm = {
  first_name: string;
  last_name: string;
  age: string;
  gender: string;
  blood_type: string;
  diabetes_type: string;
};

export default function PatientPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [glucose, setGlucose] = useState('');
  const [readings, setReadings] = useState<Reading[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [newPatientForm, setNewPatientForm] = useState<EditPatientForm>({
    first_name: '',
    last_name: '',
    age: '',
    gender: '',
    blood_type: '',
    diabetes_type: '',
  });
  const [patientForm, setPatientForm] = useState<EditPatientForm>({
    first_name: '',
    last_name: '',
    age: '',
    gender: '',
    blood_type: '',
    diabetes_type: '',
  });
  const [history, setHistory] = useState<History[]>([]);
  const [newHistoryForm, setNewHistoryForm] = useState({
    condition: '',
    diagnosis_date: '',
    notes: '',
  });
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [assignedDoctors, setAssignedDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [avgGlucose, setAvgGlucose] = useState<number | null>(null);
  const [calculatedRisk, setCalculatedRisk] = useState<string | null>(null);

  const selectedPatient = useMemo(
    () => patients.find((patient) => patient.patient_id === selectedId) || null,
    [patients, selectedId]
  );

  useEffect(() => {
    if (!selectedPatient) return;
    setPatientForm({
      first_name: selectedPatient.first_name,
      last_name: selectedPatient.last_name,
      age: String(selectedPatient.age),
      gender: selectedPatient.gender,
      blood_type: selectedPatient.blood_type,
      diabetes_type: selectedPatient.diabetes_type,
    });
  }, [selectedPatient]);

  useEffect(() => {
    fetch('/api/patients')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPatients(data);
          if (data.length > 0) {
            setSelectedId(data[0].patient_id);
          }
        }
      })
      .catch((err) => setStatus(`Failed to load patients: ${err.message}`));

    fetch('/api/doctors')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDoctors(data);
          if (data.length > 0 && !selectedDoctorId) {
            setSelectedDoctorId(data[0].doctor_id);
          }
        }
      })
      .catch((err) => setStatus(`Failed to load doctors: ${err.message}`));
  }, []);

  useEffect(() => {
    if (!selectedId) return;

    fetch(`/api/glucose?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setReadings(data);
      })
      .catch((err) => setStatus(`Failed to load glucose readings: ${err.message}`));

    fetch(`/api/risk?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRisks(data);
      })
      .catch((err) => setStatus(`Failed to load risk assessments: ${err.message}`));

    fetch(`/api/history?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setHistory(data);
      })
      .catch((err) => setStatus(`Failed to load medical history: ${err.message}`));

    fetch('/api/alerts')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAlerts(data);
      })
      .catch((err) => setStatus(`Failed to load alerts: ${err.message}`));

    fetch(`/api/patient-doctor?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAssignedDoctors(data);
      })
      .catch((err) => setStatus(`Failed to load assigned doctors: ${err.message}`));

    fetch(`/api/avg-glucose?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.avg_glucose) {
          setAvgGlucose(data.avg_glucose);
          return fetch(`/api/calculate-risk?avgGlucose=${data.avg_glucose}`);
        }
      })
      .then((res) => res?.json())
      .then((data) => {
        if (data?.risk_level) setCalculatedRisk(data.risk_level);
      })
      .catch((err) => console.log(`Risk calculation info: ${err.message}`));
  }, [selectedId]);

  const handlePatientUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedId) {
      setStatus('Please select a patient first.');
      return;
    }

    setStatus('Updating patient details...');

    const response = await fetch('/api/patients', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        patient_id: selectedId,
        first_name: patientForm.first_name,
        last_name: patientForm.last_name,
        age: Number(patientForm.age),
        gender: patientForm.gender,
        blood_type: patientForm.blood_type,
        diabetes_type: patientForm.diabetes_type,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      setStatus(`Failed to update patient: ${result.error || 'Unknown error'}`);
      return;
    }

    setStatus('Patient updated successfully.');
    fetch('/api/patients')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPatients(data);
        }
      })
      .catch((err) => setStatus(`Failed to refresh patients: ${err.message}`));
  };

  const handleAddPatient = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setStatus('Adding new patient...');

    const response = await fetch('/api/patients', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        first_name: newPatientForm.first_name,
        last_name: newPatientForm.last_name,
        age: Number(newPatientForm.age),
        gender: newPatientForm.gender,
        blood_type: newPatientForm.blood_type,
        diabetes_type: newPatientForm.diabetes_type,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      setStatus(`Failed to add patient: ${result.error || 'Unknown error'}`);
      return;
    }

    setStatus('Patient added successfully.');
    setNewPatientForm({
      first_name: '',
      last_name: '',
      age: '',
      gender: '',
      blood_type: '',
      diabetes_type: '',
    });
    fetch('/api/patients')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPatients(data);
        }
      })
      .catch((err) => setStatus(`Failed to refresh patients: ${err.message}`));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedId) {
      setStatus('Please select a patient first.');
      return;
    }
    if (!glucose) {
      setStatus('Enter a glucose reading before submitting.');
      return;
    }

    setStatus('Saving reading...');

    const response = await fetch('/api/glucose', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        patient_id: selectedId,
        glucose_level: Number(glucose),
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      setStatus(`Failed to save reading: ${result.error || 'Unknown error'}`);
      return;
    }

    setStatus('Reading saved successfully.');
    setGlucose('');
    fetch(`/api/glucose?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setReadings(data);
      });
    fetch(`/api/risk?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRisks(data);
      });
    fetch('/api/alerts')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAlerts(data);
      });
    fetch(`/api/avg-glucose?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.avg_glucose) {
          setAvgGlucose(data.avg_glucose);
          return fetch(`/api/calculate-risk?avgGlucose=${data.avg_glucose}`);
        }
      })
      .then((res) => res?.json())
      .then((data) => {
        if (data?.risk_level) setCalculatedRisk(data.risk_level);
      })
      .catch((err) => console.log(`Risk calculation info: ${err.message}`));
  };

  const handleAddHistory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedId) {
      setStatus('Please select a patient first.');
      return;
    }
    if (!newHistoryForm.condition || !newHistoryForm.diagnosis_date) {
      setStatus('Condition and diagnosis date are required.');
      return;
    }

    setStatus('Adding medical history...');

    const response = await fetch('/api/history', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        patient_id: selectedId,
        condition: newHistoryForm.condition,
        diagnosis_date: newHistoryForm.diagnosis_date,
        notes: newHistoryForm.notes,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      setStatus(`Failed to add history: ${result.error || 'Unknown error'}`);
      return;
    }

    setStatus('Medical history added successfully.');
    setNewHistoryForm({ condition: '', diagnosis_date: '', notes: '' });
    fetch(`/api/history?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setHistory(data);
      });
  };

  const openDoctorModal = () => {
    setIsDoctorModalOpen(true);
    if (!selectedDoctorId && doctors.length > 0) {
      setSelectedDoctorId(doctors[0].doctor_id);
    }
  };

  const closeDoctorModal = () => setIsDoctorModalOpen(false);

  const handleAssignDoctor = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedId) {
      setStatus('Please select a patient first.');
      return;
    }
    if (!selectedDoctorId) {
      setStatus('Please choose a doctor to assign.');
      return;
    }

    setStatus('Assigning doctor...');

    const response = await fetch('/api/patient-doctor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        patient_id: selectedId,
        doctor_id: selectedDoctorId,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      setStatus(`Failed to assign doctor: ${result.error || 'Unknown error'}`);
      return;
    }

    setStatus(result.message || 'Doctor assigned successfully.');
    closeDoctorModal();
    fetch(`/api/patient-doctor?patientId=${selectedId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAssignedDoctors(data);
      })
      .catch((err) => setStatus(`Failed to refresh assigned doctors: ${err.message}`));
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 rounded-3xl bg-white p-8 shadow-sm border border-slate-200">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Patient Portal</h1>
          <p className="text-slate-600">
            Choose a patient, log a glucose reading, and review current readings and risk alerts.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
          <section className="space-y-6 rounded-3xl bg-white p-6 shadow-sm border border-slate-200">            <h2 className="text-2xl font-semibold">Add new patient</h2>
            <form className="space-y-4" onSubmit={handleAddPatient}>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm text-slate-600">
                  First name
                  <input
                    value={newPatientForm.first_name}
                    onChange={(event) => setNewPatientForm({ ...newPatientForm, first_name: event.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-600">
                  Last name
                  <input
                    value={newPatientForm.last_name}
                    onChange={(event) => setNewPatientForm({ ...newPatientForm, last_name: event.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-600">
                  Age
                  <input
                    type="number"
                    value={newPatientForm.age}
                    onChange={(event) => setNewPatientForm({ ...newPatientForm, age: event.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-600">
                  Gender
                  <select
                    value={newPatientForm.gender}
                    onChange={(event) => setNewPatientForm({ ...newPatientForm, gender: event.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    required
                  >
                    <option value="">Select</option>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="block text-sm text-slate-600">
                  Blood type
                  <input
                    value={newPatientForm.blood_type}
                    onChange={(event) => setNewPatientForm({ ...newPatientForm, blood_type: event.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-600">
                  Diabetes type
                  <input
                    value={newPatientForm.diabetes_type}
                    onChange={(event) => setNewPatientForm({ ...newPatientForm, diabetes_type: event.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    required
                  />
                </label>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-green-600 px-6 py-3 text-white hover:bg-green-700 transition-colors"
              >
                Add Patient
              </button>
            </form>
            <h2 className="text-2xl font-semibold">Patient selection</h2>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">Choose patient</label>
              <select
                className="w-full rounded-xl border-slate-300 bg-slate-50 px-4 py-3"
                value={selectedId ?? undefined}
                onChange={(event) => setSelectedId(Number(event.target.value))}
              >
                {patients.map((patient) => (
                  <option key={patient.patient_id} value={patient.patient_id}>
                    {patient.first_name} {patient.last_name} ({patient.diabetes_type})
                  </option>
                ))}
              </select>
            </div>

            {selectedPatient ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <h3 className="text-xl font-semibold">Patient details</h3>
                <p className="text-slate-700">Name: {selectedPatient.first_name} {selectedPatient.last_name}</p>
                <p className="text-slate-700">Age: {selectedPatient.age}</p>
                <p className="text-slate-700">Gender: {selectedPatient.gender}</p>
                <p className="text-slate-700">Blood type: {selectedPatient.blood_type}</p>
                <p className="text-slate-700">Diabetes type: {selectedPatient.diabetes_type}</p>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={openDoctorModal}
                    className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-sky-600 px-4 py-3 text-white hover:bg-sky-700 transition-colors"
                  >
                    Assign Doctor
                  </button>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-slate-900">Assigned doctors</h4>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                        {assignedDoctors.length}
                      </span>
                    </div>
                    {assignedDoctors.length === 0 ? (
                      <p className="mt-3 text-slate-500">No doctor assigned yet.</p>
                    ) : (
                      <ul className="mt-3 space-y-2">
                        {assignedDoctors.map((doctor) => (
                          <li key={doctor.doctor_id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                            <p className="font-semibold text-slate-900">{doctor.name}</p>
                            <p className="text-sm text-slate-600">{doctor.specialization}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-slate-500">No patients available. Run the setup script first.</p>
            )}

            {selectedPatient && patientForm ? (
              <form className="space-y-4" onSubmit={handlePatientUpdate}>
                <h3 className="text-lg font-semibold text-slate-900">Edit patient details</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm text-slate-600">
                    First name
                    <input
                      value={patientForm.first_name || ''}
                      onChange={(event) => setPatientForm({ ...patientForm, first_name: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    />
                  </label>
                  <label className="block text-sm text-slate-600">
                    Last name
                    <input
                      value={patientForm.last_name || ''}
                      onChange={(event) => setPatientForm({ ...patientForm, last_name: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    />
                  </label>
                  <label className="block text-sm text-slate-600">
                    Age
                    <input
                      type="number"
                      value={patientForm.age || ''}
                      onChange={(event) => setPatientForm({ ...patientForm, age: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    />
                  </label>
                  <label className="block text-sm text-slate-600">
                    Gender
                    <select
                      value={patientForm.gender || ''}
                      onChange={(event) => setPatientForm({ ...patientForm, gender: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    >
                      <option value="">Select</option>
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                  <label className="block text-sm text-slate-600">
                    Blood type
                    <input
                      value={patientForm.blood_type || ''}
                      onChange={(event) => setPatientForm({ ...patientForm, blood_type: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    />
                  </label>
                  <label className="block text-sm text-slate-600">
                    Diabetes type
                    <input
                      value={patientForm.diabetes_type || ''}
                      onChange={(event) => setPatientForm({ ...patientForm, diabetes_type: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-white hover:bg-emerald-700 transition-colors"
                >
                  Update Patient
                </button>
              </form>
            ) : null}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-slate-700">Glucose level (mg/dL)</label>
                <input
                  type="number"
                  value={glucose}
                  onChange={(event) => setGlucose(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                  placeholder="e.g. 132"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 transition-colors"
              >
                Save Reading
              </button>
            </form>

            {status ? <p className="text-sm text-slate-600">{status}</p> : null}
          </section>

          <section className="space-y-8">
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <h2 className="text-2xl font-semibold mb-4">Recent glucose readings</h2>
              {readings.length === 0 ? (
                <p className="text-slate-500">No readings found for this patient yet.</p>
              ) : (
                <div className="space-y-3">
                  {readings.slice(0, 8).map((reading) => (
                    <div key={reading.reading_id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <p className="font-semibold text-slate-900">{reading.glucose_level} mg/dL</p>
                      <p className="text-sm text-slate-600">{new Date(reading.reading_time).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <h2 className="text-2xl font-semibold mb-4">Medical history</h2>
              {history.length === 0 ? (
                <p className="text-slate-500">No medical history available yet.</p>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <div key={item.history_id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <p className="font-semibold text-slate-900">{item.condition}</p>
                      <p className="text-sm text-slate-600">Diagnosed: {new Date(item.diagnosis_date).toLocaleDateString()}</p>
                      {item.notes && <p className="text-sm text-slate-500 mt-2">{item.notes}</p>}
                    </div>
                  ))}
                </div>
              )}

              <form className="space-y-4 mt-6" onSubmit={handleAddHistory}>
                <h3 className="text-lg font-semibold text-slate-900">Add medical history</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm text-slate-600">
                    Condition
                    <input
                      value={newHistoryForm.condition}
                      onChange={(event) => setNewHistoryForm({ ...newHistoryForm, condition: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                      required
                    />
                  </label>
                  <label className="block text-sm text-slate-600">
                    Diagnosis date
                    <input
                      type="date"
                      value={newHistoryForm.diagnosis_date}
                      onChange={(event) => setNewHistoryForm({ ...newHistoryForm, diagnosis_date: event.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                      required
                    />
                  </label>
                </div>
                <label className="block text-sm text-slate-600">
                  Notes
                  <textarea
                    value={newHistoryForm.notes}
                    onChange={(event) => setNewHistoryForm({ ...newHistoryForm, notes: event.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                    rows={3}
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-purple-600 px-6 py-3 text-white hover:bg-purple-700 transition-colors"
                >
                  Add History
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>

      {isDoctorModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 py-6">
          <div className="w-full max-w-lg rounded-[32px] bg-white p-8 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Assign a doctor</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Link the selected patient to a care provider and track follow-up actions.
                </p>
              </div>
              <button
                type="button"
                onClick={closeDoctorModal}
                className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              >
                ×
              </button>
            </div>

            <form className="mt-6 space-y-5" onSubmit={handleAssignDoctor}>
              <label className="block text-sm text-slate-600">
                Select doctor
                <select
                  value={selectedDoctorId ?? undefined}
                  onChange={(event) => setSelectedDoctorId(Number(event.target.value))}
                  className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3"
                >
                  {doctors.map((doctor) => (
                    <option key={doctor.doctor_id} value={doctor.doctor_id}>
                      {doctor.name} — {doctor.specialization}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeDoctorModal}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  Assign doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}
