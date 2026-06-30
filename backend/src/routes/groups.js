const router = require('express').Router();
const Group = require('../models/Group');
const { authenticate } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

router.use(authenticate);

router.post('/', async (req, res) => {
  const group = await Group.create({
    ...req.body,
    creator: req.user._id,
    members: [{ user: req.user._id, role: 'admin' }],
    inviteCode: uuidv4().slice(0, 8).toUpperCase(),
  });
  res.status(201).json({ group });
});

router.get('/', async (req, res) => {
  const groups = await Group.find({ 'members.user': req.user._id })
    .populate('creator', 'name avatar')
    .populate('members.user', 'name avatar');
  res.json({ groups });
});

router.get('/:id', async (req, res) => {
  const group = await Group.findOne({ _id: req.params.id, 'members.user': req.user._id })
    .populate('creator', 'name avatar email')
    .populate('members.user', 'name avatar email')
    .populate('trips', 'title destination status startDate');

  if (!group) return res.status(404).json({ error: 'Group not found.' });
  res.json({ group });
});

router.post('/join/:code', async (req, res) => {
  const group = await Group.findOne({ inviteCode: req.params.code.toUpperCase() });
  if (!group) return res.status(404).json({ error: 'Invalid invite code.' });

  const isMember = group.members.some(m => m.user.toString() === req.user._id.toString());
  if (isMember) return res.status(409).json({ error: 'You are already a member.' });

  group.members.push({ user: req.user._id, role: 'member' });
  await group.save();
  res.json({ message: 'Joined group!', group });
});

router.post('/:id/refresh-invite', async (req, res) => {
  const group = await Group.findOneAndUpdate(
    { _id: req.params.id, creator: req.user._id },
    { inviteCode: uuidv4().slice(0, 8).toUpperCase() },
    { new: true }
  );
  if (!group) return res.status(404).json({ error: 'Group not found.' });
  res.json({ inviteCode: group.inviteCode });
});

router.delete('/:id/leave', async (req, res) => {
  const group = await Group.findOneAndUpdate(
    { _id: req.params.id },
    { $pull: { members: { user: req.user._id } } },
    { new: true }
  );
  if (!group) return res.status(404).json({ error: 'Group not found.' });
  res.json({ message: 'Left group successfully.' });
});

module.exports = router;
