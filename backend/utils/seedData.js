const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Room = require('../models/Room');
const Customer = require('../models/Customer');
const Booking = require('../models/Booking');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const HousekeepingTask = require('../models/HousekeepingTask');
const HotelSetting = require('../models/HotelSetting');
const Notification = require('../models/Notification');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany(),
      Room.deleteMany(),
      Customer.deleteMany(),
      Booking.deleteMany(),
      Invoice.deleteMany(),
      Payment.deleteMany(),
      HousekeepingTask.deleteMany(),
      HotelSetting.deleteMany(),
      Notification.deleteMany()
    ]);

    await HotelSetting.create({
      hotelName: 'Barveen Rooms and Hotels',
      tagline: 'Timeless Luxury & Unmatched Hospitality',
      address: '100 Royal Boulevard, Downtown District',
      phone: '+1 (555) 234-5678',
      email: 'concierge@grandaurelia.com',
      taxRate: 12,
      currency: 'USD',
      checkInTime: '14:00',
      checkOutTime: '11:00'
    });

    // Create 5 Role Accounts
    const users = await User.create([
      {
        name: 'Alexander Sterling',
        email: 'admin@hotel.com',
        password: 'password123',
        role: 'ADMIN',
        phone: '+1-555-0101'
      },
      {
        name: 'Victoria Vance',
        email: 'manager@hotel.com',
        password: 'password123',
        role: 'MANAGER',
        phone: '+1-555-0102'
      },
      {
        name: 'Clara Bennett',
        email: 'reception@hotel.com',
        password: 'password123',
        role: 'RECEPTIONIST',
        phone: '+1-555-0103'
      },
      {
        name: 'Marcus Reed',
        email: 'housekeeping@hotel.com',
        password: 'password123',
        role: 'HOUSEKEEPING',
        phone: '+1-555-0104'
      },
      {
        name: 'Sophia Laurent',
        email: 'customer@hotel.com',
        password: 'password123',
        role: 'CUSTOMER',
        phone: '+1-555-0105'
      }
    ]);

    const customerUser = users[4];
    const receptionistUser = users[2];
    const housekeepingUser = users[3];

    // Create Customers
    const customers = await Customer.create([
      {
        user: customerUser._id,
        name: 'Sophia Laurent',
        email: 'customer@hotel.com',
        phone: '+1-555-0105',
        address: '450 Park Avenue, New York, NY',
        idDocumentType: 'Passport',
        idDocumentNumber: 'P98765432'
      },
      {
        name: 'James Thornton',
        email: 'james.thornton@example.com',
        phone: '+1-555-0201',
        address: '78 Beacon Street, Boston, MA',
        idDocumentType: 'Driving License',
        idDocumentNumber: 'DL-445566'
      },
      {
        name: 'Elena Rostova',
        email: 'elena.r@example.com',
        phone: '+1-555-0202',
        address: '1200 Wilshire Blvd, Los Angeles, CA',
        idDocumentType: 'Passport',
        idDocumentNumber: 'P11223344'
      }
    ]);

    // Create Rooms
    const rooms = await Room.create([
      {
        roomNumber: '101',
        category: 'Standard',
        capacity: 2,
        pricePerNight: 150,
        description: 'Cozy and refined Standard Room with city views, plush queen bedding, and modern workspace.',
        images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80'],
        facilities: ['Free Wi-Fi', 'Smart TV', 'Air Conditioning', 'Coffee Maker', 'Work Desk'],
        floor: 1,
        status: 'Available'
      },
      {
        roomNumber: '102',
        category: 'Standard',
        capacity: 2,
        pricePerNight: 150,
        description: 'Elegant Standard Room featuring warm ambient lighting and marble-accented bathroom.',
        images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80'],
        facilities: ['Free Wi-Fi', 'Smart TV', 'Air Conditioning', 'Mini Fridge'],
        floor: 1,
        status: 'Occupied'
      },
      {
        roomNumber: '201',
        category: 'Deluxe',
        capacity: 3,
        pricePerNight: 240,
        description: 'Spacious Deluxe Room with king-size bed, private balcony, and panoramic skyline views.',
        images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'],
        facilities: ['Free Wi-Fi', 'King Bed', 'Balcony', 'Mini Bar', 'Rain Shower', 'Room Service'],
        floor: 2,
        status: 'Available'
      },
      {
        roomNumber: '202',
        category: 'Deluxe',
        capacity: 3,
        pricePerNight: 240,
        description: 'Sophisticated Deluxe Room designed for both leisure and business travelers.',
        images: ['https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80'],
        facilities: ['Free Wi-Fi', 'King Bed', 'Lounge Chair', 'Mini Bar', 'Safe'],
        floor: 2,
        status: 'Reserved'
      },
      {
        roomNumber: '301',
        category: 'Suite',
        capacity: 4,
        pricePerNight: 420,
        description: 'Executive Suite with separate living area, dining nook, and luxury soaking tub.',
        images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80'],
        facilities: ['Free Wi-Fi', 'Separate Living Room', 'Soaking Tub', 'Espresso Machine', 'Butler Service'],
        floor: 3,
        status: 'Available'
      },
      {
        roomNumber: '302',
        category: 'Suite',
        capacity: 4,
        pricePerNight: 420,
        description: 'Corner Suite offering sweeping views, bespoke furnishings, and executive lounge access.',
        images: ['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80'],
        facilities: ['Free Wi-Fi', 'Executive Lounge', 'King Bed', 'Dining Area', 'Smart Controls'],
        floor: 3,
        status: 'Dirty'
      },
      {
        roomNumber: '401',
        category: 'Premium',
        capacity: 4,
        pricePerNight: 650,
        description: 'Presidential-grade Premium Penthouse with private terrace, grand piano, and 24/7 concierge.',
        images: ['https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80'],
        facilities: ['Private Terrace', 'Jacuzzi', '24/7 Concierge', 'Complimentary Chauffeur', 'Bar'],
        floor: 4,
        status: 'Available'
      },
      {
        roomNumber: '402',
        category: 'Premium',
        capacity: 2,
        pricePerNight: 580,
        description: 'Royal Honeymoon Premium Suite with champagne bar and skyline terrace.',
        images: ['https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=800&q=80'],
        facilities: ['Skyline Terrace', 'Jacuzzi', 'Champagne Bar', 'King Bed', 'Spa Access'],
        floor: 4,
        status: 'Under Maintenance'
      }
    ]);

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 2);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 5);
    const nextWeekEnd = new Date(today);
    nextWeekEnd.setDate(today.getDate() + 8);

    // Create Bookings
    const bookings = await Booking.create([
      {
        customer: customers[0]._id,
        room: rooms[3]._id, // 202 Reserved
        roomCategory: 'Deluxe',
        checkInDate: nextWeek,
        checkOutDate: nextWeekEnd,
        guests: 2,
        totalAmount: 720,
        status: 'Confirmed',
        specialRequests: 'High floor preferred, late check-in.',
        createdBy: customerUser._id
      },
      {
        customer: customers[1]._id,
        room: rooms[1]._id, // 102 Occupied
        roomCategory: 'Standard',
        checkInDate: today,
        checkOutDate: tomorrow,
        guests: 1,
        totalAmount: 300,
        status: 'Checked In',
        specialRequests: 'Extra pillows.',
        createdBy: receptionistUser._id
      }
    ]);

    // Create Invoice & Payment for Checked In booking
    const invoice = await Invoice.create({
      booking: bookings[1]._id,
      customer: customers[1]._id,
      nights: 2,
      roomCharges: 300,
      taxAmount: 36,
      discountAmount: 0,
      additionalCharges: 0,
      totalAmount: 336,
      paidAmount: 336,
      status: 'Paid'
    });

    await Payment.create({
      invoice: invoice._id,
      booking: bookings[1]._id,
      customer: customers[1]._id,
      amount: 336,
      method: 'Card',
      status: 'Paid',
      recordedBy: receptionistUser._id,
      notes: 'Paid at check-in desk'
    });

    // Create Housekeeping Task for Dirty room 302
    await HousekeepingTask.create({
      room: rooms[5]._id,
      assignedTo: housekeepingUser._id,
      taskType: 'Checkout Cleaning',
      status: 'Pending',
      priority: 'High',
      notes: 'Full suite sanitization required.'
    });

    console.log('Seed data inserted successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
