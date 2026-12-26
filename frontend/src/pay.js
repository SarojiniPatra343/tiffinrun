export async function payOnline(api, details, run, done) {
  const order = await api('/customer/pay', details);
  new window.Razorpay({
    key: order.key,
    order_id: order.orderId,
    amount: order.amount,
    currency: 'INR',
    name: 'TiffinRun',
    handler: result => run(async () => {
      await api('/customer/verify', result);
      await done();
    }),
  }).open();
}