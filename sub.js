import { createClient } from '@vercel/kv';

export default async function handler(req, res) {
  const { u: userId } = req.query;
  if (!userId) return res.status(400).send("Error: u parameter missing");

  const kv = createClient({
    url: process.env.KV_REST_API_URL,
    token: process.env.KV_REST_API_TOKEN,
  });

  const [userDataString, serverList] = await Promise.all([
    kv.get(userId),
    kv.get("SERVER_LIST")
  ]);

  if (!userDataString) return res.status(403).send("User မတွေ့ပါ။");

  const userData = typeof userDataString === 'string' ? JSON.parse(userDataString) : userDataString;
  const expireTimestamp = Math.floor(new Date(userData.expire).getTime() / 1000);

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Subscription-Userinfo', `upload=0; download=0; total=${userData.gb_limit * 1024 * 1024 * 1024}; expire=${expireTimestamp}`);
  res.setHeader('Profile-Title', `Satellar VPN | User: ${userId}`);

  return res.send(serverList);
}