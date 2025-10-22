import { createActionGroup, props, emptyProps } from '@ngrx/store';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Login': props<{ username: string; token: string; role: 'admin' | 'user' }>(),
    'Logout': emptyProps(),
  },
});
