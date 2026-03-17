export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Onboarding: undefined;
  Login:      undefined;
  Register:   undefined;
  VerifyOTP:  { email: string };
  ForgotPassword: undefined;

};

export type MainTabParamList = {
  Dashboard: undefined;
  History:   undefined;
  Claim:     undefined;
  Share:     undefined;
  Settings:  undefined;
};
export type ClaimStackParamList = {
  Step1_Photo:  undefined;
  Step2_Form:   undefined;
  Step3_Sign:   undefined;
  Step4_Review: undefined;
};
