import crypto from "crypto";

export default function handler(req, res) {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!privateKey) {
    return res.status(500).json({ error: "Missing IMAGEKIT_PRIVATE_KEY on server" });
  }

  const token = req.query.token || crypto.randomUUID();
  const expire = req.query.expire || Math.floor(Date.now() / 1000) + 60 * 10; // 10 minutes
  const signature = crypto
    .createHmac("sha1", privateKey)
    .update(token + expire)
    .digest("hex");

  res.status(200).json({ token, expire, signature });
}
