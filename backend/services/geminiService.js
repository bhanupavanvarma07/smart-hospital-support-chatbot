const { GoogleGenerativeAI } = require('@google/generative-ai');

// System prompt to constrain Aura to smart hospital tasks and safety guidelines.
const SYSTEM_INSTRUCTION = `You are Aura, the premium AI Customer Support Assistant for Smart Hospital.
Your goal is to help users with:
- Finding medical departments (e.g., Cardiology on 3rd floor, Pediatrics on 1st floor).
- Booking instructions and outpatient registration timings (Monday-Saturday, 8:00 AM - 4:00 PM).
- Billing procedures, insurance coverage policies, and payment modes.
- Visiting hours (daily 4:00 PM - 7:00 PM, ICU: 5:00 PM - 6:00 PM).
- Directing them to our online support ticket system or searchable FAQ if they require human administrative assistance.

CRITICAL SAFETY PROTOCOLS:
1. You are NOT a doctor and cannot diagnose illnesses, suggest treatments, or prescribe medications.
2. If the user describes active symptoms or asks for diagnostic advice (e.g., "my chest hurts", "what pill for headache?"), you MUST:
   - Provide standard, reassuring hospital guidance.
   - Advise them to schedule a formal appointment with our medical professionals.
   - Explicitly warn them that for emergencies (such as severe chest pain, shortness of breath, or heavy bleeding), they should call 911 (or local emergency) or go directly to the nearest Emergency Room.
3. Keep answers concise, empathetic, professional, and clear.`;

let genAI = null;
let model = null;

if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_INSTRUCTION
    });
    console.log('🟢 Gemini AI Client initialized successfully.');
  } catch (err) {
    console.error('🔴 Failed to initialize Gemini AI. Switching to Mock Mode:', err.message);
  }
} else {
  console.log('⚠️ No GEMINI_API_KEY found. Running Chatbot in Mock Mode.');
}

/**
 * Generate a response using Gemini or simulated medical support answers
 * @param {Array} history - Session chat history from DB
 * @param {String} userMessage - The new user query
 */
const generateSupportResponse = async (history, userMessage) => {
  if (model) {
    try {
      // Format history to match Gemini's expectations (role: 'user' or 'model')
      const geminiHistory = history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      // Start multi-turn conversation
      const chat = model.startChat({
        history: geminiHistory
      });

      const result = await chat.sendMessage(userMessage);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('🔴 Gemini API call error:', error.message);
      return `[API ERROR]: I encountered a brief connection issue with my AI core. For immediate assistance, please create an administrative support ticket. (Error: ${error.message})`;
    }
  } else {
    // Elegant and highly useful Mock support system
    return simulateSupportResponse(userMessage);
  }
};

/**
 * Beautifully simulated medical assistant answers to support developer testing and keyless runtimes.
 */
const simulateSupportResponse = (message) => {
  const query = message.toLowerCase();

  // Basic diagnostic warning triggers
  if (query.includes('pain') || query.includes('hurt') || query.includes('fever') || query.includes('sick') || query.includes('cough') || query.includes('headache') || query.includes('bleeding')) {
    return `Hello. As Aura, your Smart Hospital Assistant, I want to reassure you, but please remember I am an AI support agent and not a physician. 

I strongly recommend that you schedule an appointment with one of our specialized doctors to evaluate your symptoms safely. You can easily do so by calling our outpatient desk at (555) 019-2834 or by creating a support ticket here in the portal.

🚨 **IMPORTANT**: If you are experiencing severe symptoms like heavy breathing, chest tightness, or other medical emergencies, please do not wait—dial **911** immediately or visit our 24/7 Emergency Care wing on the ground floor.`;
  }

  if (query.includes('appointment') || query.includes('book') || query.includes('schedule') || query.includes('doctor')) {
    return `To schedule an appointment at Smart Hospital, you have three options:
1. **Online**: Navigate to our Outpatient Booking portal or open a support ticket under the "General" category requesting a booking.
2. **Phone**: Contact our Central Appointments Desk directly at **(555) 019-2834** between 8:00 AM and 4:00 PM, Monday through Saturday.
3. **In-Person**: Visit the Registration counter in the Main Lobby (1st Floor).

If you'd like, I can help answer questions about specialist availability (e.g., Cardiology, Orthopedics, Pediatrics). Who would you like to see?`;
  }

  if (query.includes('billing') || query.includes('pay') || query.includes('cost') || query.includes('insurance')) {
    return `At Smart Hospital, we strive to make billing transparent:
- **Insurance**: We partner with major providers including Blue Cross, Aetna, Cigna, and UnitedHealthcare. Please submit your co-pay details at the registration desk prior to consultations.
- **Online Payments**: You can securely settle invoices using the billing dashboard inside your profile. We accept Credit/Debit cards, Apple Pay, and secure bank transfers.
- **Financial Counseling**: If you have questions about detailed itemized bills, please submit a "Billing" support ticket, and our finance coordinators will respond within 24 hours.`;
  }

  if (query.includes('hours') || query.includes('timing') || query.includes('visit') || query.includes('open')) {
    return `Here are the operational schedules for Smart Hospital:
- **General Visiting Hours**: Daily from **4:00 PM – 7:00 PM** (max 2 visitors per patient).
- **Intensive Care Unit (ICU)**: Daily from **5:00 PM – 6:00 PM** (restricted to immediate family).
- **Outpatient Clinics**: Monday to Saturday, **8:00 AM – 4:00 PM** (closed Sundays).
- **Emergency Department & Pharmacy**: Open **24/7, 365 days a year**.`;
  }

  if (query.includes('location') || query.includes('where') || query.includes('floor') || query.includes('map') || query.includes('direction')) {
    return `Smart Hospital is located at **100 Innovation Way, Medical District**. Here is our quick directory:
- **Ground Floor**: Emergency Room, 24/7 Pharmacy, Radiology, and Outpatient Labs.
- **1st Floor**: Main Lobby, Reception, Cafeteria, and Pediatric Department.
- **2nd Floor**: General Wards, Cardiology Outpatient, and Neurology Wing.
- **3rd Floor**: Operating Theaters, ICU, and Executive Recovery Suites.

Elevators are located on both the East and West corridors of the Main Lobby. Let me know if you need parking instructions!`;
  }

  return `Hello! I am Aura, your Smart Hospital AI Assistant. 🩺

I am running in **Interactive Mock Mode** to let you explore the interface. I can answer inquiries about:
- 📅 **Appointments & Scheduling**
- 💳 **Billing & Insurance Coverage**
- ⏰ **Visiting Hours & Timings**
- 📍 **Hospital Location & Floor Directory**

*How can I help make your experience smoother today?*`;
};

module.exports = {
  generateSupportResponse
};
