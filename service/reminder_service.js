const cron = require("node-cron");
const UserTrip = require("../models/user_trip");
const User = require("../models/user");
const AITrip = require("../models/ai_trip");
const emailService = require("./email_service");

/**
 * Checks for trips starting in a specific number of days and sends email reminders.
 * @param {number} daysAhead - Number of days before the trip starts.
 */
const checkUpcomingTrips = async () => {
  try {
    const milestones = [
      { days: 3, label: "3-day" },
      { days: 1, label: "1-day" },
      { days: 0, label: "0-day" }
    ];

    for (const milestone of milestones) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + milestone.days);
      targetDate.setHours(0, 0, 0, 0);

      const nextDay = new Date(targetDate);
      nextDay.setDate(targetDate.getDate() + 1);

      console.log(`[Reminder Service] Checking for ${milestone.label} reminders (Target: ${targetDate.toDateString()})`);

      const upcomingTrips = await UserTrip.find({
        trip_start_date: {
          $gte: targetDate,
          $lt: nextDay
        },
        status: { $ne: "cancelled" },
        reminders_sent: { $ne: milestone.label } // Don't send duplicate reminders
      }).populate("user_id");

      console.log(`[Reminder Service] Found ${upcomingTrips.length} trips for ${milestone.label} milestone.`);

      for (const trip of upcomingTrips) {
        if (!trip.user_id || !trip.user_id.email) {
          continue;
        }

        // Fetch AI trip details for hotel info
        const aiTrip = await AITrip.findOne({ userTripId: trip._id });
        
        const tripData = {
          userName: trip.user_id.name,
          destination: trip.destination_place,
          startDate: trip.trip_start_date.toLocaleDateString(),
          hotelInfo: aiTrip?.suggestedAccommodation || null,
          daysToTrip: milestone.days
        };

        try {
          console.log(`[Reminder Service] Attempting to send ${milestone.label} email to ${trip.user_id.email}...`);
          await emailService.sendTripReminderEmail(trip.user_id.email, tripData);
          
          // Update trip to record that this reminder was sent
          trip.reminders_sent.push(milestone.label);
          await trip.save();
          
          console.log(`[Reminder Service] SUCCESS: ${milestone.label} reminder sent to ${trip.user_id.email}`);
        } catch (sendError) {
          console.error(`[Reminder Service] FAILED to send ${milestone.label} reminder:`, sendError);
        }
      }
    }
  } catch (error) {
    console.error("[Reminder Service] Error in checkUpcomingTrips:", error);
  }
};

/**
 * Initializes the reminder cron job.
 * Runs every day at 08:00 AM.
 */
const initReminderCron = () => {
  cron.schedule("0 8 * * *", () => {
    console.log("[Reminder Service] Running daily scheduled trip reminder check...");
    checkUpcomingTrips();
  });
  
  console.log("[Reminder Service] Trip reminder cron job scheduled with multi-milestone support.");
};

module.exports = {
  checkUpcomingTrips,
  initReminderCron
};
