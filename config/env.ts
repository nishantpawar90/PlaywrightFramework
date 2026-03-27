import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const baseURL: string = process.env.BASE_URL || 'https://www.saucedemo.com';
export const defaultUsername: string = process.env.DEFAULT_USERNAME || 'standard_user';
export const defaultPassword: string = process.env.DEFAULT_PASSWORD || 'secret_sauce';
