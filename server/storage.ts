import { 
  User, InsertUser, SmartPass, InsertSmartPass, 
  Ticket, FraudAlert, tickets, 
  TravelHistory, InsertTravelHistory
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Session store
  sessionStore: session.SessionStore;
  
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Smart Pass methods
  createSmartPass(pass: InsertSmartPass & { userId: number }): Promise<SmartPass>;
  getSmartPassesByUserId(userId: number): Promise<SmartPass[]>;
  getAllSmartPasses(): Promise<SmartPass[]>;
  getPendingSmartPasses(): Promise<SmartPass[]>;
  getSmartPassByNumber(passNumber: string): Promise<SmartPass | undefined>;
  updateSmartPassStatus(id: number, status: "approved" | "rejected", passNumber?: string, rejectReason?: string): Promise<SmartPass>;
  getSmartPassCount(): Promise<number>;
  getPendingSmartPassCount(): Promise<number>;
  
  // Ticket methods
  createTicket(ticket: Omit<Ticket, "id" | "createdAt">): Promise<Ticket>;
  getTicketsByUserId(userId: number): Promise<Ticket[]>;
  getTicketByNumber(ticketNumber: string): Promise<Ticket | undefined>;
  getTicketById(id: number): Promise<Ticket | undefined>;
  updateTicketPaymentStatus(id: number, status: "paid" | "pending"): Promise<Ticket>;
  getTicketCount(): Promise<number>;
  getTodayTicketCount(): Promise<number>;
  getTotalTicketRevenue(): Promise<number>;
  getTopRoutes(): Promise<{route: string, count: number}[]>;
  
  // Fraud alert methods
  createFraudAlert(alertData: Omit<FraudAlert, "id" | "alertNumber" | "status" | "createdAt">): Promise<FraudAlert>;
  updateFraudAlertStatus(id: number, status: "new" | "investigating" | "resolved"): Promise<FraudAlert>;
  getFraudAlerts(): Promise<FraudAlert[]>;
  detectFraudByUserId(userId: number): Promise<boolean>;
  
  // Travel history methods
  createTravelHistory(historyData: InsertTravelHistory): Promise<TravelHistory>;
  getTravelHistoryByUserId(userId: number): Promise<TravelHistory[]>;
  getTravelHistoryByTicketId(ticketId: number): Promise<TravelHistory[]>;
  getTravelHistoryByPassId(passId: number): Promise<TravelHistory[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private smartPasses: Map<number, SmartPass>;
  private tickets: Map<number, Ticket>;
  private fraudAlerts: Map<number, FraudAlert>;
  sessionStore: session.SessionStore;
  private userIdCounter: number;
  private smartPassIdCounter: number;
  private ticketIdCounter: number;
  private fraudAlertIdCounter: number;

  constructor() {
    this.users = new Map();
    this.smartPasses = new Map();
    this.tickets = new Map();
    this.fraudAlerts = new Map();
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // 24 hours
    });
    this.userIdCounter = 1;
    this.smartPassIdCounter = 1;
    this.ticketIdCounter = 1;
    this.fraudAlertIdCounter = 1;
    
    // Add admin user for initial setup
    this.createUser({
      username: "admin",
      password: "adminpassword", // In real app, this would be hashed
      name: "Administrator",
      phone: "9876543210",
      role: "admin"
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(userData: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const now = new Date();
    const user: User = { 
      ...userData, 
      id, 
      createdAt: now 
    };
    this.users.set(id, user);
    return user;
  }

  // Smart Pass methods
  async createSmartPass(passData: InsertSmartPass & { userId: number }): Promise<SmartPass> {
    const id = this.smartPassIdCounter++;
    const now = new Date();
    const smartPass: SmartPass = {
      id,
      userId: passData.userId,
      aadhaarNumber: passData.aadhaarNumber,
      fullName: passData.fullName,
      address: passData.address,
      district: passData.district,
      phoneNumber: passData.phoneNumber,
      dateOfBirth: passData.dateOfBirth,
      pincode: passData.pincode,
      photoUrl: passData.photoUrl,
      status: "pending",
      rejectReason: null,
      passNumber: null,
      issuedDate: null,
      expiryDate: null,
      createdAt: now
    };
    this.smartPasses.set(id, smartPass);
    return smartPass;
  }

  async getSmartPassesByUserId(userId: number): Promise<SmartPass[]> {
    return Array.from(this.smartPasses.values())
      .filter(pass => pass.userId === userId);
  }

  async getAllSmartPasses(): Promise<SmartPass[]> {
    return Array.from(this.smartPasses.values());
  }

  async getPendingSmartPasses(): Promise<SmartPass[]> {
    return Array.from(this.smartPasses.values())
      .filter(pass => pass.status === "pending");
  }

  async getSmartPassByNumber(passNumber: string): Promise<SmartPass | undefined> {
    return Array.from(this.smartPasses.values())
      .find(pass => pass.passNumber === passNumber);
  }

  async updateSmartPassStatus(
    id: number, 
    status: "approved" | "rejected", 
    passNumber?: string, 
    rejectReason?: string
  ): Promise<SmartPass> {
    const pass = this.smartPasses.get(id);
    if (!pass) {
      throw new Error("Smart pass not found");
    }

    const now = new Date();
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1); // Set expiry to 1 year later

    const updatedPass: SmartPass = {
      ...pass,
      status,
      passNumber: status === "approved" ? passNumber : null,
      rejectReason: status === "rejected" ? rejectReason : null,
      issuedDate: status === "approved" ? now : null,
      expiryDate: status === "approved" ? expiryDate : null
    };

    this.smartPasses.set(id, updatedPass);
    return updatedPass;
  }

  async getSmartPassCount(): Promise<number> {
    return this.smartPasses.size;
  }

  async getPendingSmartPassCount(): Promise<number> {
    return Array.from(this.smartPasses.values())
      .filter(pass => pass.status === "pending").length;
  }

  // Ticket methods
  async createTicket(ticketData: Omit<Ticket, "id" | "createdAt">): Promise<Ticket> {
    const id = this.ticketIdCounter++;
    const now = new Date();
    const ticket: Ticket = {
      ...ticketData,
      id,
      createdAt: now
    };
    this.tickets.set(id, ticket);
    return ticket;
  }

  async getTicketsByUserId(userId: number): Promise<Ticket[]> {
    return Array.from(this.tickets.values())
      .filter(ticket => ticket.userId === userId);
  }

  async getTicketByNumber(ticketNumber: string): Promise<Ticket | undefined> {
    return Array.from(this.tickets.values())
      .find(ticket => ticket.ticketNumber === ticketNumber);
  }
  
  async getTicketById(id: number): Promise<Ticket | undefined> {
    return this.tickets.get(id);
  }
  
  async updateTicketPaymentStatus(id: number, status: "paid" | "pending"): Promise<Ticket> {
    const ticket = this.tickets.get(id);
    
    if (!ticket) {
      throw new Error("Ticket not found");
    }
    
    const updatedTicket = {
      ...ticket,
      paymentStatus: status
    };
    
    this.tickets.set(id, updatedTicket);
    return updatedTicket;
  }

  async getTicketCount(): Promise<number> {
    return this.tickets.size;
  }

  async getTodayTicketCount(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return Array.from(this.tickets.values())
      .filter(ticket => new Date(ticket.createdAt) >= today).length;
  }

  async getTotalTicketRevenue(): Promise<number> {
    return Array.from(this.tickets.values())
      .filter(ticket => ticket.paymentStatus === "paid")
      .reduce((sum, ticket) => sum + ticket.fare, 0);
  }

  async getTopRoutes(): Promise<{route: string, count: number}[]> {
    const routeCounts = new Map<string, number>();
    
    Array.from(this.tickets.values()).forEach(ticket => {
      const route = `${ticket.source} - ${ticket.destination}`;
      routeCounts.set(route, (routeCounts.get(route) || 0) + 1);
    });
    
    return Array.from(routeCounts.entries())
      .map(([route, count]) => ({ route, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  // Fraud alert methods
  async createFraudAlert(alertData: Omit<FraudAlert, "id" | "alertNumber" | "status" | "createdAt">): Promise<FraudAlert> {
    const id = this.fraudAlertIdCounter++;
    const now = new Date();
    
    // Generate alert number
    const sixDigitNumber = Math.floor(100000 + Math.random() * 900000).toString();
    const alertNumber = `FRAUD-${sixDigitNumber}`;
    
    const alert: FraudAlert = {
      ...alertData,
      id,
      alertNumber,
      status: "new",
      createdAt: now
    };
    
    this.fraudAlerts.set(id, alert);
    return alert;
  }
  
  async updateFraudAlertStatus(id: number, status: "new" | "investigating" | "resolved"): Promise<FraudAlert> {
    const alert = this.fraudAlerts.get(id);
    
    if (!alert) {
      throw new Error("Fraud alert not found");
    }
    
    const updatedAlert = {
      ...alert,
      status
    };
    
    this.fraudAlerts.set(id, updatedAlert);
    return updatedAlert;
  }
  
  async getFraudAlerts(): Promise<FraudAlert[]> {
    return Array.from(this.fraudAlerts.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  
  async detectFraudByUserId(userId: number): Promise<boolean> {
    try {
      const userTickets = await this.getTicketsByUserId(userId);
      const userTravelHistory = await this.getTravelHistoryByUserId(userId);
      
      // Check for multiple same-day tickets with unusual patterns
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayTickets = userTickets.filter(ticket => {
        const ticketDate = new Date(ticket.createdAt);
        ticketDate.setHours(0, 0, 0, 0);
        return ticketDate.getTime() === today.getTime();
      });
      
      // Check unusual ticket pattern (more than 3 tickets in a day for same user)
      if (todayTickets.length > 3) {
        await this.createFraudAlert({
          type: "multipleTickets",
          userId,
          details: `User has purchased ${todayTickets.length} tickets today, which is unusual`,
        });
        return true;
      }
      
      // Check for pass misuse
      const userPasses = await this.getSmartPassesByUserId(userId);
      const approvedPasses = userPasses.filter(pass => pass.status === "approved");
      
      if (approvedPasses.length > 0) {
        // Check if pass was used in multiple locations within a short timeframe
        const passVerifications = userTravelHistory.filter(history => 
          history.verificationType === "pass" && history.passId !== null
        );
        
        if (passVerifications.length >= 2) {
          // Check for verifications within a 30-minute window but in different locations
          for (let i = 0; i < passVerifications.length - 1; i++) {
            const currentVerification = passVerifications[i];
            const nextVerification = passVerifications[i + 1];
            
            const timeDiffMs = Math.abs(
              new Date(currentVerification.createdAt).getTime() - new Date(nextVerification.createdAt).getTime()
            );
            
            const timeDiffMinutes = timeDiffMs / (1000 * 60);
            
            if (timeDiffMinutes < 30 && 
                currentVerification.source !== nextVerification.source &&
                currentVerification.destination !== nextVerification.destination) {
              await this.createFraudAlert({
                type: "passMisuse",
                userId,
                details: `Pass potentially being used at multiple locations within a short timeframe (${Math.round(timeDiffMinutes)} minutes)`,
              });
              return true;
            }
          }
        }
      }
      
      return false;
    } catch (error) {
      console.error("Fraud detection error:", error);
      return false;
    }
  }
  
  // Travel history methods
  private travelHistories: Map<number, TravelHistory> = new Map();
  private travelHistoryIdCounter: number = 1;
  
  async createTravelHistory(historyData: InsertTravelHistory): Promise<TravelHistory> {
    const id = this.travelHistoryIdCounter++;
    const now = new Date();
    
    const history: TravelHistory = {
      ...historyData,
      id,
      createdAt: now
    };
    
    this.travelHistories.set(id, history);
    return history;
  }
  
  async getTravelHistoryByUserId(userId: number): Promise<TravelHistory[]> {
    return Array.from(this.travelHistories.values())
      .filter(history => history.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  
  async getTravelHistoryByTicketId(ticketId: number): Promise<TravelHistory[]> {
    return Array.from(this.travelHistories.values())
      .filter(history => history.ticketId === ticketId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  
  async getTravelHistoryByPassId(passId: number): Promise<TravelHistory[]> {
    return Array.from(this.travelHistories.values())
      .filter(history => history.passId === passId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

export const storage = new MemStorage();
