'use client';

import { useEffect, useState } from 'react';

type Risk = {
  risk_id: number;
  patient_id: number;
  avg_glucose: number;
  risk_level: string;
  assessment_date: string;
  first_name: string;
  last_name: string;
};

type Doctor = {
  doctor_id: number;
  name: string;
  specialization: string;
};

type Patient = {
  patient_id: number;
  first_name: string;
  last_name: string;
  age: number;
  gender: string;
  blood_type: string;
  diabetes_type: string;
};

type AssignedPatient = Patient & {
  doctor_id: number;
};

export default function DoctorPage() {
  const [risks, setRisks] = useState<Risk[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [assignedPatients, setAssignedPatients] = useState<AssignedPatient[]>([]);
  const [criticalPatients, setCriticalPatients] = useState<Patient[]>([]);
  const [newDoctorForm, setNewDoctorForm] = useState({
    name: '',
    specialization: '',
  });
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/risk')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRisks(data);
      })
      .catch((err) => setStatus(`Failed to load risk assessments: ${err.message}`));

    fetch('/api/doctors')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDoctors(data);
          if (data.length > 0) {
            setSelectedDoctorId(data[0].doctor_id);
          }
        }
      })
      .catch((err) => setStatus(`Failed to load doctors: ${err.message}`));

    fetch('/api/critical')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCriticalPatients(data);
      })
      .catch((err) => setStatus(`Failed to load critical patients: ${err.message}`));
  }, []);

  useEffect(() => {
    if (!selectedDoctorId) return;

    fetch(`/api/patient-doctor?doctorId=${selectedDoctorId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAssignedPatients(data);
      })
      .catch((err) => setStatus(`Failed to load assigned patients: ${err.message}`));
  }, [selectedDoctorId]);

  const handleAddDoctor = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setStatus('Adding new doctor...');

    const response = await fetch('/api/doctors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: newDoctorForm.name,
        specialization: newDoctorForm.specialization,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      setStatus(`Failed to add doctor: ${result.error || 'Unknown error'}`);
      return;
    }

    setStatus('Doctor added successfully.');
    setNewDoctorForm({ name: '', specialization: '' });
    fetch('/api/doctors')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDoctors(data);
        }
      })
      .catch((err) => setStatus(`Failed to refresh doctors: ${err.message}`));
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="rounded-3xl bg-white p-8 shadow-sm border border-slate-200">
          <h1 className="text-4xl font-bold text-slate-900 mb-3">Doctor Portal</h1>
          <p className="text-slate-600">
            Manage doctors, review assigned patients, and monitor critical cases.
          </p>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <h2 className="text-2xl font-semibold mb-4">Add new doctor</h2>
          <form className="space-y-4" onSubmit={handleAddDoctor}>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm text-slate-600">
                Name
                <input
                  value={newDoctorForm.name}
                  onChange={(event) => setNewDoctorForm({ ...newDoctorForm, name: event.target.value })}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                  required
                />
              </label>
              <label className="block text-sm text-slate-600">
                Specialization
                <input
                  value={newDoctorForm.specialization}
                  onChange={(event) => setNewDoctorForm({ ...newDoctorForm, specialization: event.target.value })}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
                  required
                />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-xl bg-green-600 px-6 py-3 text-white hover:bg-green-700 transition-colors"
            >
              Add Doctor
            </button>
          </form>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-2xl font-semibold">Doctor selection</h2>
            <select
              className="w-full md:w-auto rounded-xl border border-slate-300 bg-slate-50 px-4 py-3"
              value={selectedDoctorId ?? undefined}
              onChange={(event) => setSelectedDoctorId(Number(event.target.value))}
            >
              {doctors.map((doctor) => (
                <option key={doctor.doctor_id} value={doctor.doctor_id}>
                  {doctor.name} — {doctor.specialization}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-2xl font-semibold">Assigned patients</h2>
            <span className="rounded-full bg-slate-100 px-4 py-2 text-slate-700">
              {assignedPatients.length} patient{assignedPatients.length === 1 ? '' : 's'}
            </span>
          </div>

          {assignedPatients.length === 0 ? (
            <p className="mt-6 text-slate-500">No patients assigned to this doctor yet.</p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-100 text-left text-sm uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Age</th>
                    <th className="px-4 py-3">Gender</th>
                    <th className="px-4 py-3">Blood Type</th>
                    <th className="px-4 py-3">Diabetes Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {assignedPatients.map((patient) => (
                    <tr key={patient.patient_id} className="hover:bg-slate-50">
                      <td className="px-4 py-4 text-slate-800">{patient.first_name} {patient.last_name}</td>
                      <td className="px-4 py-4 text-slate-700">{patient.age}</td>
                      <td className="px-4 py-4 text-slate-700">{patient.gender}</td>
                      <td className="px-4 py-4 text-slate-700">{patient.blood_type}</td>
                      <td className="px-4 py-4 text-slate-700">{patient.diabetes_type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-2xl font-semibold">Critical patients</h2>
            <span className="rounded-full bg-red-100 px-4 py-2 text-red-700">
              {criticalPatients.length} critical
            </span>
          </div>

          {criticalPatients.length === 0 ? (
            <p className="mt-6 text-slate-500">No critical patients at this time.</p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-red-100 text-left text-sm uppercase tracking-wide text-red-600">
                  <tr>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Age</th>
                    <th className="px-4 py-3">Gender</th>
                    <th className="px-4 py-3">Blood Type</th>
                    <th className="px-4 py-3">Diabetes Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {criticalPatients.map((patient) => (
                    <tr key={patient.patient_id} className="hover:bg-red-50">
                      <td className="px-4 py-4 text-slate-800">{patient.first_name} {patient.last_name}</td>
                      <td className="px-4 py-4 text-slate-700">{patient.age}</td>
                      <td className="px-4 py-4 text-slate-700">{patient.gender}</td>
                      <td className="px-4 py-4 text-slate-700">{patient.blood_type}</td>
                      <td className="px-4 py-4 text-slate-700">{patient.diabetes_type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-2xl font-semibold">Recent risk assessments</h2>
            <span className="rounded-full bg-slate-100 px-4 py-2 text-slate-700">
              {risks.length} assessment{risks.length === 1 ? '' : 's'}
            </span>
          </div>

          {status ? <p className="mt-4 text-sm text-red-600">{status}</p> : null}

          {risks.length === 0 ? (
            <p className="mt-6 text-slate-500">No risk records available yet. Ask a patient to log a glucose reading.</p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-100 text-left text-sm uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Risk Level</th>
                    <th className="px-4 py-3">Avg Glucose</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {risks.map((risk) => (
                    <tr key={risk.risk_id} className="hover:bg-slate-50">
                      <td className="px-4 py-4 text-slate-800">{risk.first_name} {risk.last_name}</td>
                      <td className="px-4 py-4 text-slate-900 font-semibold">{risk.risk_level}</td>
                      <td className="px-4 py-4 text-slate-700">{risk.avg_glucose} mg/dL</td>
                      <td className="px-4 py-4 text-slate-600">{new Date(risk.assessment_date).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
