interface PatientRequestUser {
  userId: string;
  role: string;
}

export const patientDetailWhere = (id: string, user?: PatientRequestUser) =>
  user?.role === 'PATIENT'
    ? { id, userId: user.userId }
    : { id };
