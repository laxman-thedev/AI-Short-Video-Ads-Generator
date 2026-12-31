/**
 * API Configuration
 * 
 * Creates and configures a global Axios instance for making API requests
 * to the backend server. The base URL is derived from environment variables
 * with a local fallback for development.
 */

import axios from 'axios'

// This branch preview uses the protected same-origin rewrite in vercel.json.
export const isDemoPreview = window.location.hostname === 'ai-short-video-ads-generat-git-d77100-laxmans-projects-45dbf65c.vercel.app'
const configuredBase = import.meta.env.VITE_BASEURL || import.meta.env.VITE_BASE_URL

const api = axios.create({
   baseURL: isDemoPreview ? '/' : configuredBase || 'http://localhost:5000'
})

export default api
