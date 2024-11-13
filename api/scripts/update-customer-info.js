/* eslint-disable no-await-in-loop */
const Stripe = require('stripe');
const {
  DB
} = require('../migrations/lib');

module.exports = async () => {
  const customers = await DB.collection('paymentcustomers').find({}).toArray();
  const secretKey = (await DB.collection('settings').findOne({ key: 'stripeSecretKey' })).value;
  const stripe = new Stripe(secretKey, {
    apiVersion: '2024-06-20'
  });
  // eslint-disable-next-line no-restricted-syntax
  for (const customer of customers) {
    const data = await stripe.customers.retrieve(customer.customerId);
    if (data) {
      await DB.collection('paymentcustomers').updateOne(
        { _id: customer._id },
        { $set: { address: data.address, currency: data.currency, shipping: data.shipping } }
      );
    }
  }
};
