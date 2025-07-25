// src/components/PaymentPage.js
import React from 'react';
import axios from 'axios';
import { useEffect } from "react";


const PaymentPage = () => {
    useEffect(() => {
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.async = true;
  document.body.appendChild(script);
}, []);
  const payNow = async () => {
    try {
      const amount = 500; // in INR

      // 1. Create Razorpay order on backend
      const url = "https://24.101.103.87:8082";
      const jwtToken = localStorage.getItem('authToken');
      const orderResponse = await axios.post(url+'/api/payments/create', null, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        params: {
          amount: amount,
          currency: 'INR',
          userId: 3
        //   receipt: `TXN-${Date.now()}`
        }
      });

      const { orderId, razorpayKey } = orderResponse.data;
    
      // 2. Load Razorpay checkout
      const options = {
        key: razorpayKey,
        // amount: order.amount,
        // currency: order.currency,
        name: 'SiliconMount',
        description: 'Test Transaction',
        //order_id: order.id,
        handler: async function (response) {
          // 3. Send payment verification to backend
          const verificationData = {
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature
          };

          const verify = await axios.post(url+'/api/payments/verify', verificationData,{ 
            headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${jwtToken}`
            }});
          if (verify.data === true) {
            alert("✅ Payment Successful!");
          } else {
            alert("❌ Payment verification failed.");
          }
        },
        prefill: {
          name: "Yogesh",
          email: "yogeshbshinde160@gmail.com",
          contact: "7276251710"
        },
        theme: {
          color: "#3399cc"
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error(err);
      alert("Error occurred. Please try again.");
    }
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h2>Razorpay Payment</h2>
      <button onClick={payNow} style={{ padding: '10px 20px', fontSize: '16px' }}>
        Pay ₹500
      </button>
    </div>
  );
};

export default PaymentPage;
