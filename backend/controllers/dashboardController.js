const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Customer = require('../models/Customer');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const getStats = async (req, res, next) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);

    const [
      totalRooms,
      availableRooms,
      occupiedRooms,
      reservedRooms,
      dirtyRooms,
      totalCustomers,
      totalBookings,
      todayCheckIns,
      todayCheckOuts,
      monthlyPaymentsAgg,
      pendingInvoicesAgg,
      recentBookings,
      recentPayments
    ] = await Promise.all([
      Room.countDocuments(),
      Room.countDocuments({ status: 'Available' }),
      Room.countDocuments({ status: 'Occupied' }),
      Room.countDocuments({ status: 'Reserved' }),
      Room.countDocuments({ status: 'Dirty' }),
      Customer.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({
        checkInDate: { $gte: todayStart, $lte: todayEnd },
        status: { $in: ['Confirmed', 'Checked In'] }
      }),
      Booking.countDocuments({
        checkOutDate: { $gte: todayStart, $lte: todayEnd },
        status: { $in: ['Checked In', 'Checked Out'] }
      }),
      Payment.aggregate([
        { $match: { paidAt: { $gte: monthStart } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Invoice.aggregate([
        { $match: { status: { $in: ['Pending', 'Partially Paid'] } } },
        {
          $group: {
            _id: null,
            totalPending: { $sum: { $subtract: ['$totalAmount', '$paidAmount'] } }
          }
        }
      ]),
      Booking.find()
        .populate('customer', 'name email')
        .populate('room', 'roomNumber category')
        .sort({ createdAt: -1 })
        .limit(5),
      Payment.find()
        .populate('customer', 'name')
        .populate('invoice', 'invoiceNumber')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    const monthlyRevenue = monthlyPaymentsAgg[0]?.total || 0;
    const pendingPayments = pendingInvoicesAgg[0]?.totalPending || 0;
    const occupancyPercentage =
      totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    res.json({
      success: true,
      data: {
        totalRooms,
        availableRooms,
        occupiedRooms,
        reservedRooms,
        dirtyRooms,
        totalCustomers,
        totalBookings,
        todayCheckIns,
        todayCheckOuts,
        monthlyRevenue,
        pendingPayments,
        occupancyPercentage,
        recentBookings,
        recentPayments
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly revenue & booking trends
// @route   GET /api/dashboard/revenue
// @access  Private (ADMIN, MANAGER)
const getRevenueAnalytics = async (req, res, next) => {
  try {
    const revenueByMonth = await Payment.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$paidAt' },
            month: { $month: '$paidAt' }
          },
          revenue: { $sum: '$amount' },
          transactions: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    const bookingsByMonth = await Booking.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const formattedRevenue = revenueByMonth.map((item) => ({
      name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      revenue: item.revenue,
      transactions: item.transactions
    }));

    const formattedBookings = bookingsByMonth.map((item) => ({
      name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      bookings: item.bookings
    }));

    res.json({
      success: true,
      data: {
        revenueTrend: formattedRevenue,
        bookingTrend: formattedBookings
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get occupancy & category distribution
// @route   GET /api/dashboard/occupancy
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const getOccupancyAnalytics = async (req, res, next) => {
  try {
    const categoryDistribution = await Room.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          occupied: {
            $sum: { $cond: [{ $eq: ['$status', 'Occupied'] }, 1, 0] }
          },
          available: {
            $sum: { $cond: [{ $eq: ['$status', 'Available'] }, 1, 0] }
          }
        }
      }
    ]);

    const bookingStatusBreakdown = await Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        categoryDistribution: categoryDistribution.map((c) => ({
          name: c._id,
          total: c.count,
          occupied: c.occupied,
          available: c.available
        })),
        bookingStatusBreakdown: bookingStatusBreakdown.map((b) => ({
          name: b._id,
          value: b.count
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  getRevenueAnalytics,
  getOccupancyAnalytics
};
