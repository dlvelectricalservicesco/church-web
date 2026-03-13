/**
 * CHURCH WEBSITE DATA SOURCE
 * This file contains all the content for the Grace Community Church website.
 * Changes here will be reflected on the homepage.
 */

const churchData = {
    // --- General Information ---
    churchName: "Grace Community Church",
    welcomeMessage: "Welcome to",
    heroTitle: "Grace Community Church",
    heroSubtitle: "A Place of Faith, Worship, and Community",
    heroImage: "hero-bg.png",

    // --- About Section ---
    aboutStory: "Grace Community Church was founded in 1985 with a small group of believers who shared a vision of building a Christ-centered community. Over the years, our church has grown from humble beginnings into a vibrant congregation of faithful men, women, and families. Through decades of worship, service, and outreach, we continue to be a beacon of hope and love in our community.",
    mission: "To share the love of Jesus Christ through worship, discipleship, fellowship, and service — transforming lives and building a strong community of believers who reflect God's grace in everything we do.",
    vision: "To be a church that reaches every generation with the Gospel, nurtures spiritual growth, and sends out servant-leaders who make a lasting impact in the world for the glory of God.",

    // --- Announcements ---
    announcements: [
        {
            id: 1,
            title: "Community Outreach Program",
            text: "Join us this Saturday for our monthly community outreach. We'll be distributing care packages and providing free meals to families in need.",
            date: "March 15, 2026",
            badge: "New",
            badgeClass: "", // Default badge class
            icon: "fas fa-hand-holding-heart"
        },
        {
            id: 2,
            title: "Worship Night",
            text: "A special evening of praise and worship. Bring your family and friends for a night of powerful worship and fellowship together.",
            date: "March 21, 2026",
            badge: "Upcoming",
            badgeClass: "accent",
            icon: "fas fa-music"
        },
        {
            id: 3,
            title: "Bible Study — New Series",
            text: "Our mid-week Bible study starts a new series on the Book of Psalms. Everyone is welcome to join and grow in faith together.",
            date: "Every Wednesday",
            badge: "Reminder",
            badgeClass: "info",
            icon: "fas fa-book-bible"
        },
        {
            id: 4,
            title: "Volunteer Sign-Up Open",
            text: "We're looking for volunteers for our children's ministry, worship team, and hospitality committee. Sign up at the welcome desk after service.",
            date: "Ongoing",
            badge: "",
            badgeClass: "",
            icon: "fas fa-users"
        }
    ],

    // --- Service Schedule ---
    schedule: [
        {
            day: "Sunday",
            icon: "fas fa-sun",
            items: [
                { time: "8:00 AM", title: "Morning Worship", desc: "Start your week with worship and the Word" },
                { time: "10:30 AM", title: "Second Service", desc: "Contemporary worship experience for all ages" },
                { time: "5:00 PM", title: "Evening Service", desc: "Intimate worship and deeper Bible study" }
            ]
        },
        {
            day: "Wednesday",
            icon: "fas fa-hands-praying",
            items: [
                { time: "7:00 PM", title: "Prayer Meeting", desc: "Gather for corporate prayer and intercession" },
                { time: "7:00 PM", title: "Bible Study", desc: "Dive deeper into God's Word together" }
            ]
        },
        {
            day: "Friday",
            icon: "fas fa-people-group",
            items: [
                { time: "6:30 PM", title: "Youth Fellowship", desc: "Fun, faith, and friendship for young people" }
            ]
        }
    ],

    // --- Upcoming Events ---
    events: [
        {
            id: 1,
            month: "MAR",
            day: "22",
            title: "Youth Fellowship Night",
            desc: "An evening of games, worship, and fellowship for teens and young adults. Bring a friend!",
            time: "6:30 PM – 9:00 PM",
            location: "Fellowship Hall"
        },
        {
            id: 2,
            month: "MAR",
            day: "28",
            title: "Bible Study Marathon",
            desc: "A full day dedicated to studying the Word of God. Meals and refreshments will be provided.",
            time: "9:00 AM – 4:00 PM",
            location: "Main Sanctuary"
        },
        {
            id: 3,
            month: "APR",
            day: "05",
            title: "Community Outreach Day",
            desc: "Serve our local community through various outreach activities. All volunteers are welcome to join.",
            time: "7:00 AM – 2:00 PM",
            location: "Church Grounds"
        },
        {
            id: 4,
            month: "APR",
            day: "12",
            title: "Easter Sunday Celebration",
            desc: "Celebrate the resurrection of our Lord with special worship, performances, and a community lunch.",
            time: "7:00 AM – 1:00 PM",
            location: "Main Sanctuary & Grounds"
        }
    ],

    // --- Leaders ---
    leaders: [
        { name: "Pastor John Santos", role: "Senior Pastor", icon: "male-avatar.png" },
        { name: "Pastor Maria Cruz", role: "Associate Pastor", icon: "female-avatar.png" },
        { name: "Bro. David Reyes", role: "Worship Leader", icon: "male-avatar.png" },
        { name: "Sis. Ruth Mendoza", role: "Youth Ministry Head", icon: "female-avatar.png" }
    ],

    // --- Contact Information ---
    contact: {
        address: "123 Faith Avenue, Barangay Pag-asa, Quezon City, Metro Manila 1105",
        phone: "(02) 8123-4567 / +63 917 123 4567",
        email: "info@gracecommunitychurch.ph",
        officeHours: "Monday – Friday: 9:00 AM – 5:00 PM, Saturday: 9:00 AM – 12:00 PM",
        mapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3860.5!2d121.0!3d14.65!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTTCsDM5JzAwLjAiTiAxMjHCsDAwJzAwLjAiRQ!5e0!3m2!1sen!2sph!4v1600000000000"
    },

    // --- Social Media ---
    socials: {
        facebook: "#",
        youtube: "#",
        instagram: "#"
    }
};

// Make it available globally
if (typeof window !== 'undefined') {
    window.churchData = churchData;
}
