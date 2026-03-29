// PaymentButton.jsx
import axios from "axios";

const PaymentButton = () => {

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {

    const loaded = await loadRazorpay();
    if (!loaded) {
      alert("Razorpay SDK failed to load");
      return;
    }

    // Create order
    const { data: order } = await axios.post(
      "http://localhost:5000/api/payment/create-order",
      { amount: 500 }
    );

    const options = {
      key: import.meta.env.VITE_KEY_ID,
      amount: order.amount,
      currency: "INR",
      order_id: order.id,

      handler: async function (response) {
        const verify = await axios.post(
          "http://localhost:5000/api/payment/verify",
          response
        );

        if (verify.data.success) {
          alert("Payment Successful ✅");
        } else {
          alert("Verification Failed ❌");
        }
      }
    };

    const paymentObject = new window.Razorpay(options);

    paymentObject.open();

    paymentObject.on("payment.failed", function () {
      alert("Payment Failed ❌");
    });
  };

  return <button onClick={handlePayment}>Pay ₹500</button>;
};

export default PaymentButton;