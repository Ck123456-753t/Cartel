import { api } from './api.js';
export const paymentsService = { list: () => api('/payments'), startMpesa: body => api('/payments/mpesa/stk', { method: 'POST', body: JSON.stringify(body) }) };