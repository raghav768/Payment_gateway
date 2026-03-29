const Razorpay = require("razorpay");
const crypto = require("crypto");

const instance = new Razorpay({
  key_id: process.env.Raz_key,
  key_secret: process.env.Raz_secret,
});

exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    // ✅ Validation
    if (!amount) {
      return res.status(400).json({ error: "Amount is required" });
    }

    console.log("Incoming amount:", amount);

    const order = await instance.orders.create({
      amount: amount * 100, // paise
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    });

    console.log("Created order:", order);

    res.json(order);

  } catch (err) {
    console.error("ORDER ERROR:", err);
    res.status(500).json({ error: "Order failed" });
  }
};

exports.verifyPayment = (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const generated = crypto
      .createHmac("sha256", process.env.Raz_secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generated === razorpay_signature) {
      return res.json({ success: true });
    }

    res.status(400).json({ success: false });
  } catch (err) {
    res.status(500).send("Verification error");
  }
};