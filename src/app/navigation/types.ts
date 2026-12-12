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
  Main: undefined;
  ChangeEmail: undefined;
  InstitutionalEmail: undefined;
  Programs: undefined;
  Catalog:
    | {
        programId?: string;
        programName?: string;
        programDescription?: string;
        programImageUrl?: string;
      }
    | undefined;
  Calendar: undefined;
  ActivityDetail: { activityId: string };
  MyPrograms: undefined;
  ManagedActivities: { programId: string; programName: string };
  ManagedActivityDetail: { activityId: string };
};

/** Pestañas de la barra inferior (Figma MOB · HOME 01): Inicio, Explorar y Cuenta. */
export type MainTabParamList = {
  Inicio: undefined;
  Explorar: undefined;
  Cuenta: undefined;
};
