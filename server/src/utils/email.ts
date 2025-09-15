export async function sendAppointmentEmail(to: string, subject: string, body: string) {
  // Mock email sender: Log to console
  console.log(`[EMAIL] to=${to} subject=${subject} body=${body}`);
}

