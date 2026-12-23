import { patientDetailWhere } from '../src/utils/patientDetailWhere';

describe('patientDetailWhere', () => {
  it('scopes patient accounts to their own profile', () => {
    expect(patientDetailWhere('patient-2', {
      userId: 'patient-user-1',
      role: 'PATIENT'
    })).toEqual({ id: 'patient-2', userId: 'patient-user-1' });
  });

  it('leaves staff lookup by patient ID', () => {
    expect(patientDetailWhere('patient-2', {
      userId: 'doctor-user-1',
      role: 'DOCTOR'
    })).toEqual({ id: 'patient-2' });
  });
});
