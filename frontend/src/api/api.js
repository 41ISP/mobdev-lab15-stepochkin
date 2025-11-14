const API_BASE_URL = 'https://kitek.ktkv.dev/marketplace';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('token');

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Ошибка');
    }

    return data;
  }

  async register(username, password, email) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, email }),
    });
  }

  async login(username, password) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async getMe() {
    return this.request('/api/auth/me');
  }

  async getItems() {
    return this.request('/api/items');
  }

  async getItem(id) {
    const items = await this.getItems();
    return items.find(item => item.id === Number(id));
  }

  async createItem(title, description, price, imageUrl) {
    return this.request('/api/items', {
      method: 'POST',
      body: JSON.stringify({ title, description, price, imageUrl }),
    });
  }

  async deleteItem(id) {
    return this.request(`/api/items/${id}`, {
      method: 'DELETE',
    });
  }

  async getItemBids(itemId) {
    return this.request(`/api/items/${itemId}/bids`);
  }

  async createBid(itemId, amount) {
    return this.request(`/api/items/${itemId}/bids`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  }

  async getMyBids() {
    return this.request('/api/bids/my');
  }

  async getStats() {
    return this.request('/api/stats');
  }
}

export const apiService = new ApiService();
