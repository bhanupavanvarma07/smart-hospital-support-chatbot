const Ticket = require('../models/Ticket');

/**
 * @desc    Create a new support ticket
 * @route   POST /api/tickets
 * @access  Private
 */
const createTicket = async (req, res) => {
  const { title, description, category, priority } = req.body;

  if (!title || !description || !category) {
    return res.status(400).json({ success: false, message: 'Title, description and category are required' });
  }

  try {
    const ticket = await Ticket.create({
      userId: req.user._id,
      title,
      description,
      category,
      priority: priority || 'Medium'
    });

    res.status(201).json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('🔴 Ticket Creation Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get user's own tickets or ALL tickets for admin
 * @route   GET /api/tickets
 * @access  Private
 */
const getTickets = async (req, res) => {
  try {
    let tickets;

    if (req.user.role === 'admin') {
      // Admins see all tickets, populated with user info
      tickets = await Ticket.find().populate('userId', 'name email').sort({ createdAt: -1 });
    } else {
      // Ordinary users see only their own
      tickets = await Ticket.find({ userId: req.user._id }).sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      data: tickets
    });
  } catch (error) {
    console.error('🔴 Tickets Fetch Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get specific ticket details
 * @route   GET /api/tickets/:id
 * @access  Private
 */
const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('userId', 'name email');

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    // Check authority: must be user's own ticket or user must be an admin
    if (ticket.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this ticket' });
    }

    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('🔴 Ticket Fetch Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update a support ticket (Priority, Status, Resolution)
 * @route   PUT /api/tickets/:id
 * @access  Private
 */
const updateTicket = async (req, res) => {
  const { status, priority, resolution } = req.body;

  try {
    let ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    // Verify ownership or admin rights
    const isOwner = ticket.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this ticket' });
    }

    // Admins can update status, resolution, and priority
    // Regular users can only update priority (if the ticket is still open/active)
    if (isAdmin) {
      if (status) ticket.status = status;
      if (resolution !== undefined) ticket.resolution = resolution;
      if (priority) ticket.priority = priority;
    } else {
      if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
        return res.status(400).json({ success: false, message: 'Cannot edit priority of resolved or closed tickets' });
      }
      if (priority) ticket.priority = priority;
    }

    await ticket.save();

    // Populate user if retrieved as admin
    if (isAdmin) {
      ticket = await Ticket.findById(ticket._id).populate('userId', 'name email');
    }

    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('🔴 Ticket Update Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete a ticket
 * @route   DELETE /api/tickets/:id
 * @access  Private
 */
const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    // Only allow admin or the owner to delete the ticket
    if (ticket.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this ticket' });
    }

    await ticket.deleteOne();

    res.json({
      success: true,
      message: 'Ticket deleted successfully'
    });
  } catch (error) {
    console.error('🔴 Ticket Delete Error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket
};
