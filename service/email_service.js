const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_SERVER,
  port: process.env.SMTP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMPT_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

exports.sendOtpEmail = async (email, otp) => {
  const mailOptions = {
    from: `"AI Trip Planner" <${process.env.SMPT_USER}>`,
    to: email,
    subject: "Your Password Reset OTP",
    text: `Your OTP for password reset is: ${otp}. It is valid for 10 minutes.`,
    html: `
      <div style="font-family: inherit; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #333; background-color: #1a1a1a; color: #eee; border-radius: 12px;">
        <h2 style="color: #ffb8b8; text-align: center; text-transform: uppercase; font-family: 'JetBrains Mono', monospace;">Mission Briefing: Reset Access</h2>
        <p style="font-size: 16px;">Agent,</p>
        <p style="font-size: 14px; line-height: 1.6;">A request to reset your access trajectory has been initialized. Use the following authorization code to proceed:</p>
        <div style="background-color: #2a2a2a; padding: 20px; margin: 20px 0; text-align: center; border-radius: 8px; border: 1px dashed #ffb8b8;">
          <span style="font-size: 32px; font-weight: bold; font-family: 'JetBrains Mono', monospace; letter-spacing: 8px; color: #ffb8b8;">${otp}</span>
        </div>
        <p style="font-size: 12px; color: #888; font-style: italic;">This code expires in 10 minutes. If you did not request this, please secure your uplink immediately.</p>
        <hr style="border: 0; border-top: 1px solid #333; margin: 20px 0;">
        <p style="text-align: center; font-size: 10px; color: #555; text-transform: uppercase;">TRAVEL.PLANNER // SECURITY PROTOCOL</p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

exports.sendTripReminderEmail = async (email, tripData) => {
  const { userName, destination, startDate, hotelInfo, daysToTrip } = tripData;
  
  let subject;
  let missionStatus;
  
  if (daysToTrip === 0) {
    subject = `URGENT: Your Trip to ${destination} Starts TODAY!`;
    missionStatus = "Immediate Departure Protocol Activated";
  } else if (daysToTrip === 1) {
    subject = `Reminder: Your Trip to ${destination} Starts Tomorrow!`;
    missionStatus = "Final Preparation Phase";
  } else {
    subject = `Reminder: Your Trip to ${destination} Starts in ${daysToTrip} Days!`;
    missionStatus = "Upcoming Departure Alert";
  }

  const hotelHtml = hotelInfo ? `
    <div style="background-color: #2a2a2a; padding: 15px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #b8d8ff;">
      <h3 style="color: #b8d8ff; margin-top: 0;">Hotel Booking Information</h3>
      <p><strong>Hotel:</strong> ${hotelInfo.name}</p>
      <p><strong>Type:</strong> ${hotelInfo.accommodationType}</p>
      <p><strong>Description:</strong> ${hotelInfo.description}</p>
    </div>
  ` : `
    <p style="color: #888; font-style: italic;">No specific hotel booking details found in your itinerary.</p>
  `;

  const mailOptions = {
    from: `"AI Trip Planner" <${process.env.SMPT_USER}>`,
    to: email,
    subject: subject,
    html: `
      <div style="font-family: inherit; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #333; background-color: #1a1a1a; color: #eee; border-radius: 12px;">
        <h2 style="color: #b8d8ff; text-align: center; text-transform: uppercase; font-family: 'JetBrains Mono', monospace;">Mission Alert: ${missionStatus}</h2>
        <p style="font-size: 16px;">Agent ${userName},</p>
        <p style="font-size: 14px; line-height: 1.6;">Your journey to <strong>${destination}</strong> ${daysToTrip === 0 ? "commences <strong>TODAY</strong>!" : `is scheduled to commence on <strong>${startDate}</strong>. That's ${daysToTrip === 1 ? 'tomorrow' : `just ${daysToTrip} days away`}!`}</p>
        
        ${hotelHtml}
        
        <p style="font-size: 14px; line-height: 1.6;">${daysToTrip === 0 ? "Commencing final mission sweep. Ensure all gear is synchronized." : "Prepare your gear and double-check your itinerary. Safe travels!"}</p>
        
        <hr style="border: 0; border-top: 1px solid #333; margin: 20px 0;">
        <p style="text-align: center; font-size: 10px; color: #555; text-transform: uppercase;">TRAVEL.PLANNER // DEPARTURE PROTOCOL</p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

exports.sendItineraryEmail = async (email, userName, aiTrip) => {
  const { destination, totalDays, suggestedAccommodation, itinerary } = aiTrip;

  const itineraryHtml = itinerary.map(item => `
    <div style="border-bottom: 1px solid #333; padding: 10px 0;">
      <h4 style="color: #b8d8ff; margin: 0;">Day ${item.day}: ${item.place}</h4>
      <p style="font-size: 12px; color: #ccc; margin: 5px 0;">${item.startTime} - ${item.endTime} | ${item.category}</p>
      <p style="font-size: 13px; line-height: 1.4;">${item.localTip || ''}</p>
    </div>
  `).join('');

  const hotelHtml = suggestedAccommodation ? `
    <div style="background-color: #2a2a2a; padding: 15px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #b8d8ff;">
      <h3 style="color: #b8d8ff; margin-top: 0;">Suggested Base of Operations</h3>
      <p><strong>Hotel:</strong> ${suggestedAccommodation.name}</p>
      <p><strong>Type:</strong> ${suggestedAccommodation.accommodationType}</p>
      <p>${suggestedAccommodation.description}</p>
    </div>
  ` : '';

  const mailOptions = {
    from: `"AI Trip Planner" <${process.env.SMPT_USER}>`,
    to: email,
    subject: `Success: Your Mission Itinerary for ${destination} is Ready`,
    html: `
      <div style="font-family: inherit; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #333; background-color: #1a1a1a; color: #eee; border-radius: 12px;">
        <h2 style="color: #b8d8ff; text-align: center; text-transform: uppercase;">Mission Objective: ${destination}</h2>
        <p style="font-size: 16px;">Agent ${userName},</p>
        <p style="font-size: 14px; line-height: 1.6;">Our tactical intelligence system has finalized your ${totalDays}-day trajectory for <strong>${destination}</strong>. Your full briefing is below.</p>
        
        ${hotelHtml}
        
        <h3 style="border-bottom: 2px solid #b8d8ff; padding-bottom: 5px;">Tactical Itinerary</h3>
        ${itineraryHtml}
        
        <p style="font-size: 14px; line-height: 1.6; margin-top: 20px;">Review this briefing thoroughly before departure. Good luck. </p>
        
        <hr style="border: 0; border-top: 1px solid #333; margin: 20px 0;">
        <p style="text-align: center; font-size: 10px; color: #555; text-transform: uppercase;">TRAVEL.PLANNER // INTELLIGENCE DISPATCH</p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};
