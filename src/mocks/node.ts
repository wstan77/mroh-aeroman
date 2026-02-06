import { setupServer } from 'msw/node';

import { USERS } from './api/users';

const ENDPOINTS = [...USERS];

const server = setupServer(...ENDPOINTS);

export default server;
