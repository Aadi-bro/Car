
const API_URL = '/api';
const AUTH_TOKEN_KEY = 'authToken';
const ADMIN_TOKEN_KEY = 'adminToken';

interface AuthPayload {
  fullName?: string;
  email: string;
  password: string;
}

interface AdminLoginPayload {
  email: string;
  password: string;
}

export const api = {
  cars: {
    getAll: async () => {
      const res = await fetch(`${API_URL}/cars`);
      return res.json();
    },
    getById: async (id: string) => {
      const res = await fetch(`${API_URL}/cars/${id}`);
      return res.json();
    }
  },
  inquiries: {
    create: async (inquiry: any) => {
      const res = await fetch(`${API_URL}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiry)
      });
      return res.json();
    }
  },
  contacts: {
    create: async (contact: any) => {
      const res = await fetch(`${API_URL}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact)
      });
      return res.json();
    }
  },
  dealer: {
    getInfo: async () => {
      const res = await fetch(`${API_URL}/dealer`);
      return res.json();
    }
  },
  auth: {
    register: async (payload: AuthPayload) => {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Registration failed');
      }

      return data;
    },
    login: async (payload: AuthPayload) => {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Login failed');
      }

      return data;
    },
    saveToken: (token: string) => {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    },
    clearToken: () => {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    },
    getToken: () => {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    }
  },
  admin: {
    login: async (payload: AdminLoginPayload) => {
      const res = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Admin login failed');
      }

      return data;
    },
    getRequests: async () => {
      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      const res = await fetch(`${API_URL}/admin/requests`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to fetch requests');
      }

      return data;
    },
    approveInquiry: async (id: string) => {
      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      const res = await fetch(`${API_URL}/admin/inquiries/${id}/approve`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to approve inquiry');
      }

      return data;
    },
    approveContact: async (id: string) => {
      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      const res = await fetch(`${API_URL}/admin/contacts/${id}/approve`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to approve contact request');
      }

      return data;
    },
    saveToken: (token: string) => {
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
    },
    getToken: () => {
      return localStorage.getItem(ADMIN_TOKEN_KEY);
    },
    clearToken: () => {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  }
};
