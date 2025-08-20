import Subscriber from '../models/Subscriber.js';

export async function subscribe(req, res) {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  const exists = await Subscriber.findOne({ email });
  if (exists) return res.json({ message: 'Already subscribed' });
  await Subscriber.create({ email });
  res.json({ message: 'Subscribed' });
}

