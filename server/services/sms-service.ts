import twilio from 'twilio';

// Initialize the Twilio client with environment variables
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

// Check if all required environment variables are set
const isConfigured = !!accountSid && !!authToken && !!twilioPhoneNumber;

// Create a Twilio client if properly configured
const twilioClient = isConfigured ? twilio(accountSid!, authToken!) : null;

/**
 * Send an SMS message using Twilio
 * @param to - Recipient phone number (with country code, e.g. +91...)
 * @param message - The message to send
 * @returns Promise resolving to the Twilio message SID or an error message
 */
export async function sendSMS(to: string, message: string): Promise<{ success: boolean; sid?: string; error?: string }> {
  try {
    // Check if Twilio is properly configured
    if (!isConfigured || !twilioClient) {
      console.warn("Twilio is not configured properly. SMS will not be sent.");
      return { 
        success: false, 
        error: "SMS service not configured. Check environment variables." 
      };
    }

    // Format the phone number if needed
    // Make sure it includes country code (e.g., +91 for India)
    const formattedNumber = formatPhoneNumber(to);

    // Send the message
    const result = await twilioClient.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: formattedNumber
    });

    console.log(`SMS sent to ${formattedNumber} with message SID: ${result.sid}`);
    return { success: true, sid: result.sid };
  } catch (error: any) {
    console.error("Failed to send SMS:", error.message);
    return { 
      success: false, 
      error: error.message || "Unknown error sending SMS" 
    };
  }
}

/**
 * Send ticket confirmation SMS
 */
export async function sendTicketConfirmation(
  phoneNumber: string, 
  ticketNumber: string, 
  source: string, 
  destination: string, 
  journeyDate: string,
  fare: number,
  numberOfPassengers: number = 1,
  busNumber?: string
): Promise<{ success: boolean; sid?: string; error?: string }> {
  // Create an expiry date 24 hours from journey date
  const journeyDateTime = new Date(journeyDate);
  const expiryDateTime = new Date(journeyDateTime);
  expiryDateTime.setHours(journeyDateTime.getHours() + 24);
  
  // Format issue date as current time
  const issueDate = new Date();
  
  const message = `TELANGANA RTC DIGITAL TICKET\n\n`
    + `Ticket No: ${ticketNumber}\n`
    + `Journey: ${source.charAt(0).toUpperCase() + source.slice(1)} to ${destination.charAt(0).toUpperCase() + destination.slice(1)}\n`
    + `Date: ${journeyDateTime.toLocaleDateString()}\n`
    + `Issue Time: ${issueDate.toLocaleTimeString()}\n`
    + `Expires: ${expiryDateTime.toLocaleDateString()} ${expiryDateTime.toLocaleTimeString()}\n`
    + `Passengers: ${numberOfPassengers}\n`
    + `Fare: Rs. ${fare}\n`
    + (busNumber ? `Bus Number: ${busNumber}\n` : '')
    + `\nShow this SMS or scan your digital ticket QR code while traveling.\n`
    + `Thank you for choosing Telangana RTC.`;

  return sendSMS(phoneNumber, message);
}

/**
 * Send smart pass status update SMS
 */
export async function sendPassStatusUpdate(
  phoneNumber: string, 
  status: "approved" | "rejected", 
  passNumber?: string,
  reason?: string
): Promise<{ success: boolean; sid?: string; error?: string }> {
  let message = "";
  
  if (status === "approved") {
    const issueDate = new Date();
    // Smart passes are valid for 1 year from issue date
    const expiryDate = new Date(issueDate);
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    
    message = `TELANGANA RTC SMART PASS APPROVED\n\n`
      + `Pass Number: ${passNumber}\n`
      + `Issue Date: ${issueDate.toLocaleDateString()}\n`
      + `Validity: ${expiryDate.toLocaleDateString()}\n\n`
      + `Your Smart Pass is now active and can be used for free travel on all RTC buses.\n`
      + `Please carry this digital pass along with a valid government ID proof while traveling.\n`
      + `The pass can be accessed in your TGRTC app account.\n\n`
      + `Thank you for choosing Telangana RTC.`;
  } else {
    message = `TELANGANA RTC SMART PASS UPDATE\n\n`
      + `We regret to inform you that your Smart Pass application has been rejected.\n`
      + `Reason: ${reason || "Does not meet eligibility criteria"}\n\n`
      + `You may re-apply after addressing the issues mentioned above. For more information, please contact our customer support at 1800-xxx-xxxx or visit your nearest RTC office.\n\n`
      + `Thank you for your understanding.`;
  }

  return sendSMS(phoneNumber, message);
}

/**
 * Simple utility to format phone numbers
 * Ensures the number has the country code prefix
 */
function formatPhoneNumber(number: string): string {
  // If the number doesn't start with +, assume it's an Indian number
  if (!number.startsWith('+')) {
    // If it starts with 0, replace the 0 with +91
    if (number.startsWith('0')) {
      return '+91' + number.substring(1);
    }
    // Otherwise, prefix with +91
    return '+91' + number;
  }
  
  return number;
}

// Export a function to check if the SMS service is configured
export function isSMSServiceConfigured(): boolean {
  return isConfigured;
}