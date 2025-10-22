import { authFeature } from './auth.reducer';

export const {
  selectAuthState,
  selectUsername,
  selectToken,
  selectRole,
  selectIsLoggedIn,
} = authFeature;
