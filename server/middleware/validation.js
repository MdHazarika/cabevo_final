const Joi = require('joi');

// User validation schemas
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('customer', 'driver').default('customer')
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(255),
  email: Joi.string().email(),
  phone: Joi.string().pattern(/^[0-9]{10}$/),
  profile_photo: Joi.string()
});

// Driver validation schemas
const driverRegisterSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
  password: Joi.string().min(6).required(),
  license_number: Joi.string().required(),
  license_photo: Joi.string(),
  rc_number: Joi.string().required(),
  rc_photo: Joi.string(),
  insurance_number: Joi.string().required(),
  insurance_photo: Joi.string(),
  id_proof_number: Joi.string().required(),
  id_proof_photo: Joi.string(),
  vehicle_type: Joi.string().valid('Bike', 'Auto', 'Mini', 'Sedan', 'SUV').required(),
  vehicle_number: Joi.string().required(),
  vehicle_model: Joi.string()
});

// Ride validation schemas
const bookRideSchema = Joi.object({
  pickup_location: Joi.string().required(),
  pickup_latitude: Joi.number().required(),
  pickup_longitude: Joi.number().required(),
  drop_location: Joi.string().required(),
  drop_latitude: Joi.number().required(),
  drop_longitude: Joi.number().required(),
  vehicle_type: Joi.string().valid('Bike', 'Auto', 'Mini', 'Sedan', 'SUV').required()
});

const updateRideStatusSchema = Joi.object({
  status: Joi.string().valid('accepted', 'arriving', 'started', 'completed', 'cancelled').required(),
  cancellation_reason: Joi.string().when('status', {
    is: 'cancelled',
    then: Joi.required()
  })
});

// Payment validation schemas
const paymentSchema = Joi.object({
  ride_id: Joi.number().required(),
  payment_method: Joi.string().valid('cash', 'upi', 'card').required(),
  amount: Joi.number().required()
});

// Support ticket validation
const supportTicketSchema = Joi.object({
  subject: Joi.string().min(5).max(255).required(),
  message: Joi.string().min(10).required(),
  priority: Joi.string().valid('low', 'medium', 'high').default('medium')
});

// Coupon validation
const couponSchema = Joi.object({
  code: Joi.string().min(3).max(50).required(),
  description: Joi.string(),
  discount_type: Joi.string().valid('percentage', 'fixed').required(),
  discount_value: Joi.number().required(),
  min_order_value: Joi.number(),
  max_discount: Joi.number(),
  usage_limit: Joi.number(),
  valid_from: Joi.date(),
  valid_until: Joi.date()
});

// Pricing settings validation
const pricingSchema = Joi.object({
  vehicle_type: Joi.string().valid('Bike', 'Auto', 'Mini', 'Sedan', 'SUV').required(),
  base_fare: Joi.number().required(),
  per_km_rate: Joi.number().required(),
  per_minute_rate: Joi.number().required()
});

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    next();
  };
};

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  updateProfileSchema,
  driverRegisterSchema,
  bookRideSchema,
  updateRideStatusSchema,
  paymentSchema,
  supportTicketSchema,
  couponSchema,
  pricingSchema
};
