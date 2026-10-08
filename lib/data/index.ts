/**
 * Single entry point for the API client.
 *
 *   import { listFeaturedRaffles, checkout, getDashboard, onSignIn } from '@/lib/data';
 *
 * Or import a namespace if you prefer:
 *   import * as api from '@/lib/data';
 *   api.listRaffles();
 */

export * from './client';
export * from './types';

export * from './auth';
export * from './categories';
export * from './raffles';
export * from './draws';
export * from './tickets';
export * from './nonprofits';
export * from './org';
export * from './dashboard';
export * from './profile';
export * from './nonprofitsList';
