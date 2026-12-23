const HotelSetting = require('../models/HotelSetting');
const Notification = require('../models/Notification');

// @desc    Get hotel settings
// @route   GET /api/settings
// @access  Public
const getSettings = async (req, res, next) => {
  try {
    let settings = await HotelSetting.findOne();
    if (!settings) {
      settings = await HotelSetting.create({});
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

// @desc    Update hotel settings
// @route   PUT /api/settings
// @access  Private (ADMIN)
const updateSettings = async (req, res, next) => {
  try {
    let settings = await HotelSetting.findOne();
    if (!settings) {
      settings = await HotelSetting.create(req.body);
    } else {
      settings = await HotelSetting.findByIdAndUpdate(settings._id, req.body, {
        new: true,
        runValidators: true
      });
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get notifications for logged in user's role
// @route   GET /api/settings/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      $or: [
        { recipientRole: req.user.role },
        { recipientRole: 'ALL' },
        { recipientUser: req.user._id }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PATCH /api/settings/notifications/:id/read
// @access  Private
const markNotificationRead = async (req, res, next) => {
  try {
    const notif = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    res.json({ success: true, data: notif });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  updateSettings,
  getNotifications,
  markNotificationRead
};
