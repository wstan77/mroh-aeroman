import { http, HttpResponse } from 'msw';

import users from './users.json';

export const USERS = [
  http.get('http://localhost/mroh-backend-hms/api/users', () => {
    return HttpResponse.json(users, { status: 200 });
  }),
  http.get('http://localhost/mroh-backend-hms/api/not-found', () => {
    return HttpResponse.json({}, { status: 404 });
  }),
  http.get('http://localhost/mroh-backend-hms/api/error', () => {
    return HttpResponse.json({}, { status: 409 });
  }),
];

const endpoints = {
  users,
};

export default endpoints;
