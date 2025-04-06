import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { z } from "zod";
import { insertSmartPassSchema, insertTicketSchema, insertTravelHistorySchema } from "@shared/schema";
import { nanoid } from "nanoid";
import { sendTicketConfirmation, sendPassStatusUpdate, isSMSServiceConfigured } from "./services/sms-service";
import { seedTestData } from "./seed-data";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // Smart Pass routes
  app.post("/api/smart-pass/apply", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user.role !== "womenPassenger") return res.status(403).send("Only women passengers can apply for a smart pass");

    try {
      const smartPassData = insertSmartPassSchema.parse(req.body);
      const smartPass = await storage.createSmartPass({
        ...smartPassData,
        userId: req.user.id
      });
      res.status(201).json(smartPass);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).send("Failed to create smart pass application");
    }
  });

  app.get("/api/smart-pass", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      let passes;
      if (req.user.role === "womenPassenger") {
        passes = await storage.getSmartPassesByUserId(req.user.id);
      } else if (req.user.role === "admin") {
        passes = await storage.getAllSmartPasses();
      } else {
        return res.status(403).send("Unauthorized to access smart passes");
      }
      res.json(passes);
    } catch (error) {
      res.status(500).send("Failed to fetch smart passes");
    }
  });

  app.get("/api/smart-pass/pending", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can access pending passes");
    }
    
    try {
      const pendingPasses = await storage.getPendingSmartPasses();
      res.json(pendingPasses);
    } catch (error) {
      res.status(500).send("Failed to fetch pending passes");
    }
  });

  app.put("/api/smart-pass/:id/approve", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can approve passes");
    }
    
    try {
      const passId = parseInt(req.params.id);
      // Generate 6 digit random number and format as TGRTC-xxxxxx
      const sixDigitNumber = Math.floor(100000 + Math.random() * 900000).toString();
      const passNumber = `TGRTC-${sixDigitNumber}`;
      const updatedPass = await storage.updateSmartPassStatus(passId, "approved", passNumber);
      
      // Send SMS notification if SMS service is configured and phone number exists
      let smsSent = false;
      if (isSMSServiceConfigured() && updatedPass.phoneNumber) {
        const smsResult = await sendPassStatusUpdate(
          updatedPass.phoneNumber,
          "approved",
          passNumber
        );
        smsSent = smsResult.success;
      }
      
      // If SMS failed to send, log the issue but don't block the approval
      if (!smsSent && updatedPass.phoneNumber && isSMSServiceConfigured()) {
        console.warn(`Failed to send approval SMS to ${updatedPass.phoneNumber}`);
      }
      
      res.json(updatedPass);
    } catch (error) {
      res.status(500).send("Failed to approve smart pass");
    }
  });

  app.put("/api/smart-pass/:id/reject", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can reject passes");
    }
    
    try {
      const passId = parseInt(req.params.id);
      const { reason } = req.body;
      const updatedPass = await storage.updateSmartPassStatus(passId, "rejected", undefined, reason);
      
      // Send SMS notification if SMS service is configured and phone number exists
      let smsSent = false;
      if (isSMSServiceConfigured() && updatedPass.phoneNumber) {
        const smsResult = await sendPassStatusUpdate(
          updatedPass.phoneNumber,
          "rejected",
          undefined,
          reason
        );
        smsSent = smsResult.success;
      }
      
      // If SMS failed to send, log the issue but don't block the rejection
      if (!smsSent && updatedPass.phoneNumber && isSMSServiceConfigured()) {
        console.warn(`Failed to send rejection SMS to ${updatedPass.phoneNumber}`);
      }
      
      res.json(updatedPass);
    } catch (error) {
      res.status(500).send("Failed to reject smart pass");
    }
  });

  // Digital Ticket routes
  app.post("/api/tickets", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const ticketData = insertTicketSchema.parse(req.body);
      // Generate 6 digit random number and format as TGRTC-xxxxxx
      const sixDigitNumber = Math.floor(100000 + Math.random() * 900000).toString();
      const ticketNumber = `TGRTC-${sixDigitNumber}`;
      
      const ticket = await storage.createTicket({
        ...ticketData,
        userId: req.user.id,
        ticketNumber,
        busNumber: ticketData.busNumber || null
      });
      
      // Send SMS notification if phone number is provided and SMS service is configured
      if (isSMSServiceConfigured() && ticketData.phoneNumber) {
        await sendTicketConfirmation(
          ticketData.phoneNumber,
          ticketNumber,
          ticketData.source,
          ticketData.destination,
          ticketData.journeyDate,
          ticketData.fare,
          ticketData.numberOfPassengers || 1,
          ticketData.busNumber
        );
      }
      
      res.status(201).json(ticket);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).send("Failed to create ticket");
    }
  });

  app.get("/api/tickets", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const tickets = await storage.getTicketsByUserId(req.user.id);
      res.json(tickets);
    } catch (error) {
      res.status(500).send("Failed to fetch tickets");
    }
  });

  app.get("/api/tickets/:ticketNumber", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const ticket = await storage.getTicketByNumber(req.params.ticketNumber);
      
      if (!ticket) {
        return res.status(404).send("Ticket not found");
      }
      
      // Check if the user is authorized to view this ticket
      if (req.user.role !== "conductor" && req.user.role !== "admin" && ticket.userId !== req.user.id) {
        return res.status(403).send("Unauthorized to view this ticket");
      }
      
      res.json(ticket);
    } catch (error) {
      res.status(500).send("Failed to fetch ticket");
    }
  });

  // Conductor routes
  app.post("/api/conductor/verify-ticket", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "conductor") {
      return res.status(403).send("Only conductors can verify tickets");
    }
    
    try {
      const { ticketNumber, busNumber } = req.body;
      const ticket = await storage.getTicketByNumber(ticketNumber);
      
      if (!ticket) {
        return res.status(404).json({ valid: false, message: "Ticket not found" });
      }
      
      // Simple validation logic - could be expanded
      const isValid = ticket.paymentStatus === "paid" || 
                     (ticket.paymentStatus === "pending" && ticket.paymentMethod === "offline");
      
      // Check if ticket was already verified by checking travel history
      const travelHistory = await storage.getTravelHistoryByTicketId(ticket.id);
      const isVerifiedBefore = travelHistory.length > 0;
      
      // Get the most recent verification record for this ticket
      let lastVerifiedInfo = null;
      if (isVerifiedBefore && travelHistory.length > 0) {
        // Sort by most recent first
        const sortedHistory = [...travelHistory].sort((a, b) => 
          new Date(b.travelDate).getTime() - new Date(a.travelDate).getTime()
        );
        const lastVerification = sortedHistory[0];
        
        // Format date and time for display
        const verifiedDate = new Date(lastVerification.travelDate);
        lastVerifiedInfo = {
          date: verifiedDate.toLocaleDateString(),
          time: verifiedDate.toLocaleTimeString(),
          route: `${lastVerification.source} to ${lastVerification.destination}`,
          busNumber: lastVerification.busNumber
        };
      }
      
      // If the ticket is valid, record this in the travel history
      if (isValid) {
        try {
          await storage.createTravelHistory({
            userId: ticket.userId,
            ticketId: ticket.id,
            passId: null,
            source: ticket.source,
            destination: ticket.destination,
            busNumber: busNumber || ticket.busNumber,
            conductorId: req.user.id,
            verificationType: "ticket",
            travelDate: new Date()
          });
        } catch (historyError) {
          console.error("Failed to create travel history:", historyError);
          // Continue even if recording history fails
        }
      }
      
      res.json({
        valid: isValid,
        ticket,
        previouslyVerified: isVerifiedBefore,
        lastVerifiedInfo,
        message: isValid 
          ? isVerifiedBefore 
            ? `Ticket was previously verified on ${lastVerifiedInfo?.date} at ${lastVerifiedInfo?.time}` 
            : "Ticket is valid" 
          : "Invalid ticket: payment required"
      });
    } catch (error) {
      res.status(500).send("Verification failed");
    }
  });

  app.post("/api/conductor/generate-ticket", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "conductor") {
      return res.status(403).send("Only conductors can generate tickets");
    }
    
    try {
      const { passNumber, source, destination } = req.body;
      
      // Verify the pass first
      const pass = await storage.getSmartPassByNumber(passNumber);
      
      if (!pass) {
        return res.status(404).json({ success: false, message: "Pass not found" });
      }
      
      if (pass.status !== "approved") {
        return res.status(400).json({ success: false, message: "Pass is not approved" });
      }
      
      // Generate 6 digit random number and format as TGRTC-xxxxxx
      const sixDigitNumber = Math.floor(100000 + Math.random() * 900000).toString();
      const ticketNumber = `TGRTC-${sixDigitNumber}`;
      
      // Create a free ticket for the pass holder
      const ticket = await storage.createTicket({
        userId: pass.userId,
        ticketNumber,
        source,
        destination,
        journeyDate: new Date().toISOString(),
        passengerType: "womenPass",
        numberOfPassengers: 1,
        fare: 0, // Free ticket
        paymentStatus: "paid", // Already considered paid
        paymentMethod: "pass",
        phoneNumber: pass.phoneNumber,
        passengerName: pass.fullName,
        busNumber: "329A", // This should ideally come from the conductor's state
        conductorId: req.user.id,
        createdAt: new Date().toISOString()
      });
      
      // Send SMS notification if phone number is provided and SMS service is configured
      let smsSent = false;
      if (isSMSServiceConfigured() && pass.phoneNumber) {
        const smsResult = await sendTicketConfirmation(
          pass.phoneNumber,
          ticketNumber,
          source,
          destination,
          new Date().toISOString(),
          0, // Free ticket
          1, // One passenger
          "329A" // Bus number
        );
        smsSent = smsResult.success;
      }
      
      res.status(201).json({
        success: true,
        ticket,
        message: `Free ticket issued successfully. ${smsSent ? 'An SMS has been sent to the passenger.' : ''}`
      });
      
    } catch (error) {
      res.status(500).send("Failed to generate ticket");
    }
  });

  app.post("/api/conductor/verify-pass", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "conductor") {
      return res.status(403).send("Only conductors can verify passes");
    }
    
    try {
      const { passNumber, source, destination, busNumber } = req.body;
      const pass = await storage.getSmartPassByNumber(passNumber);
      
      if (!pass) {
        return res.status(404).json({ valid: false, message: "Pass not found" });
      }
      
      const isValid = pass.status === "approved";
      
      // Check if pass was already verified by checking travel history
      const travelHistory = await storage.getTravelHistoryByPassId(pass.id);
      const isVerifiedBefore = travelHistory.length > 0;
      
      // Get the most recent verification record for this pass
      let lastVerifiedInfo = null;
      if (isVerifiedBefore && travelHistory.length > 0) {
        // Sort by most recent first
        const sortedHistory = [...travelHistory].sort((a, b) => 
          new Date(b.travelDate).getTime() - new Date(a.travelDate).getTime()
        );
        const lastVerification = sortedHistory[0];
        
        // Format date and time for display
        const verifiedDate = new Date(lastVerification.travelDate);
        lastVerifiedInfo = {
          date: verifiedDate.toLocaleDateString(),
          time: verifiedDate.toLocaleTimeString(),
          route: `${lastVerification.source} to ${lastVerification.destination}`,
          busNumber: lastVerification.busNumber
        };
      }
      
      // If the pass is valid and we have source/destination information,
      // record this in the travel history
      if (isValid && source && destination) {
        try {
          await storage.createTravelHistory({
            userId: pass.userId,
            passId: pass.id,
            ticketId: null,
            source,
            destination,
            busNumber: busNumber || null,
            conductorId: req.user.id,
            verificationType: "pass",
            travelDate: new Date()
          });
          
          // Run fraud detection in the background
          storage.detectFraudByUserId(pass.userId).catch(err => 
            console.error("Background fraud detection failed:", err)
          );
        } catch (historyError) {
          console.error("Failed to create travel history:", historyError);
          // Continue even if recording history fails
        }
      }
      
      res.json({
        valid: isValid,
        pass,
        previouslyVerified: isVerifiedBefore,
        lastVerifiedInfo,
        message: isValid 
          ? isVerifiedBefore 
            ? `Pass was previously verified on ${lastVerifiedInfo?.date} at ${lastVerifiedInfo?.time}` 
            : "Pass is valid" 
          : "Invalid or expired pass"
      });
    } catch (error) {
      res.status(500).send("Verification failed");
    }
  });
  
  // Conductor issue ticket endpoint
  // Collect payment for pending tickets
  app.put("/api/conductor/collect-payment/:ticketId", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "conductor") {
      return res.status(403).json({ 
        success: false, 
        message: "Only conductors can collect payments" 
      });
    }
    
    try {
      const ticketId = parseInt(req.params.ticketId);
      
      // Get the ticket first to validate
      const ticket = await storage.getTicketById(ticketId);
      
      if (!ticket) {
        return res.status(404).json({ 
          success: false, 
          message: "Ticket not found" 
        });
      }
      
      if (ticket.paymentStatus === "paid") {
        return res.status(200).json({ 
          success: true, 
          message: "Payment already collected for this ticket",
          ticket: ticket
        });
      }
      
      // Update the ticket payment status
      const updatedTicket = await storage.updateTicketPaymentStatus(ticketId, "paid");
      
      // Send SMS notification for the payment collection
      if (ticket.phoneNumber) {
        try {
          await sendTicketConfirmation(
            ticket.phoneNumber,
            ticket.ticketNumber,
            ticket.source,
            ticket.destination,
            ticket.journeyDate,
            ticket.fare,
            ticket.numberOfPassengers || 1,
            ticket.busNumber || undefined
          );
        } catch (smsError) {
          console.error("Failed to send SMS confirmation:", smsError);
          // Continue even if SMS fails
        }
      }
      
      res.json({
        success: true,
        message: "Payment collected successfully",
        ticket: updatedTicket
      });
    } catch (error) {
      console.error("Payment collection error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to collect payment",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });
  
  app.post("/api/conductor/issue-ticket", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "conductor") {
      return res.status(403).send("Only conductors can issue tickets");
    }
    
    try {
      const { 
        userId,
        passId,
        passengerName, 
        phoneNumber, 
        source, 
        destination, 
        busNumber, 
        passengerType = "womenPass", // Default to womenPass for pass-based tickets
        numberOfPassengers = 1, 
        paymentMethod = "pass" // Default to "pass" for pass-based tickets
      } = req.body;
      
      // Calculate fare based on route and passenger type
      let baseFare = 40; // Default base fare
      
      // Route specific pricing
      if ((source === "hyderabad" && destination === "warangal") || 
          (source === "warangal" && destination === "hyderabad")) {
        baseFare = 120;
      } else if ((source === "hyderabad" && destination === "karimnagar") || 
                (source === "karimnagar" && destination === "hyderabad")) {
        baseFare = 160;
      } else if ((source === "hyderabad" && destination === "nizamabad") || 
                (source === "nizamabad" && destination === "hyderabad")) {
        baseFare = 140;
      }
      
      // Passenger type discounts
      let finalFare = baseFare;
      if (passengerType === "child") {
        finalFare = baseFare * 0.5; // 50% discount for children
      } else if (passengerType === "senior") {
        finalFare = baseFare * 0.7; // 30% discount for seniors
      } else if (passengerType === "womenPass") {
        finalFare = 0; // Free for women with pass
      }
      
      // Multiply by number of passengers (except for women with pass)
      if (passengerType !== "womenPass") {
        finalFare = finalFare * numberOfPassengers;
      }
      
      // Generate 6 digit random number and format as TGRTC-xxxxxx
      const sixDigitNumber = Math.floor(100000 + Math.random() * 900000).toString();
      const ticketNumber = `TGRTC-${sixDigitNumber}`;
      
      // Create ticket in storage
      const ticket = await storage.createTicket({
        userId: userId || 0, // Use provided userId or default to 0 for non-registered users
        ticketNumber,
        source,
        destination,
        journeyDate: new Date().toISOString(),
        passengerType,
        numberOfPassengers,
        fare: finalFare,
        paymentStatus: "paid", // Always paid for pass-based tickets
        paymentMethod,
        busNumber,
        passengerName,
        phoneNumber,
        conductorId: req.user.id,
        createdAt: new Date().toISOString()
      });
      
      // Create a travel history entry for this ticket
      await storage.createTravelHistory({
        userId: ticket.userId,
        ticketId: ticket.id,
        passId: null,
        source: ticket.source,
        destination: ticket.destination,
        busNumber: ticket.busNumber,
        conductorId: req.user.id,
        verificationType: "ticket",
        travelDate: new Date()
      });
      
      // Run fraud detection in the background if this is a registered user
      if (ticket.userId > 0) {
        storage.detectFraudByUserId(ticket.userId).catch(err => 
          console.error("Background fraud detection failed:", err)
        );
      }

      // Send SMS notification if phone number is provided and SMS service is configured
      let smsSent = false;
      if (isSMSServiceConfigured() && phoneNumber) {
        const smsResult = await sendTicketConfirmation(
          phoneNumber,
          ticketNumber,
          source,
          destination,
          new Date().toISOString(),
          finalFare,
          numberOfPassengers,
          busNumber
        );
        smsSent = smsResult.success;
      }
      
      res.status(201).json({
        ...ticket,
        message: `Ticket issued successfully. ${smsSent ? 'An SMS has been sent to the passenger.' : ''}`
      });
      
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).send("Failed to issue ticket");
    }
  });

  // Admin analytics routes
  app.get("/api/admin/analytics", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can access analytics");
    }
    
    try {
      const totalPasses = await storage.getSmartPassCount();
      const totalTickets = await storage.getTicketCount();
      const pendingPasses = await storage.getPendingSmartPassCount();
      const todayTickets = await storage.getTodayTicketCount();
      const ticketRevenue = await storage.getTotalTicketRevenue();
      
      res.json({
        totalPasses,
        totalTickets,
        pendingPasses,
        todayTickets,
        ticketRevenue
      });
    } catch (error) {
      res.status(500).send("Failed to fetch analytics");
    }
  });

  app.get("/api/admin/top-routes", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can access route analytics");
    }
    
    try {
      const topRoutes = await storage.getTopRoutes();
      res.json(topRoutes);
    } catch (error) {
      res.status(500).send("Failed to fetch top routes");
    }
  });

  // Fraud alerts routes
  app.get("/api/admin/fraud-alerts", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can access fraud alerts");
    }
    
    try {
      const fraudAlerts = await storage.getFraudAlerts();
      res.json(fraudAlerts);
    } catch (error) {
      res.status(500).send("Failed to fetch fraud alerts");
    }
  });
  
  // Update fraud alert status route
  app.put("/api/admin/fraud-alerts/:id", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can update fraud alerts");
    }
    
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!["new", "investigating", "resolved"].includes(status)) {
        return res.status(400).send("Invalid status value");
      }
      
      const updatedAlert = await storage.updateFraudAlertStatus(
        parseInt(id), 
        status as "new" | "investigating" | "resolved"
      );
      
      res.json(updatedAlert);
    } catch (error) {
      res.status(500).send("Failed to update fraud alert status");
    }
  });
  
  // Manual fraud detection route for admins
  app.post("/api/admin/run-fraud-detection", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can run fraud detection");
    }
    
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).send("User ID is required");
      }
      
      const fraudDetected = await storage.detectFraudByUserId(parseInt(userId));
      
      res.json({
        fraudDetected,
        message: fraudDetected 
          ? "Potential fraud detected. A new alert has been created." 
          : "No fraudulent activity detected for this user."
      });
    } catch (error) {
      res.status(500).send("Failed to run fraud detection");
    }
  });
  
  // Admin ticket verification route - similar to conductor verify but for admins
  app.post("/api/admin/verify-ticket", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can verify tickets");
    }
    
    try {
      const { ticketNumber } = req.body;
      const ticket = await storage.getTicketByNumber(ticketNumber);
      
      if (!ticket) {
        return res.status(404).json({ valid: false, message: "Ticket not found" });
      }
      
      // For admins, we just need to verify the ticket exists
      const isValid = true;
      
      res.json({
        valid: isValid,
        ticket,
        message: "Ticket information retrieved successfully"
      });
    } catch (error) {
      res.status(500).send("Verification failed");
    }
  });
  
  // Admin pass verification route - similar to conductor verify but for admins
  app.post("/api/admin/verify-pass", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can verify passes");
    }
    
    try {
      const { passNumber } = req.body;
      const pass = await storage.getSmartPassByNumber(passNumber);
      
      if (!pass) {
        return res.status(404).json({ valid: false, message: "Pass not found" });
      }
      
      const isValid = pass.status === "approved";
      
      res.json({
        valid: isValid,
        pass,
        message: isValid ? "Pass is valid" : "Pass is not approved"
      });
    } catch (error) {
      res.status(500).send("Verification failed");
    }
  });
  
  // Admin users listing
  app.get("/api/admin/users", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).send("Only administrators can access user list");
    }
    
    try {
      // This would need a getAllUsers method in storage
      // For now, we'll return a dummy response
      res.json([
        { id: 1, name: "Example User", role: "generalPassenger", ticketCount: 5 },
        { id: 2, name: "Example Woman", role: "womenPassenger", passStatus: "approved" },
      ]);
    } catch (error) {
      res.status(500).send("Failed to fetch users");
    }
  });

  // Travel History Routes
  app.post("/api/travel-history", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || (req.user.role !== "conductor" && req.user.role !== "admin")) {
      return res.status(403).send("Only conductors and admins can record travel history");
    }
    
    try {
      const historyData = insertTravelHistorySchema.parse(req.body);
      const history = await storage.createTravelHistory({
        ...historyData,
        conductorId: req.user.id
      });
      res.status(201).json(history);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).send("Failed to record travel history");
    }
  });
  
  app.get("/api/travel-history/user", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const history = await storage.getTravelHistoryByUserId(req.user.id);
      res.json(history);
    } catch (error) {
      res.status(500).send("Failed to fetch travel history");
    }
  });
  
  app.get("/api/travel-history/ticket/:ticketId", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const ticketId = parseInt(req.params.ticketId);
      const history = await storage.getTravelHistoryByTicketId(ticketId);
      
      // Ensure the user is authorized to view this history
      if (req.user.role !== "admin" && req.user.role !== "conductor") {
        const ticket = await storage.getTicketById(ticketId);
        if (!ticket || ticket.userId !== req.user.id) {
          return res.status(403).send("Unauthorized to view this travel history");
        }
      }
      
      res.json(history);
    } catch (error) {
      res.status(500).send("Failed to fetch travel history");
    }
  });
  
  app.get("/api/travel-history/pass/:passId", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const passId = parseInt(req.params.passId);
      const history = await storage.getTravelHistoryByPassId(passId);
      
      // Ensure the user is authorized to view this history
      if (req.user.role !== "admin" && req.user.role !== "conductor") {
        // Get the pass to verify ownership
        const passes = await storage.getAllSmartPasses();
        const pass = passes.find(p => p.id === passId);
        if (!pass || pass.userId !== req.user.id) {
          return res.status(403).send("Unauthorized to view this travel history");
        }
      }
      
      res.json(history);
    } catch (error) {
      res.status(500).send("Failed to fetch travel history");
    }
  });

  // Seed Data route - This is for development/testing purposes only
  app.post("/api/seed", async (req: Request, res: Response) => {
    try {
      // For security, only allow in development environment
      if (process.env.NODE_ENV === 'production') {
        return res.status(403).send("Seed route is not available in production");
      }

      // Execute the seed function
      await seedTestData();
      
      return res.status(200).json({
        success: true,
        message: "Test data seeded successfully"
      });
    } catch (error) {
      console.error("Seed data error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to seed test data",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
