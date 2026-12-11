export type RootStackParamList = {
  // Sin sesión
  SignIn: undefined;
  Register: undefined;
  VerifyOtp: {
    email: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
  };
  CompleteRegistration: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  PendingReview: undefined;
  ForgotPassword: undefined;
  ResetPassword: { email: string };
  CreatePassword: { email: string };
  CompleteGoogleProfile: {
    idToken: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  // Con sesión
  Home: undefined;
  Profile: undefined;
  ChangeEmail: undefined;
  InstitutionalEmail: undefined;
  Programs: undefined;
  Catalog: { programId?: string; programName?: string } | undefined;
  Calendar: undefined;
  ActivityDetail: { activityId: string };
  MyPrograms: undefined;
  ManagedActivities: { programId: string; programName: string };
  ManagedActivityDetail: { activityId: string };
};
