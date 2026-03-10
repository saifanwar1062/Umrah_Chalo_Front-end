// apiCall2.js
const apiCall2 = async (endpoint, options = {}) => {
  const baseURL = 'http://127.0.0.1:8000/api/'
  const token = localStorage.getItem('access_token');

  const config = {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(options.headers || {}),
    },
    ...(options.body && { body: JSON.stringify(options.body) }),
  };

  try {
    const response = await fetch(`${baseURL}${endpoint}`, config);

    // 🔹 Handle PDF or blob response
    const isBlob = options.responseType === 'blob' || 
                   response.headers.get('content-type')?.includes('application/pdf');

    if (isBlob) {
      if (!response.ok) {
        const errorText = await response.text();
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.detail || errorData.message || 'API request failed');
        } catch {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }
      return await response.blob();
    }

    // 🔹 Handle JSON response
    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      const text = await response.text();
      console.error('Non-JSON response:', text);
      throw new Error(`Expected JSON but received: ${contentType}`);
    }

    const text = await response.text();
    if (!text.trim()) {
      throw new Error('Empty response from server');
    }

    const data = JSON.parse(text);

    if (!response.ok) {
      throw new Error(data.detail || data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export default apiCall2;
