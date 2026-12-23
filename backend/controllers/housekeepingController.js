const HousekeepingTask = require('../models/HousekeepingTask');
const Room = require('../models/Room');
const Notification = require('../models/Notification');

// @desc    Get housekeeping tasks
// @route   GET /api/housekeeping/tasks
// @access  Private (ADMIN, MANAGER, RECEPTIONIST, HOUSEKEEPING)
const getTasks = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const tasks = await HousekeepingTask.find(query)
      .populate('room', 'roomNumber category floor status')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
};

// @desc    Create housekeeping task
// @route   POST /api/housekeeping/tasks
// @access  Private (ADMIN, MANAGER, RECEPTIONIST)
const createTask = async (req, res, next) => {
  try {
    const { roomId, assignedTo, taskType, priority, notes } = req.body;
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const task = await HousekeepingTask.create({
      room: room._id,
      assignedTo: assignedTo || null,
      taskType: taskType || 'Daily Service',
      priority: priority || 'Medium',
      notes: notes || ''
    });

    const populated = await HousekeepingTask.findById(task._id)
      .populate('room', 'roomNumber category floor status')
      .populate('assignedTo', 'name email');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update housekeeping task status
// @route   PATCH /api/housekeeping/tasks/:id/status
// @access  Private (ADMIN, MANAGER, HOUSEKEEPING)
const updateTaskStatus = async (req, res, next) => {
  try {
    const { status, roomStatus } = req.body; // status: Pending | In Progress | Completed
    const task = await HousekeepingTask.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.status = status || task.status;
    if (status === 'Completed') {
      task.completedAt = new Date();
    }
    await task.save();

    const room = await Room.findById(task.room);
    if (room) {
      if (roomStatus && ['Available', 'Dirty', 'Under Maintenance'].includes(roomStatus)) {
        room.status = roomStatus;
      } else if (status === 'Completed') {
        room.status = 'Available';
      }
      await room.save();

      if (room.status === 'Available') {
        await Notification.create({
          recipientRole: 'RECEPTIONIST',
          title: 'Room Clean & Ready',
          message: `Room ${room.roomNumber} has been cleaned and is now Available.`,
          type: 'Housekeeping'
        });
      }
    }

    const populated = await HousekeepingTask.findById(task._id)
      .populate('room', 'roomNumber category floor status')
      .populate('assignedTo', 'name email');

    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTaskStatus
};
