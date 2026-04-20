-- Drop existing tables if they exist
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE Medical_History';
EXCEPTION WHEN OTHERS THEN NULL;
END;
/

-- Create Medical_History table
CREATE TABLE Medical_History (
    history_id NUMBER PRIMARY KEY,
    patient_id NUMBER,
    condition VARCHAR2(100),
    diagnosis_date DATE,
    notes VARCHAR2(500),
    FOREIGN KEY (patient_id) REFERENCES Patient(patient_id)
);

COMMIT;