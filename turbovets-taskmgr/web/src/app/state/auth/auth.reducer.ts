import { createFeature, createReducer, on } from '@ngrx/store';
import { AuthActions } from './auth.actions';

export interface AuthState {
  username: string | null;
  token: string | null;
  role: 'admin' | 'user' | null;
  isLoggedIn: boolean;
}

export const initialState: AuthState = {
  username: null,
  token: null,
  role: null,
  isLoggedIn: false,
};

export const authFeature = createFeature({
  name: 'auth',
  reducer: createReducer(
    initialState,
    on(AuthActions.login, (state, { username, token, role }) => ({
      ...state,
      username,
      token,
      role,
      isLoggedIn: true,
    })),
    on(AuthActions.logout, () => initialState)
  ),
});
