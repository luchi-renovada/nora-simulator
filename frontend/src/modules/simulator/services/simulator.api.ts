const API_URL = 'http://localhost:3000/api';

// IDs reales obtenidos del seed (ajustar si cambian al rehacer seed)
const MOCK_CATEGORY_ID = 'cmkxdy1s70000mcfb3krjw0xm'; // Plomería
const MOCK_LOCATION_ID = 'cmkxdy1sr000dmcfbmztg7i66'; // Capital, Mendoza

export const simulatorApi = {
    createRequest: async (phone: string, description: string) => {
        const res = await fetch(`${API_URL}/request`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone,
                description,
                categoryId: MOCK_CATEGORY_ID,
                locationId: MOCK_LOCATION_ID,
                locationSource: 'simulator'
            })
        });
        return res.json();
    },

    createProfessional: async () => {
        const res = await fetch(`${API_URL}/professional`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firstName: 'Mario',
                lastName: 'Bros',
                phone: '+5491199999999',
                categoryId: MOCK_CATEGORY_ID,
                locationIds: [MOCK_LOCATION_ID]
            })
        });
        return res.json();
    },

    // --- NUEVOS MÉTODOS PARA AUTH REAL ---

    checkUser: async (phone: string) => {
        // GET /api/user/:phone -> devuelve usuario o 404/500
        const res = await fetch(`${API_URL}/user/${phone}`);
        if (!res.ok) throw new Error('Usuario no encontrado');
        return res.json();
    },

    registerUser: async (phone: string, firstName: string) => {
        const res = await fetch(`${API_URL}/user`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, firstName })
        });
        if (!res.ok) throw new Error('Error al registrar usuario');
        return res.json();
    },

    checkProfessional: async (phone: string) => {
      // Usamos el endpoint de creación idempotente para "login" (o podríamos crear uno de búsqueda GET)
      // Como no definimos GET /professional/:phone, usamos el servicio existing logic del POST o mejor:
      // ¿Existe getProfessionalByPhone? No. Vamos a asumir que "Login" es re-crear idempotente o 
      // IMPLEMENTAR GET.
      
      // Intentamos obtenerlo asumiendo que el ID del simulador anterior lo guarda.
      // Pero para un flujo real de "Login", necesitamos buscar por teléfono.
      // Voy a improvisar usando el existente si me deja, o mejor sugerir al usuario que use el botón "Registrar"
      // Si el backend POST /professional devuelve el existente (que ya implementamos), nos sirve de Login.
      return simulatorApi.createProfessionalReal(phone, 'Profesional', 'Demo'); 
    },

    createProfessionalReal: async (phone: string, firstName: string, lastName: string) => {
         const res = await fetch(`${API_URL}/professional`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firstName,
                lastName,
                phone,
                categoryId: MOCK_CATEGORY_ID,
                locationIds: [MOCK_LOCATION_ID]
            })
        });
        if (!res.ok) throw new Error('Error login/registro profesional');
        return res.json();
    },

    logEvent: async (requestId: string, professionalId: string, eventType: string) => {
        const res = await fetch(`${API_URL}/request-event`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                requestId,
                professionalId,
                eventType
            })
        });
        return res.json();
    },

    sendFeedback: async (requestId: string, recommended: boolean, comment: string) => {
        const res = await fetch(`${API_URL}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                requestId,
                recommended,
                comment
            })
        });
        return res.json();
    }
};
