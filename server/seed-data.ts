import { storage } from "./storage";
import { InsertUser, InsertSmartPass, InsertTicket, InsertTravelHistory, InsertFraudAlert } from "@shared/schema";
import { randomBytes } from "crypto";

/**
 * This file contains functions to generate test data for the application.
 * It's useful for quickly populating the database with realistic data for testing purposes.
 */

// List of realistic names
const names = [
  "Priya Sharma", 
  "Lakshmi Reddy", 
  "Anjali Patel", 
  "Kavita Singh", 
  "Meera Kumar", 
  "Sunita Rao", 
  "Ananya Desai", 
  "Divya Jain", 
  "Rekha Nair", 
  "Pooja Verma"
];

// List of realistic Telangana stations/cities
const stations = [
  "Hyderabad", 
  "Warangal", 
  "Karimnagar", 
  "Nizamabad", 
  "Khammam", 
  "Adilabad", 
  "Medak", 
  "Nalgonda", 
  "Mahabubnagar", 
  "Siddipet"
];

// List of realistic Aadhaar number patterns (dummy numbers that pass the format check)
const aadhaarPatterns = [
  "512548397689", 
  "498572638192", 
  "673925184065", 
  "792381645091", 
  "823614975230", 
  "357914682013", 
  "465823917062", 
  "219847563081", 
  "638192574036", 
  "749213568047"
];

// List of realistic phone numbers (dummy numbers)
const phoneNumbers = [
  "9123456789", 
  "8765432190", 
  "7612345678", 
  "9876543210", 
  "8123456789", 
  "9567891234", 
  "7890123456", 
  "8901234567", 
  "9234567890", 
  "7123456789"
];

// Bus numbers
const busNumbers = ["123A", "456B", "789C", "234D", "567E", "890F", "345G", "678H", "901J", "432K"];

// Pincodes
const pincodes = ["500001", "500002", "500003", "500018", "500034", "500045", "500072", "500084", "500090", "500091"];

// Utility function to get a random item from an array
function getRandomItem<T>(array: readonly T[] | T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

// Utility function to get a random date within a range
function getRandomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Utility function to generate a formatted date string (YYYY-MM-DD)
function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

// Generate a random past date for tickets (within last 30 days)
function getRandomPastDate(): Date {
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);
  return getRandomDate(thirtyDaysAgo, now);
}

// Generate a random future date for ticket journeys (within next 30 days)
function getRandomFutureDate(): string {
  const now = new Date();
  const thirtyDaysAhead = new Date(now);
  thirtyDaysAhead.setDate(now.getDate() + 30);
  const randomDate = getRandomDate(now, thirtyDaysAhead);
  return formatDate(randomDate);
}

// Generate a random expiry date for passes (90 days from now)
function getRandomExpiryDate(): Date {
  const now = new Date();
  const result = new Date(now);
  result.setDate(now.getDate() + 90);
  return result;
}

// Generate a random date of birth (18-65 years ago)
function getRandomDateOfBirth(): string {
  const now = new Date();
  const minAge = 18;
  const maxAge = 65;
  const minYear = now.getFullYear() - maxAge;
  const maxYear = now.getFullYear() - minAge;
  const year = minYear + Math.floor(Math.random() * (maxYear - minYear));
  const month = 1 + Math.floor(Math.random() * 12);
  const day = 1 + Math.floor(Math.random() * 28); // Simplified to avoid month-end issues
  return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

// Generate a random address
function getRandomAddress(): string {
  const houseNumbers = ["12-3-456", "8-4-123", "6-2-987", "10-5-234", "9-7-567"];
  const areas = ["Ameerpet", "Madhapur", "Kukatpally", "Banjara Hills", "Secunderabad"];
  const districts = ["Hyderabad", "Rangareddy", "Medchal", "Warangal", "Nizamabad"];
  
  return `${getRandomItem(houseNumbers)}, ${getRandomItem(areas)}, ${getRandomItem(districts)}, Telangana`;
}

// Generate a random ticket fare (between 50 and 300)
function getRandomFare(): number {
  return Math.floor(Math.random() * 251) + 50; // 50 to 300
}

// Generate random unique user data
async function generateUserData(role: "womenPassenger" | "generalPassenger" | "admin" | "conductor"): Promise<InsertUser> {
  const name = getRandomItem(names);
  const phone = getRandomItem(phoneNumbers);
  // Prefix role name to usernames to avoid conflicts
  const prefix = role.toLowerCase();
  const username = `${prefix}_${name.toLowerCase().replace(/\s+/g, "_")}_${randomBytes(2).toString("hex")}`;
  
  return {
    name,
    username,
    password: "password123", // For testing only, in real app use proper hashing
    phone,
    role,
  };
}

// Generate random smart pass data
function generateSmartPassData(userId: number): Omit<InsertSmartPass, "userId"> & { userId: number } {
  return {
    userId,
    fullName: getRandomItem(names),
    aadhaarNumber: getRandomItem(aadhaarPatterns),
    phoneNumber: getRandomItem(phoneNumbers),
    address: getRandomAddress(),
    district: getRandomItem(stations),
    dateOfBirth: getRandomDateOfBirth(),
    pincode: getRandomItem(pincodes),
  };
}

// Generate random ticket data
function generateTicketData(userId: number): Omit<InsertTicket, "userId" | "ticketNumber"> & { userId: number, ticketNumber: string } {
  const source = getRandomItem(stations);
  let destination = getRandomItem(stations);
  
  // Make sure source and destination are different
  while (destination === source) {
    destination = getRandomItem(stations);
  }
  
  // Generate ticket number
  const ticketNumber = `TGRTC-${Math.floor(100000 + Math.random() * 900000).toString()}`;
  
  const busNumber: string | null = getRandomItem(busNumbers);
  const phoneNumber: string | null = getRandomItem(phoneNumbers);
  
  return {
    userId,
    ticketNumber,
    source,
    destination,
    journeyDate: getRandomFutureDate(),
    numberOfPassengers: Math.floor(Math.random() * 3) + 1, // 1 to 3 passengers
    passengerType: getRandomItem(["adult", "child", "senior"]),
    fare: getRandomFare(),
    paymentStatus: getRandomItem(["paid", "pending"]),
    paymentMethod: getRandomItem(["online", "cash"]),
    busNumber,
    phoneNumber,
    passengerName: getRandomItem(names),
  };
}

// Generate random travel history data
async function generateTravelHistoryData() {
  // Get all tickets and passes
  const tickets = await storage.getTicketCount();
  const passes = await storage.getSmartPassCount();

  if (tickets > 0) {
    // Generate travel history for random tickets
    for (let i = 1; i <= tickets; i++) {
      if (Math.random() < 0.7) { // 70% chance to create history for each ticket
        const ticket = await storage.getTicketById(i);
        if (ticket) {
          await storage.createTravelHistory({
            userId: ticket.userId,
            ticketId: ticket.id,
            passId: null,
            source: ticket.source,
            destination: ticket.destination,
            travelDate: new Date(),
            busNumber: getRandomItem(busNumbers),
            conductorId: Math.floor(Math.random() * 3) + 1,
            verificationType: "ticket",
          });
        }
      }
    }
  }

  if (passes > 0) {
    // Generate travel history for random passes
    const pendingPasses = await storage.getPendingSmartPassCount();
    const approvedPasses = passes - pendingPasses;
    
    if (approvedPasses > 0) {
      const allPasses = await storage.getAllSmartPasses();
      const approvedPassList = allPasses.filter(pass => pass.status === "approved");
      
      for (const pass of approvedPassList) {
        if (Math.random() < 0.8) { // 80% chance to create history for each approved pass
          const source = getRandomItem(stations);
          let destination = getRandomItem(stations);
          
          // Make sure source and destination are different
          while (destination === source) {
            destination = getRandomItem(stations);
          }
          
          await storage.createTravelHistory({
            userId: pass.userId,
            passId: pass.id,
            ticketId: null,
            source,
            destination,
            travelDate: new Date(),
            busNumber: getRandomItem(busNumbers),
            conductorId: Math.floor(Math.random() * 3) + 1,
            verificationType: "pass",
          });
        }
      }
    }
  }
}

// Generate random fraud alerts
async function generateFraudAlerts() {
  // Create 2-3 fraud alerts
  const alertCount = Math.floor(Math.random() * 2) + 2;
  
  // Define alert types without making it readonly
  const alertTypes = ["multipleTickets", "passMisuse", "unusualPattern"] as ("multipleTickets" | "passMisuse" | "unusualPattern")[];
  
  for (let i = 0; i < alertCount; i++) {
    const alertType = getRandomItem(alertTypes);
    let alertDetails = "";
    
    switch (alertType) {
      case "multipleTickets":
        alertDetails = "Ticket scanned multiple times in a short period";
        break;
      case "passMisuse":
        alertDetails = "Attempt to use an expired pass";
        break;
      case "unusualPattern":
        alertDetails = "Unusual travel pattern detected";
        break;
    }
    
    await storage.createFraudAlert({
      type: alertType,
      details: alertDetails,
      userId: Math.floor(Math.random() * 3) + 1,
    });
  }
}

// Main function to seed the database with test data
export async function seedTestData() {
  try {
    console.log("Starting to seed test data...");
    
    // Create some users with different roles
    const user1 = await generateUserData("womenPassenger");
    const user2 = await generateUserData("womenPassenger");
    const user3 = await generateUserData("generalPassenger");
    const admin = await generateUserData("admin");
    const conductor = await generateUserData("conductor");
    
    const createdUser1 = await storage.createUser(user1);
    const createdUser2 = await storage.createUser(user2);
    const createdUser3 = await storage.createUser(user3);
    const createdAdmin = await storage.createUser(admin);
    const createdConductor = await storage.createUser(conductor);
    
    console.log(`Created ${5} users with different roles`);
    
    // Create some smart passes
    const pass1 = await storage.createSmartPass(generateSmartPassData(createdUser1.id));
    const pass2 = await storage.createSmartPass(generateSmartPassData(createdUser2.id));
    const pass3 = await storage.createSmartPass(generateSmartPassData(createdUser3.id));
    
    console.log(`Created ${3} smart passes`);
    
    // Approve some passes
    await storage.updateSmartPassStatus(pass1.id, "approved", `TGRTC-PASS-${100000 + pass1.id}`);
    
    console.log("Approved one smart pass");
    
    // Create some tickets
    const ticket1 = await storage.createTicket(generateTicketData(createdUser1.id));
    const ticket2 = await storage.createTicket(generateTicketData(createdUser2.id));
    const ticket3 = await storage.createTicket(generateTicketData(createdUser3.id));
    const ticket4 = await storage.createTicket(generateTicketData(createdUser1.id));
    
    console.log(`Created ${4} tickets`);
    
    // Generate travel history
    await generateTravelHistoryData();
    
    console.log("Generated travel history");
    
    // Generate fraud alerts
    await generateFraudAlerts();
    
    console.log("Generated fraud alerts");
    
    console.log("Test data seeding complete!");
    
    // Print some test credentials for easy access
    console.log("\nTest credentials for login:");
    console.log(`Women passenger: ${user1.username} / password123`);
    console.log(`Admin user: ${admin.username} / password123`);
    console.log(`Conductor user: ${conductor.username} / password123`);
    
  } catch (error) {
    console.error("Error seeding test data:", error);
  }
}

// The direct execution check isn't needed in ES modules
// This file is imported by the routes file