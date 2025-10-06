const express = require('express');
const router = express.Router();
const {
  adminLogin,
  retailerSignup,
  retailerLogin,
  customerSignup,
  customerSendOtp,
  customerVerifyOtp,
} = require('../../controllers/auth.controller');

router.post('/admin/login', adminLogin);
router.post('/retailer/signup', retailerSignup);
router.post('/retailer/login', retailerLogin);
router.post('/customer/signup', customerSignup);
router.post('/customer/login-otp/send', customerSendOtp);
router.post('/customer/login-otp/verify', customerVerifyOtp);

module.exports = router;
