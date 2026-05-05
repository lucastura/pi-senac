/**
 * API barrel.
 * Set VITE_USE_MOCK_API=false in .env to point at the real Express backend.
 * Default is mock so the frontend works standalone without any server.
 *
 * Both modules are imported statically; the env var selects which set is
 * exported. Tree-shaking removes the unused module in production builds.
 */
import * as mockApis from '../mock/api'
import * as realApis from './real'

const apis = import.meta.env.VITE_USE_MOCK_API !== 'false' ? mockApis : realApis

export const authApi          = apis.authApi
export const inventoryApi     = apis.inventoryApi
export const patientsApi      = apis.patientsApi
export const dispensingApi    = apis.dispensingApi
export const usersApi         = apis.usersApi
export const settingsApi      = apis.settingsApi
export const dailyReportApi   = apis.dailyReportApi
export const searchApi        = apis.searchApi
export const notificationsApi = apis.notificationsApi
