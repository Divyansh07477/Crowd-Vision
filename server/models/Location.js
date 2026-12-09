const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
 createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
      
type: {
    type: String,
    enum: [
        // Education
        "School",
        "College",
         "Mall",
          "Station",
           "Event",
        "University",
        "Coaching Institute",
        "Library",

        // Transport
        "Airport",
        "Railway Station",
        "Metro Station",
        "Bus Stand",
        "Bus Terminal",
        "Taxi Stand",
        "Parking Area",
        "Port",
        "Ferry Terminal",

        // Shopping & Business
        "Shopping Mall",
        "Market",
        "Supermarket",
        "Shopping Complex",
        "Office",
        "Corporate Building",
        "Business Center",
        "Factory",
        "Warehouse",

        // Healthcare
        "Hospital",
        "Clinic",
        "Medical Center",
        "Pharmacy",

        // Entertainment
        "Cinema",
        "Stadium",
        "Sports Complex",
        "Amusement Park",
        "Theme Park",
        "Zoo",
        "Museum",
        "Convention Center",
        "Exhibition Center",

        // Public Places
        "Park",
        "Garden",
        "Beach",
        "Tourist Attraction",
        "Monument",
        "Public Square",
        "Community Center",
        "Government Building",
        "Police Station",
        "Religious Place",

        // Hospitality
        "Hotel",
        "Restaurant",
        "Food Court",
        "Resort",
        "Convention Hall",

        // Events
        "Event Venue",
        "Concert Venue",
        "Festival Ground",

        // Other
        "Other"
    ],
    required: true
},


        address: {
            type: String,
            required: true
        },

       capacity: {
    type: Number,
    required: true,
    min: 1,
    max: 500,
    validate: {
        validator: Number.isInteger,
        message: "Capacity must be a whole number"
    }
},

        isActive: {
            type: Boolean,
            default: true
        }
    },



    
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Location", locationSchema);