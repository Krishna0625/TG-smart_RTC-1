import { seedTestData } from "../seed-data";

// Run the seed function
console.log("Running database seed script...");
seedTestData().then(() => {
  console.log("Seed completed successfully!");
}).catch((error) => {
  console.error("Error running seed script:", error);
  process.exit(1);
});