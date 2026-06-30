const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const Chat = require('../models/Chat');

router.use(authenticate);

// Get all chats for the current user
router.get('/', async (req, res) => {
  const chats = await Chat.find({ user: req.user.id })
    .select('-messages')
    .sort({ updatedAt: -1 })
    .limit(50);
  res.json({ chats });
});

// Create a new chat session
router.post('/', async (req, res) => {
  const { tripId, title, context } = req.body;
  const chat = await Chat.create({
    user: req.user.id,
    trip: tripId || undefined,
    title: title || 'New Conversation',
    context: context || {},
  });
  res.status(201).json({ chat });
});

// Get a single chat with messages
router.get('/:id', async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user.id });
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  res.json({ chat });
});

// Add a message to an existing chat
router.post('/:id/messages', async (req, res) => {
  const { role, content, attachments } = req.body;
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user.id });
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  chat.messages.push({ role, content, attachments });
  await chat.save();
  res.status(201).json({ message: chat.messages[chat.messages.length - 1] });
});

// Delete a chat
router.delete('/:id', async (req, res) => {
  const chat = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  res.json({ message: 'Chat deleted' });
});

module.exports = router;
