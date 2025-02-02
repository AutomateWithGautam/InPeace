import axios from "axios";

// This is used to create a Cashfree Payment Session for one-time payments.
export const createCheckout = async ({
  priceId,
  successUrl,
  cancelUrl,
  user,
}) => {
  try {
    // Fetch the plan details from your config or database
    const plan = {
      priceId: priceId,
      price: 1000, // Replace with the actual price in paise (1000 paise = ₹10)
      name: "Example Plan", // Replace with the actual plan name
    };

    // Create a payment order with Cashfree
    const cashfreeResponse = await axios.post(
      "https://api.cashfree.com/pg/orders",
      {
        order_id: `order_${Date.now()}`, // Unique order ID
        order_amount: plan.price, // Amount in paise (1 INR = 100 paise)
        order_currency: "INR",
        order_note: plan.name,
        customer_details: {
          customer_id: user?._id?.toString(), // Use user ID or email as customer ID
          customer_email: user?.email,
          customer_phone: user?.phone || "9999999999", // Default phone number if not provided
        },
        order_meta: {
          return_url: successUrl,
          notify_url: "https://your-webhook-url.com/api/cashfree/webhook", // Webhook URL for Cashfree to notify you of payment status
        },
      },
      {
        headers: {
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "x-api-version": "2022-01-01",
        },
      }
    );

    return cashfreeResponse.data.payment_link;
  } catch (e) {
    console.error("Error creating Cashfree checkout:", e);
    return null;
  }
};

// This is used to create Customer Portal sessions, so users can manage their subscriptions (payment methods, cancel, etc..)
// Note: Cashfree does not have a direct equivalent to Stripe's Customer Portal. You may need to implement this functionality manually.
export const createCustomerPortal = async ({ customerId, returnUrl }) => {
  try {
    // Implement your custom logic for managing customer subscriptions
    console.warn("Cashfree does not support a direct Customer Portal. Implement custom logic if needed.");
    return returnUrl; // Redirect to a custom page for managing subscriptions
  } catch (e) {
    console.error(e);
    return null;
  }
};

// This is used to get the user checkout session and populate the data so we get the planId the user subscribed to
export const findCheckoutSession = async (orderId) => {
  try {
    const cashfreeResponse = await axios.get(
      `https://api.cashfree.com/pg/orders/${orderId}`,
      {
        headers: {
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "x-api-version": "2022-01-01",
        },
      }
    );

    return cashfreeResponse.data;
  } catch (e) {
    console.error("Error fetching Cashfree order:", e);
    return null;
  }
};