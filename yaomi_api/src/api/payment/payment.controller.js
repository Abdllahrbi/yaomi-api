// src/api/payment/payment.controller.js
const paytabs = require('paytabs_pt2');

// Configure PayTabs
paytabs.setConfig({
  profile_id: process.env.PAYTABS_PROFILE_ID,
  server_key: process.env.PAYTABS_SERVER_KEY,
  region: process.env.PAYTABS_REGION || 'ARE', // SAU for Saudi, ARE for UAE, etc.
});

/**
 * @desc    Create a payment page for subscription
 * @route   POST /api/payment/create
 * @access  Private
 */
const createPayment = async (req, res) => {
  try {
    const { userId, email, name, amount, currency, plan } = req.body;

    // Validate required fields
    if (!email || !name || !amount) {
      return res.status(400).json({ 
        error: 'Missing required fields: email, name, amount' 
      });
    }

    // Generate unique cart ID
    const cartId = `YAOMI-${userId}-${Date.now()}`;
    const cartDescription = plan || 'Yaomi Premium Subscription';

    // Payment page configuration
    const paymentData = {
      tran_type: 'sale',
      tran_class: 'ecom',
      cart_id: cartId,
      cart_currency: currency || 'SAR',
      cart_amount: parseFloat(amount),
      cart_description: cartDescription,
      
      // Customer information
      customer_details: {
        name: name,
        email: email,
        phone: req.body.phone || '0500000000',
        street1: req.body.address || 'N/A',
        city: req.body.city || 'Riyadh',
        state: req.body.state || 'Riyadh',
        country: req.body.country || 'SA',
        zip: req.body.zip || '12345',
      },

      // Callback URLs
      callback: `${process.env.API_BASE_URL}/api/payment/callback`,
      return: `${process.env.FRONTEND_URL}/payment/success`,
    };

    // Create payment page
    const result = await paytabs.createPaymentPage(paymentData);

    if (result.redirect_url) {
      // Save transaction to database
      // TODO: Store in Supabase transactions table
      
      res.status(200).json({
        success: true,
        paymentUrl: result.redirect_url,
        transactionRef: result.tran_ref,
        cartId: cartId,
      });
    } else {
      throw new Error('Failed to create payment page');
    }
  } catch (error) {
    console.error('Payment creation error:', error);
    res.status(500).json({ 
      error: 'Failed to create payment',
      details: error.message,
    });
  }
};

/**
 * @desc    Handle payment callback from PayTabs
 * @route   POST /api/payment/callback
 * @access  Public
 */
const handleCallback = async (req, res) => {
  try {
    const paymentResult = req.body;

    console.log('Payment callback received:', paymentResult);

    // Verify payment signature (optional but recommended)
    // const isValid = paytabs.verifySignature(paymentResult, req.headers['signature']);
    
    const {
      tran_ref,
      cart_id,
      payment_result,
      transaction_time,
      customer_details,
    } = paymentResult;

    // Extract userId from cart_id
    const userId = cart_id.split('-')[1];

    if (payment_result.response_status === 'A' && payment_result.response_code === '100') {
      // Payment successful
      console.log(`✅ Payment successful for user ${userId}`);

      // TODO: Update user subscription in database
      // const supabase = require('../../config/supabaseClient');
      // await supabase.from('subscriptions').insert({
      //   user_id: userId,
      //   transaction_ref: tran_ref,
      //   amount: paymentResult.cart_amount,
      //   currency: paymentResult.cart_currency,
      //   status: 'active',
      //   started_at: new Date(),
      //   expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      // });

      res.status(200).json({ 
        success: true,
        message: 'Payment processed successfully',
      });
    } else {
      // Payment failed
      console.log(`❌ Payment failed for user ${userId}`);
      
      res.status(200).json({ 
        success: false,
        message: 'Payment failed',
      });
    }
  } catch (error) {
    console.error('Callback processing error:', error);
    res.status(500).json({ 
      error: 'Failed to process callback',
    });
  }
};

/**
 * @desc    Verify transaction status
 * @route   GET /api/payment/verify/:tranRef
 * @access  Private
 */
const verifyTransaction = async (req, res) => {
  try {
    const { tranRef } = req.params;

    const result = await paytabs.queryTransaction({
      tran_ref: tranRef,
    });

    res.status(200).json({
      success: true,
      transaction: result,
    });
  } catch (error) {
    console.error('Transaction verification error:', error);
    res.status(500).json({ 
      error: 'Failed to verify transaction',
      details: error.message,
    });
  }
};

/**
 * @desc    Process refund
 * @route   POST /api/payment/refund
 * @access  Private (Admin only)
 */
const processRefund = async (req, res) => {
  try {
    const { tranRef, amount, reason } = req.body;

    const result = await paytabs.refundTransaction({
      tran_ref: tranRef,
      cart_amount: amount,
      cart_description: reason || 'Refund request',
    });

    res.status(200).json({
      success: true,
      refund: result,
    });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({ 
      error: 'Failed to process refund',
      details: error.message,
    });
  }
};

module.exports = {
  createPayment,
  handleCallback,
  verifyTransaction,
  processRefund,
};
